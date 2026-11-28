// Strict Guard Crush Shield System + Relentless, Smart Martial-Arts AI

function initGuardStats(f) {
  f.guardHp = 100;
  f.maxGuardHp = 100;
  f.guardCrushTimer = 0;
}

const _origResetGuard = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetGuard.call(this);
  initGuardStats(this.state.fighters.at(0));
  initGuardStats(this.state.fighters.at(1));
};
initGuardStats(engine.state.fighters.at(0));
initGuardStats(engine.state.fighters.at(1));

// 1. Strict Guard Drain while holding [Space] + Rapid Recharge when released
const _origTickGuard = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  _origTickGuard.call(this, p1Btns, p2Btns);
  if (menuState.screen !== 'PLAYING' || paused) return;

  const p1 = this.state.fighters.at(0);
  const p2 = this.state.fighters.at(1);
  const p1In = this.buffers.at(0).getLatest(this.state.frame);

  if (p1.guardCrushTimer > 0) {
    p1.guardCrushTimer--;
    if (p1.guardCrushTimer === 0) p1.guardHp = 65;
  } else if ((p1In.buttons & BTN.BLOCK) !== 0 && p1.y === 0) {
    p1.guardHp = Math.max(0, p1.guardHp - 0.28);
    if (p1.guardHp === 0) {
      triggerGuardCrush(this, p1);
    }
  } else if (p1.state !== 'BLOCKSTUN') {
    p1.guardHp = Math.min(p1.maxGuardHp, p1.guardHp + 0.65);
  }

  if (p2.guardCrushTimer > 0) {
    p2.guardCrushTimer--;
    if (p2.guardCrushTimer === 0) p2.guardHp = 65;
  } else if (p2.state !== 'BLOCKSTUN') {
    p2.guardHp = Math.min(p2.maxGuardHp, p2.guardHp + 0.65);
  }
};

function triggerGuardCrush(engine, victim) {
  victim.guardCrushTimer = 52;
  victim.state = 'HITSTUN';
  victim.stateFrame = 0;
  victim.stunRemaining = 52;
  victim.currentMove = null;
  engine.state.screenShake = 14;
  engine.state.hitSparks.push({
    x: victim.x,
    y: victim.y - toFixed(75),
    frame: engine.state.frame,
    isBlock: false,
  });
  if (typeof sfx !== 'undefined') sfx.sfxKO();
}

// 2. Strict Hold-to-Block with Heavy Shield Damage & Guard Crush Shatter
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const defIn = this.buffers[def.index].getLatest(this.state.frame);
  const holdingSpace = (defIn.buttons & BTN.BLOCK) !== 0;
  const holdingBack = defIn.dir === 4 || defIn.dir === 1;
  const crouch = defIn.dir === 1 || defIn.dir === 2 || defIn.dir === 3;

  const canGuardState =
    def.guardCrushTimer <= 0 &&
    def.y === 0 &&
    (def.state === 'IDLE' ||
      def.state === 'WALK_BACK' ||
      def.state === 'WALK_FORWARD' ||
      def.state === 'CROUCH' ||
      def.state === 'BLOCKSTUN');

  let blocked = false;
  if (canGuardState) {
    if (holdingSpace) {
      blocked = true;
    } else if (holdingBack) {
      if (hb.heightType === 'LOW' && crouch) blocked = true;
      else if (hb.heightType === 'OVERHEAD' && !crouch) blocked = true;
      else if (hb.heightType === 'MID' || hb.heightType === 'HIGH') blocked = true;
    }
  }

  atk.hitstopRemaining = hb.hitstop;
  def.hitstopRemaining = hb.hitstop;
  atk.superMeter = clamp(atk.superMeter + hb.superGain, 0, 1000);
  def.superMeter = clamp(def.superMeter + Math.floor(hb.superGain / 2), 0, 1000);

  const dir = atk.facing;
  if (Math.abs(def.x + dir * hb.pushbackX) >= this.state.stageWidth) {
    atk.vx = -dir * hb.pushbackX;
  } else {
    def.vx = dir * hb.pushbackX;
  }

  if (blocked) {
    const isHeavy = hb.damage >= 70;
    const shieldDmg = (isHeavy ? 34 : 18) + (atk.name === 'KOWAL' ? 12 : 0);
    def.guardHp = Math.max(0, def.guardHp - shieldDmg);

    if (def.guardHp <= 0) {
      triggerGuardCrush(this, def);
      return;
    }

    def.hp = Math.max(1, def.hp - Math.floor(hb.chip * 0.6));
    def.state = 'BLOCKSTUN';
    def.stateFrame = 0;
    def.stunRemaining = Math.max(7, hb.blockstun - 2);
    this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: true });
  } else {
    const scale = Math.max(0.4, 1 - def.comboCount * 0.08);
    const dmg = Math.round(hb.damage * scale);
    def.hp = Math.max(0, def.hp - dmg);
    def.comboCount++;
    def.comboDamage += dmg;
    def.currentMove = null;
    this.state.screenShake = Math.min(14, Math.floor(hb.hitstop * 0.8));
    this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: false });

    if (hb.launchY < 0) {
      def.state = 'KNOCKDOWN';
      def.vy = hb.launchY;
      def.stunRemaining = 26;
    } else {
      def.state = 'HITSTUN';
      def.stunRemaining = hb.hitstun;
    }

    if (def.hp <= 0) {
      this.state.roundOver = true;
      this.state.winnerText = `${atk.name} WINS! (Press R to Rematch)`;
    }
  }
};
// 3. Relentless, Smart Martial-Arts AI (High Aggression + Guard-Break Pressure + Combos)
getAIInput = function () {
  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  const isKowal = activeEnemyId === 'KOWAL';
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  // A. Punish P1 immediately if their Guard Shattered!
  if (p1.guardCrushTimer > 0) {
    if (dist > 155000) return fwd;
    if (p2.superMeter >= 1000) return BTN.SUPER;
    return isKowal ? (BTN.DOWN | BTN.SPECIAL) : BTN.HP;
  }

  // B. Aggressive Combo Follow-ups on Hit!
  if (p2.state === 'ATTACK' && p2.hasHit) {
    if (p2.superMeter >= 1000 && (aiDifficulty >= 2 || isKowal)) return BTN.SUPER;
    if (aiDifficulty >= 2 || isKowal) {
      return dist < 135000 ? (BTN.UP | BTN.SPECIAL) : BTN.SPECIAL;
    }
  }

  if (aiRecoveryCooldown > 0) {
    aiRecoveryCooldown--;
    return fwd;
  }

  // C. Smart Defense & Whiff Punishing
  const blockRate = isKowal ? 0.78 : (aiDifficulty === 1 ? 0.35 : aiDifficulty === 2 ? 0.62 : 0.80);
  const reactFrame = aiDifficulty === 1 ? 6 : aiDifficulty === 2 ? 4 : 2;

  if (p1.state === 'ATTACK' && p1.currentMove) {
    if (aiLastSeenMoveFrame !== p1.stateFrame && p1.stateFrame === 1) {
      aiLastSeenMoveFrame = p1.stateFrame;
      aiBlockDecision = Math.random() < blockRate;
      const isLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
      aiGuessLow = Math.random() < 0.75 ? isLow : !isLow;
    }
    if (p1.stateFrame > p1.currentMove.startup + p1.currentMove.active + 2 && dist < 175000) {
      aiRecoveryCooldown = isKowal ? 10 : 8;
      return p2.superMeter >= 1000 ? BTN.SUPER : BTN.HP;
    }
    if (aiBlockDecision && p1.stateFrame >= reactFrame && dist < 185000) {
      return back | (aiGuessLow ? BTN.DOWN : 0);
    }
    return 0;
  } else {
    aiLastSeenMoveFrame = -1;
  }

  // D. Instant Anti-Air when P1 jumps in
  if (p1.y < -38000 && dist < 155000 && p2.state === 'IDLE' && (aiDifficulty >= 2 || isKowal)) {
    aiRecoveryCooldown = 14;
    return BTN.UP | BTN.SPECIAL;
  }

  // E. Relentless Offense & Guard-Break Pressure
  const p1In = engine.buffers.at(0).getLatest(engine.state.frame);
  const p1HoldingBlock = (p1In.buttons & BTN.BLOCK) !== 0;
  const pace = isKowal ? 26 : (aiDifficulty === 1 ? 42 : aiDifficulty === 2 ? 24 : 16);
  const cycle = engine.state.frame % pace;

  if (dist > 205000) {
    if (cycle === 8 && Math.random() < 0.6) {
      aiRecoveryCooldown = 14;
      return isKowal ? BTN.SPECIAL : BTN.LP;
    }
    return fwd;
  }

  if (dist < 155000 && cycle === 5) {
    aiRecoveryCooldown = aiDifficulty === 3 ? 6 : 11;

    if (p2.superMeter >= 1000 && dist < 195000) return BTN.SUPER;

    if (p1HoldingBlock) {
      const crushRoll = Math.random();
      if (crushRoll < 0.45) return BTN.DOWN | BTN.SPECIAL;
      if (crushRoll < 0.80) return BTN.HK;
      return BTN.SPECIAL;
    }

    const roll = Math.random();
    if (roll < 0.28) return BTN.DOWN | BTN.LK;
    if (roll < 0.54) return BTN.LP;
    if (roll < 0.76) return fwd | BTN.HP;
    if (roll < 0.90) return BTN.HK;
    return fwd | BTN.UP;
  }

  return fwd;
};

// 4. Visual Shield Arc (Changes Cyan -> Amber -> Red as Guard Cracks) + Guard Bar on HUD
const _origRenderGuard = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderGuard.call(this, engine);
  if (menuState.screen !== 'PLAYING') return;

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  const p1In = engine.buffers.at(0).getLatest(engine.state.frame);
  const camX = w / 2 - toPixels((p1.x + p2.x) / 2) * 0.65;
  const px = camX + toPixels(p1.x);
  const py = h - 88 + toPixels(p1.y) - 70;

  if ((p1In.buttons & BTN.BLOCK) !== 0 && p1.guardCrushTimer <= 0 && p1.y === 0 && p1.state !== 'ATTACK' && p1.state !== 'HITSTUN') {
    const ratio = p1.guardHp / p1.maxGuardHp;
    const shieldCol = ratio > 0.5 ? 'rgba(56, 189, 248, 0.9)' : ratio > 0.25 ? 'rgba(250, 204, 21, 0.95)' : 'rgba(239, 68, 68, 0.95)';
    ctx.save();
    ctx.strokeStyle = shieldCol;
    ctx.lineWidth = 4 + (1 - ratio) * 3;
    ctx.beginPath();
    ctx.arc(px + p1.facing * 18, py, 52, p1.facing === 1 ? -1.1 : Math.PI - 1.1, p1.facing === 1 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
    ctx.restore();
  }

  const barW = Math.min(290, w * 0.29);
  const gCol = p1.guardCrushTimer > 0 ? '#ef4444' : p1.guardHp < 35 ? '#fb923c' : '#38bdf8';
  this.drawSlantedBar(32, h - 70, barW, 8, p1.guardHp / p1.maxGuardHp, gCol, false, 8);

  ctx.save();
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  if (p1.guardCrushTimer > 0) {
    ctx.fillStyle = '#ef4444';
    ctx.fillText('★ GUARD CRUSH! SHIELD SHATTERED! ★', 36, h - 76);
  } else {
    ctx.fillStyle = gCol;
    ctx.fillText(`GUARD SHIELD ${Math.round(p1.guardHp)}%`, 36, h - 76);
  }
  ctx.restore();
};

// 7. Clear [L] Super HUD Label & Instant Super Art Trigger
const _origDrawHUDSuperLabel = Renderer.prototype.drawHUD;
Renderer.prototype.drawHUD = function (state, w, h) {
  _origDrawHUDSuperLabel.call(this, state, w, h);
  const { ctx } = this;
  const p1 = state.fighters.at(0);

  if (p1 && p1.superMeter >= 1000) {
    ctx.save();
    // Cover the old "(↓↘→↓↘→+P)" label cleanly with a bright gold [L] prompt
    ctx.fillStyle = '#050816';
    ctx.fillRect(32, h - 62, 260, 16);
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'left';
    ctx.fillText('★ SUPER MAX — PRESS [L]!', 36, h - 48);
    ctx.restore();
  }
};
