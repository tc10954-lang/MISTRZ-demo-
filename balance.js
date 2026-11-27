// Anti-Spam Combat Overhaul: Chi Stamina System, Stale-Move Scaling & Adaptive AI Punishes
const CHI_COSTS = {
  ST_LP: 8, CR_LP: 8, J_LP: 8,
  ST_LK: 10, CR_LK: 10, J_LK: 10,
  ST_HP: 26, CR_HP: 26, F_HP: 28, J_HP: 26,
  ST_HK: 30, CR_HK: 30, J_HK: 28,
  QCF_LP: 32, QCF_HP: 36, DP_LP: 34, DP_HP: 38, QCB_LK: 32, QCB_HK: 36,
  SUPER_ART: 0,
};

function initBalanceStats(fighter) {
  fighter.chi = 100;
  fighter.maxChi = 100;
  fighter.exhaustedTimer = 0;
  fighter.lastMoveId = '';
  fighter.repeatCount = 0;
}

// Initialize Chi on reset
const _origResetBalance = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetBalance.call(this);
  initBalanceStats(this.state.fighters.at(0));
  initBalanceStats(this.state.fighters.at(1));
};
initBalanceStats(engine.state.fighters.at(0));
initBalanceStats(engine.state.fighters.at(1));

// Regenerate Chi every frame & drain stamina on attacks (blocks Heavy spam when exhausted)
const _origStartMoveBal = GameEngine.prototype.startMove;
GameEngine.prototype.startMove = function (f, move) {
  const cost = CHI_COSTS[move.id] !== undefined ? CHI_COSTS[move.id] : 20;

  // If exhausted, block Heavy & Special moves until Chi recovers!
  if (f.exhaustedTimer > 0 && cost >= 20) {
    return;
  }

  // Track stale/repeated moves
  if (f.lastMoveId === move.id) {
    f.repeatCount++;
  } else {
    f.lastMoveId = move.id;
    f.repeatCount = 0;
  }

  f.chi = Math.max(0, f.chi - cost);
  if (f.chi === 0 && cost >= 20) {
    f.exhaustedTimer = 95; // ~1.6 seconds of fatigue if you spam heavies dry!
  }

  // Make Heavy Kicks & Punches have realistic recovery so whiffs/blocks are punishable
  if (move.id === 'ST_HK' || move.id === 'CR_HK' || move.id === 'ST_HP') {
    move.recovery = Math.max(move.recovery, 24);
    move.totalFrames = move.startup + move.active + move.recovery;
  }

  _origStartMoveBal.call(this, f, move);
};

const _origTickBal = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  _origTickBal.call(this, p1Btns, p2Btns);
  if (menuState.screen !== 'PLAYING' || paused) return;

  for (const f of this.state.fighters) {
    if (f.exhaustedTimer > 0) {
      f.exhaustedTimer--;
      f.chi = Math.min(f.maxChi, f.chi + 0.65);
    } else if (f.state !== 'ATTACK') {
      // Fast regeneration when moving, blocking, or spacing
      f.chi = Math.min(f.maxChi, f.chi + 0.55);
    }
  }
};

// Apply Stale-Move Damage Scaling (100% -> 70% -> 45% -> 30%) + Counter-Hit Bonus when punishing recovery!
const _origApplyHitBal = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const origDamage = hb.damage;
  const origPush = hb.pushbackX;

  // Stale move penalty if spamming the same button
  const staleMult = atk.repeatCount === 0 ? 1.0 : atk.repeatCount === 1 ? 0.7 : atk.repeatCount === 2 ? 0.45 : 0.3;

  // Counter-hit bonus (+25% damage) if you hit an opponent during their attack startup/recovery!
  const isCounter = def.state === 'ATTACK';
  const finalMult = staleMult * (isCounter ? 1.25 : 1.0);

  hb.damage = Math.max(8, Math.round(origDamage * finalMult));
  hb.pushbackX = Math.round(origPush * (atk.repeatCount >= 2 ? 0.4 : 1.0));

  _origApplyHitBal.call(this, atk, def, hb, sx, sy);

  // Restore base frame data
  hb.damage = origDamage;
  hb.pushbackX = origPush;
};

// Adaptive Anti-Spam AI: If P1 repeats the same move twice, Enemy auto-blocks & counter-punishes!
const _origGetAIBal = getAIInput;
getAIInput = function () {
  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;

  // If P1 is spamming the exact same move (repeatCount >= 1) and attacks again, AI reads it 100%!
  if (p1.state === 'ATTACK' && p1.currentMove && p1.repeatCount >= 1 && dist < 200000) {
    const isLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
    // Once P1's active frames finish, AI immediately punishes the spam!
    if (p1.stateFrame > p1.currentMove.startup + p1.currentMove.active) {
      return p2.superMeter >= 1000 ? BTN.SUPER : BTN.SPECIAL;
    }
    return back | (isLow ? BTN.DOWN : 0);
  }

  return _origGetAIBal();
};

// Draw Chi Stamina Bars & "STALE / EXHAUSTED" Warnings right above the bottom Super Meters
const _origDrawHUDBal = Renderer.prototype.drawHUD;
Renderer.prototype.drawHUD = function (state, w, h) {
  _origDrawHUDBal.call(this, state, w, h);
  const { ctx } = this;
  const p1 = state.fighters.at(0);
  const p2 = state.fighters.at(1);
  const barW = Math.min(290, w * 0.29);

  // Place Chi Stamina Meters cleanly at the bottom right above the Super Bars (h - 70)
  const p1Color = p1.exhaustedTimer > 0 ? '#ef4444' : '#facc15';
  const p2Color = p2.exhaustedTimer > 0 ? '#ef4444' : '#facc15';
  this.drawSlantedBar(32, h - 70, barW, 8, p1.chi / p1.maxChi, p1Color, false, 8);
  this.drawSlantedBar(w - 32 - barW, h - 70, barW, 8, p2.chi / p2.maxChi, p2Color, true, 8);

 // Draw Chi Stamina Bars & "STALE / EXHAUSTED" Warnings right above the bottom Super Meters
const _origDrawHUDBal = Renderer.prototype.drawHUD;
Renderer.prototype.drawHUD = function (state, w, h) {
  _origDrawHUDBal.call(this, state, w, h);
  const { ctx } = this;
  const p1 = state.fighters.at(0);
  const p2 = state.fighters.at(1);
  const barW = Math.min(290, w * 0.29);

  // Place Chi Stamina Meters cleanly at the bottom right above the Super Bars (h - 70)
  const p1Color = p1.exhaustedTimer > 0 ? '#ef4444' : '#facc15';
  const p2Color = p2.exhaustedTimer > 0 ? '#ef4444' : '#facc15';
  this.drawSlantedBar(32, h - 70, barW, 8, p1.chi / p1.maxChi, p1Color, false, 8);
  this.drawSlantedBar(w - 32 - barW, h - 70, barW, 8, p2.chi / p2.maxChi, p2Color, true, 8);

  // Chi Label + Stale / Exhausted Callouts cleanly above the Chi bar
  ctx.save();
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  if (p1.exhaustedTimer > 0) {
    ctx.fillStyle = '#f87171';
    ctx.fillText('CHI EXHAUSTED! (MIX LIGHTS & BLOCK)', 36, h - 76);
  } else if (p1.repeatCount >= 2) {
    ctx.fillStyle = '#fb923c';
    ctx.fillText(`STALE MOVE (${p1.lastMoveId}) — REDUCED DMG`, 36, h - 76);
  } else {
    ctx.fillStyle = '#facc15';
    ctx.fillText(`CHI ${Math.round(p1.chi)}%`, 36, h - 76);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = p2.exhaustedTimer > 0 ? '#f87171' : '#facc15';
  ctx.fillText(p2.exhaustedTimer > 0 ? 'CHI EXHAUSTED!' : `CHI ${Math.round(p2.chi)}%`, w - 36, h - 76);
  ctx.restore();
};
