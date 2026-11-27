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
