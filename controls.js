// Dedicated Block (Space), 1-Button Specials (O / L), and Rapid Light Chains
BTN.BLOCK = 1 << 8;
BTN.SPECIAL = 1 << 9;
BTN.SUPER = 1 << 10;

// 1. Add 1-button Special (O) and Super (L) support without breaking classic motions
const _origResolveCommand = InputBuffer.prototype.resolveCommand;
InputBuffer.prototype.resolveCommand = function (frame, airborne, superMeter) {
  const latest = this.getLatest(frame);

  // Instant 1-button Super Art (L)
  if (superMeter >= 1000 && this.wasPressed(frame, BTN.SUPER, 5)) {
    return 'SUPER_ART';
  }

  // Instant 1-button Specials (O): Neutral = Fireball/Rush, Up+O = Uppercut, Down+O = Spin/Axe Kick
  if (!airborne && this.wasPressed(frame, BTN.SPECIAL, 5)) {
    if (latest.dir === 7 || latest.dir === 8 || latest.dir === 9) return 'DP_HP';
    if (latest.dir === 1 || latest.dir === 2 || latest.dir === 3) return 'QCB_HK';
    return 'QCF_HP';
  }

  return _origResolveCommand.call(this, frame, airborne, superMeter);
};

// 2. Clear new buttons on flush
const _origFlush = InputBuffer.prototype.flush;
InputBuffer.prototype.flush = function (frame) {
  _origFlush.call(this, frame);
  for (let i = 0; i < 6; i++) {
    const f = frame - i;
    if (f < 0) break;
    this.buffer[f % this.size].buttons &= ~(BTN.SPECIAL | BTN.SUPER);
  }
};

// 3. Enable Dedicated Block Button (Space) + Standing Guard Stance
const _origApplyHit = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const defIn = this.buffers[def.index].getLatest(this.state.frame);
  if ((defIn.buttons & BTN.BLOCK) !== 0 && def.y === 0) {
    // Temporarily simulate holding Back so the engine's high/mid/low block rules trigger cleanly
    const origDir = defIn.dir;
    const crouching = origDir === 1 || origDir === 2 || origDir === 3 || (defIn.buttons & BTN.DOWN) !== 0;
    defIn.dir = crouching ? 1 : 4;
    _origApplyHit.call(this, atk, def, hb, sx, sy);
    defIn.dir = origDir;
    return;
  }
  _origApplyHit.call(this, atk, def, hb, sx, sy);
};

// 4. Override Player 1 & Player 2 Keyboard Mappings with Space=Block, O=Special, L=Super
getP1Input = function () {
  let m = 0;
  if (keys.has('KeyW')) m |= BTN.UP;
  if (keys.has('KeyS')) m |= BTN.DOWN;
  if (keys.has('KeyA')) m |= BTN.LEFT;
  if (keys.has('KeyD')) m |= BTN.RIGHT;
  if (keys.has('Space')) m |= BTN.BLOCK;
  if (keys.has('KeyU')) m |= BTN.LP;
  if (keys.has('KeyI')) m |= BTN.HP;
  if (keys.has('KeyJ')) m |= BTN.LK;
  if (keys.has('KeyK')) m |= BTN.HK;
  if (keys.has('KeyO')) m |= BTN.SPECIAL;
  if (keys.has('KeyL')) m |= BTN.SUPER;
  return m;
};

getP2Input = function () {
  let m = 0;
  if (keys.has('ArrowUp')) m |= BTN.UP;
  if (keys.has('ArrowDown')) m |= BTN.DOWN;
  if (keys.has('ArrowLeft')) m |= BTN.LEFT;
  if (keys.has('ArrowRight')) m |= BTN.RIGHT;
  if (keys.has('ShiftRight') || keys.has('Slash')) m |= BTN.BLOCK;
  if (keys.has('KeyN')) m |= BTN.LP;
  if (keys.has('KeyM')) m |= BTN.HP;
  if (keys.has('Comma')) m |= BTN.LK;
  if (keys.has('Period')) m |= BTN.HK;
  if (keys.has('Semicolon')) m |= BTN.SPECIAL;
  if (keys.has('Quote')) m |= BTN.SUPER;
  return m;
};

// Prevent Spacebar from scrolling the browser page
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') e.preventDefault();
});


// 5. 3-Tier Arcade AI ([1] Easy, [2] Medium, [3] Hard)
let aiDifficulty = 2; // 1 = Easy, 2 = Medium, 3 = Hard
let aiBlockDecision = false;
let aiGuessLow = false;
let aiLastSeenMoveFrame = -1;
let aiRecoveryCooldown = 0;

window.addEventListener('keydown', (e) => {
  if (e.code === 'Digit1') aiDifficulty = 1;
  if (e.code === 'Digit2') aiDifficulty = 2;
  if (e.code === 'Digit3') aiDifficulty = 3;
});

getAIInput = function () {
  const [p1, p2] = engine.state.fighters;
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  // Hit-confirm combo follow-up! If bot just landed a hit, cancel into Special or Super
  if (p2.state === 'ATTACK' && p2.hasHit && aiDifficulty >= 2) {
    if (p2.superMeter >= 1000 && aiDifficulty === 3) return BTN.SUPER;
    if (Math.random() < (aiDifficulty === 3 ? 0.85 : 0.45)) return BTN.SPECIAL;
  }

  if (aiRecoveryCooldown > 0) {
    aiRecoveryCooldown--;
    return 0;
  }

  // Human-like reaction to P1 attacks (no Frame-1 cheating)
  const blockChance = aiDifficulty === 1 ? 0.35 : aiDifficulty === 2 ? 0.65 : 0.82;
  const reactFrame = aiDifficulty === 1 ? 7 : aiDifficulty === 2 ? 5 : 3;

  if (p1.state === 'ATTACK' && p1.currentMove) {
    if (aiLastSeenMoveFrame !== p1.stateFrame && p1.stateFrame === 1) {
      aiLastSeenMoveFrame = p1.stateFrame;
      aiBlockDecision = Math.random() < blockChance;
      // On Hard, bot recognizes low attacks more reliably; on Medium it guesses 65% right
      const isActualLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
      const smartRead = Math.random() < (aiDifficulty === 3 ? 0.85 : 0.6);
      aiGuessLow = smartRead ? isActualLow : !isActualLow;
    }
    if (aiBlockDecision && p1.stateFrame >= reactFrame && dist < 185000) {
      return back | (aiGuessLow ? BTN.DOWN : 0);
    }
    return 0;
  } else {
    aiLastSeenMoveFrame = -1;
  }

  // Anti-air jump-ins
  if (p1.y < -45000 && dist < 145000 && p2.state === 'IDLE' && aiDifficulty >= 2) {
    aiRecoveryCooldown = 26;
    return BTN.UP | BTN.SPECIAL;
  }

  // Active footsies, spacing, and mixups
  const pace = aiDifficulty === 1 ? 110 : aiDifficulty === 2 ? 75 : 52;
  const cycle = engine.state.frame % pace;

  if (dist > 230000) {
    if (cycle === 20 && Math.random() < 0.45) {
      aiRecoveryCooldown = 28;
      return BTN.SPECIAL; // Mid-range fireball / rush
    }
    return fwd; // Close distance actively
  }

  if (dist < 125000 && cycle === 15) {
    aiRecoveryCooldown = aiDifficulty === 3 ? 14 : 22;
    const roll = Math.random();
    if (roll < 0.4) return BTN.DOWN | BTN.LK; // Fast low check
    if (roll < 0.75) return BTN.LP;          // Fast jab pressure
    return fwd | BTN.HP;                     // Overhead mixup!
  }

  if (dist < 155000 && cycle === 40) {
    aiRecoveryCooldown = 22;
    return Math.random() < 0.5 ? BTN.HK : BTN.DOWN | BTN.HK;
  }

  // Slight micro-spacing shimmy
  return cycle < pace * 0.4 ? fwd : back;
};
// 6. Live AI Difficulty & Mode Badge on the Top-Right HUD
const _origDrawHUD = Renderer.prototype.drawHUD;
Renderer.prototype.drawHUD = function (state, w, h) {
  _origDrawHUD.call(this, state, w, h);
  const { ctx } = this;
  const labels = Array.of('', 'AI: EASY [1]', 'AI: MEDIUM [2]', 'AI: HARD [3]');
  const colors = Array.of('', '#4ade80', '#facc15', '#f87171');
  const text = aiEnabled ? labels[aiDifficulty] : '2P HUMAN [T]';
  const color = aiEnabled ? colors[aiDifficulty] : '#38bdf8';

  ctx.save();
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'right';
  ctx.fillStyle = color;
  ctx.fillText(text, w - 36, 92);
  ctx.restore();
};
