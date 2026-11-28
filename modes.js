// 3 Balanced Polish Martial-Arts Stances + Survival / Endless Gauntlet Mode ("Próba Wytrzymałości")
const MISTRZ_STANCES = Array.of(
  {
    id: 'CRANE',
    name: 'STYL ŻURAWIA (CRANE)',
    color: '#38bdf8',
    perk: '+12% Speed & Faster Dodge Dash  |  -10% Guard Shield',
    speedMult: 1.12,
    dashCd: 22,
    heavyMult: 1.0,
    guardMult: 0.90,
    superGainMult: 1.0,
    maxHp: 1000,
  },
  {
    id: 'BEAR',
    name: 'STYL NIEDŹWIEDZIA (BEAR)',
    color: '#ef4444',
    perk: '+12% Heavy Damage & Tougher Guard  |  -10% Walk Speed',
    speedMult: 0.90,
    dashCd: 30,
    heavyMult: 1.12,
    guardMult: 1.15,
    superGainMult: 1.0,
    maxHp: 1000,
  },
  {
    id: 'DRAGON',
    name: 'STYL SMOKA (DRAGON)',
    color: '#facc15',
    perk: '+20% Super Meter Gain  |  -8% Max Health (920 HP)',
    speedMult: 1.0,
    dashCd: 28,
    heavyMult: 1.0,
    guardMult: 1.0,
    superGainMult: 1.20,
    maxHp: 920,
  }
);

const gauntletState = {
  active: false,
  wave: 1,
  bestStreak: Number(localStorage.getItem('mistrz_gauntlet_best') || 0),
  choosingBuff: false,
  buffIndex: 0,
  carriedHp: 1000,
  carriedSuper: 0,
};

let activeStanceIndex = 0;
function getActiveStance() {
  return MISTRZ_STANCES.at(activeStanceIndex);
}

// 1. Apply Stance Perks & Gauntlet HP/Super Carryover on Reset
const _origResetModes = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetModes.call(this);
  const p1 = this.state.fighters.at(0);
  const stance = getActiveStance();

  p1.accent = stance.color;
  p1.maxHp = stance.maxHp;
  p1.hp = stance.maxHp;
  p1.maxGuardHp = Math.round(100 * stance.guardMult);
  p1.guardHp = p1.maxGuardHp;
  p1.stats.walkFwd = Math.round(toFixed(4.6) * stance.speedMult);
  p1.stats.walkBack = Math.round(toFixed(3.7) * stance.speedMult);

  // In Endless Gauntlet, carry over remaining HP & Super Meter from previous wave!
  if (gauntletState.active) {
    if (gauntletState.wave === 1) {
      gauntletState.carriedHp = p1.maxHp;
      gauntletState.carriedSuper = 0;
    }
    p1.hp = Math.min(p1.maxHp, Math.max(1, gauntletState.carriedHp));
    p1.superMeter = Math.min(1000, gauntletState.carriedSuper);
  }
};

// Apply Stance Heavy Damage & Super Gain Multipliers + Faster Crane Dodge Dash
const _origApplyHitModes = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const origDmg = hb.damage;
  const origGain = hb.superGain;

  if (atk.index === 0) {
    const stance = getActiveStance();
    if (hb.damage >= 70) hb.damage = Math.round(origDmg * stance.heavyMult);
    hb.superGain = Math.round(origGain * stance.superGainMult);
  }

  _origApplyHitModes.call(this, atk, def, hb, sx, sy);

  hb.damage = origDmg;
  hb.superGain = origGain;
};

if (typeof performDodgeDash === 'function') {
  const _origDashModes = performDodgeDash;
  performDodgeDash = function (fighter, dirSign) {
    _origDashModes(fighter, dirSign);
    if (fighter.index === 0 && typeof juiceState !== 'undefined' && juiceState.dashCooldown.at(0) === 28) {
      juiceState.dashCooldown[0] = getActiveStance().dashCd;
    }
  };
}

// 2. Start Endless Gauntlet Wave
function startGauntletWave(waveNum) {
  const rosterOrder = Array.of('ISKA', 'KOWAL', 'JASKOLKA');
  gauntletState.active = true;
  gauntletState.wave = waveNum;
  gauntletState.choosingBuff = false;
  gauntletState.buffIndex = 0;

  activeEnemyId = rosterOrder.at((waveNum - 1) % rosterOrder.length);
  // Escalate AI difficulty smoothly as waves climb
  aiDifficulty = waveNum <= 2 ? 1 : waveNum <= 5 ? 2 : 3;

  engine.reset();
  // Slight enemy HP scaling on wave 4+ (+8% per loop)
  const p2 = engine.state.fighters.at(1);
  const loopBonus = Math.floor((waveNum - 1) / 3) * 0.08;
  p2.maxHp = Math.round(p2.maxHp * (1 + loopBonus));
  p2.hp = p2.maxHp;

  menuState.screen = 'PLAYING';
}

// 3. Title Menu (4 Real Buttons) + Campaign Stance Switcher ([Q]/[E]) + Between-Wave Shrine Buffs
window.addEventListener('keydown', (e) => {
  // Title Screen: 4 Menu Options (0: Campaign, 1: Endless Gauntlet, 2: Settings, 3: Quick Sparring)
  if (menuState.screen === 'TITLE') {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.preventDefault();
      e.stopImmediatePropagation();
      menuState.titleIndex = (menuState.titleIndex + 3) % 4;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      e.preventDefault();
      e.stopImmediatePropagation();
      menuState.titleIndex = (menuState.titleIndex + 1) % 4;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();

      if (menuState.titleIndex === 0) {
        gauntletState.active = false;
        menuState.screen = 'CAMPAIGN';
      } else if (menuState.titleIndex === 1) {
        startGauntletWave(1);
      } else if (menuState.titleIndex === 2) {
        gauntletState.active = false;
        menuState.screen = 'SETTINGS';
      } else {
        gauntletState.active = false;
        activeEnemyId = 'ISKA';
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
    return;
  }

  // Campaign Screen: Compact [Q / E] Stance Switcher
  if (menuState.screen === 'CAMPAIGN') {
    if (e.code === 'KeyQ') {
      e.stopImmediatePropagation();
      activeStanceIndex = (activeStanceIndex + MISTRZ_STANCES.length - 1) % MISTRZ_STANCES.length;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyE') {
      e.stopImmediatePropagation();
      activeStanceIndex = (activeStanceIndex + 1) % MISTRZ_STANCES.length;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    }
  }

  // Between-Wave Shrine Buff Selection during Endless Gauntlet
  if (menuState.screen === 'PLAYING' && gauntletState.active && gauntletState.choosingBuff) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.stopImmediatePropagation();
      gauntletState.buffIndex = (gauntletState.buffIndex + 2) % 3;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      e.stopImmediatePropagation();
      gauntletState.buffIndex = (gauntletState.buffIndex + 1) % 3;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();

      const maxHp = getActiveStance().maxHp;
      if (gauntletState.buffIndex === 0) {
        gauntletState.carriedHp = Math.min(maxHp, gauntletState.carriedHp + Math.round(maxHp * 0.25));
      } else if (gauntletState.buffIndex === 1) {
        gauntletState.carriedSuper = Math.min(1000, gauntletState.carriedSuper + 400);
      } else {
        gauntletState.carriedHp = Math.min(maxHp, gauntletState.carriedHp + Math.round(maxHp * 0.12));
        gauntletState.carriedSuper = Math.min(1000, gauntletState.carriedSuper + 200);
      }
      startGauntletWave(gauntletState.wave + 1);
    }
    return;
  }

  // Intercept Victory Screen when in Endless Gauntlet mode
  if (menuState.screen === 'PLAYING' && engine.state.roundOver && gauntletState.active && !gauntletState.choosingBuff) {
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      const p1 = engine.state.fighters.at(0);
      if (p1.hp > 0) {
        gauntletState.carriedHp = p1.hp;
        gauntletState.carriedSuper = p1.superMeter;
        if (gauntletState.wave > gauntletState.bestStreak) {
          gauntletState.bestStreak = gauntletState.wave;
          localStorage.setItem('mistrz_gauntlet_best', String(gauntletState.bestStreak));
        }
        gauntletState.choosingBuff = true;
        gauntletState.buffIndex = 0;
      } else {
        gauntletState.active = false;
        menuState.screen = 'TITLE';
      }
    }
  }
}, true);

// 4. Clean Title Screen (4 Buttons), Compact Campaign Stance Pill & Shrine Buff Screen
const _origRenderModes = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  // Clean 4-button Title Screen layout (no overlapping boxes!)
  if (menuState.screen === 'TITLE') {
    const { ctx } = this;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const f = engine.state.frame;

    this.drawStage(f, w / 2, h - 75, w, h, 560);
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 22, 0.76)';
    ctx.fillRect(0, 0, w, h);

    drawMistrzLogo(ctx, w / 2, 112, f);

    const items = Array.of(
      { label: 'CHOOSE ENEMY  (CAMPAIGN)', sub: 'Prove who truly holds the title of Mistrz' },
      { label: `ENDLESS GAUNTLET  (BEST: ${gauntletState.bestStreak})`, sub: 'Survive back-to-back waves with Shrine blessings' },
      { label: 'SETTINGS', sub: 'Difficulty, Rival Dialogue & Hitbox X-Ray' },
      { label: 'QUICK SPARRING', sub: 'Jump straight into the dojo against Iska' }
    );

    items.forEach((item, idx) => {
      const selected = menuState.titleIndex === idx;
      const bw = 430;
      const bh = 50;
      const bx = w / 2 - bw / 2;
      const by = 258 + idx * 60;

      ctx.fillStyle = selected ? 'rgba(220, 38, 38, 0.92)' : 'rgba(15, 23, 42, 0.86)';
      ctx.strokeStyle = selected ? '#facc15' : '#334155';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 9);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.fillStyle = selected ? '#ffffff' : '#e2e8f0';
      ctx.fillText(selected ? `▶  ${item.label}  ◀` : item.label, w / 2, by + 22);

      ctx.font = '11px monospace';
      ctx.fillStyle = selected ? '#fef08a' : '#94a3b8';
      ctx.fillText(item.sub, w / 2, by + 40);
    });

    ctx.textAlign = 'center';
    ctx.font = '12px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('USE [W / S] OR ARROWS TO SELECT  •  PRESS [ENTER] OR [SPACE] TO CONFIRM', w / 2, h - 18);
    ctx.restore();
    return;
  }

  _origRenderModes.call(this, engine);
  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Compact Stance Selector Pill inside the Campaign Screen
  if (menuState.screen === 'CAMPAIGN') {
    const stance = getActiveStance();
    ctx.save();
    const pw = 540;
    const ph = 30;
    const px = w / 2 - pw / 2;
    const py = h - 76;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = stance.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 7);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = stance.color;
    ctx.fillText(`◀ [Q] ${stance.name} [E] ▶  •  ${stance.perk}`, w / 2, py + 19);
    ctx.restore();
    return;
  }

  // Active Gameplay: Show Active Stance & Endless Gauntlet Wave Counter
  if (menuState.screen === 'PLAYING') {
    const stance = getActiveStance();
    ctx.save();
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = stance.color;
    ctx.fillText(`STANCE: ${stance.id}`, 36, 108);

    if (gauntletState.active) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = '#fb923c';
      ctx.fillText(`ENDLESS GAUNTLET — WAVE ${gauntletState.wave} (BEST: ${gauntletState.bestStreak})`, w / 2, 74);
    }
    ctx.restore();
  }

  // Between-Wave Shrine Perk Overlay (Endless Gauntlet Victory)
  if (menuState.screen === 'PLAYING' && gauntletState.active && gauntletState.choosingBuff) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 22, 0.9)';
    ctx.fillRect(0, 0, w, h);

    const pw = 520;
    const ph = 330;
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.fillText(`WAVE ${gauntletState.wave} CLEARED!`, w / 2, py + 46);

    ctx.font = '13px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('CHOOSE ONE SHRINE BLESSING BEFORE THE NEXT CHALLENGER:', w / 2, py + 72);

    const buffs = Array.of(
      { title: 'MIÓD GÓRSKI (MOUNTAIN HONEY)', desc: 'Restore +25% Maximum Health' },
      { title: 'SKUPIENIE (INNER FOCUS)', desc: 'Gain +40% Super Meter & Full Guard Shield' },
      { title: 'ŻELAZNA WOLA (IRON WILL)', desc: 'Balanced: +12% Health & +20% Super Meter' }
    );

    buffs.forEach((b, idx) => {
      const sel = gauntletState.buffIndex === idx;
      const bw = 440;
      const bh = 58;
      const bx = w / 2 - bw / 2;
      const by = py + 94 + idx * 70;

      ctx.fillStyle = sel ? '#9a3412' : '#1e293b';
      ctx.strokeStyle = sel ? '#facc15' : '#475569';
      ctx.lineWidth = sel ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = sel ? '#ffffff' : '#e2e8f0';
      ctx.fillText(sel ? `▶  ${b.title}  ◀` : b.title, w / 2, by + 24);

      ctx.font = '12px monospace';
      ctx.fillStyle = sel ? '#fef08a' : '#94a3b8';
      ctx.fillText(b.desc, w / 2, by + 44);
    });

    ctx.restore();
  }
};

// 5. Fix Campaign Screen Top-Right Overlap & Auto-Size Stance Pill Width
const _origRenderCampaignFix = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderCampaignFix.call(this, engine);
  if (menuState.screen !== 'CAMPAIGN') return;

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const stance = getActiveStance();

  ctx.save();

  // 1. Cleanly cover the overlapping top-right "[I] REPLAY STORY INTRO" text
  ctx.fillStyle = '#0c0a18';
  ctx.fillRect(w - 230, 22, 220, 34);

  // Redraw the clean yellow title so the "T" in OPPONENT isn't clipped
  ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('ROAD TO MISTRZ — CHOOSE YOUR OPPONENT', w / 2, 48);

  // 2. Cover the old fixed-width Stance Pill & bottom prompt line
  ctx.fillStyle = '#0c0a18';
  ctx.fillRect(100, h - 82, w - 200, 74);

  // Draw Auto-Sized Stance Selector Pill (never overflows!)
  ctx.font = 'bold 12px monospace';
  const stanceLabel = `◀ [Q]  ${stance.name}  [E] ▶   •   ${stance.perk}`;
  const pw = Math.min(w - 60, ctx.measureText(stanceLabel).width + 40);
  const ph = 32;
  const px = w / 2 - pw / 2;
  const py = h - 78;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.strokeStyle = stance.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = stance.color;
  ctx.fillText(stanceLabel, w / 2, py + 20);

  // 3. Clean Bottom Controls Bar with [I] Replay Intro included
  ctx.font = '12px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('[WASD / ARROWS] BROWSE  •  [ENTER] FIGHT  •  [I] REPLAY INTRO  •  [ESC] BACK', w / 2, h - 22);

  ctx.restore();
};

