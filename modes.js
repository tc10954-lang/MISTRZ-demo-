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

// 3. Title Menu Stance Switcher ([Q]/[E]) + Endless Gauntlet Option + Between-Wave Buff Controls
window.addEventListener('keydown', (e) => {
  // Stance Switcher on Title Screen ([Q] or [E] or Left/Right)
  if (menuState.screen === 'TITLE') {
    if (e.code === 'KeyQ' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
      activeStanceIndex = (activeStanceIndex + MISTRZ_STANCES.length - 1) % MISTRZ_STANCES.length;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyE' || e.code === 'ArrowRight' || e.code === 'KeyD') {
      activeStanceIndex = (activeStanceIndex + 1) % MISTRZ_STANCES.length;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyG') {
      // Quick hotkey [G] or 4th menu item starts Endless Gauntlet!
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();
      startGauntletWave(1);
      return;
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      gauntletState.active = false; // Normal mode unless Gauntlet chosen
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
// 4. Render Stance Selector Bar on Title Screen + Gauntlet Wave HUD & Shrine Buff Screen
const _origRenderModes = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderModes.call(this, engine);
  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // A. Title Screen: Stance Selector Banner & Endless Gauntlet Shortcut Card
  if (menuState.screen === 'TITLE') {
    const stance = getActiveStance();
    ctx.save();

    // Compact Martial Arts Stance Pill right above the Title Menu buttons
    const sw = 540;
    const sh = 46;
    const sx = w / 2 - sw / 2;
    const sy = 236;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    ctx.strokeStyle = stance.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, sh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = stance.color;
    ctx.fillText(`◀ [Q / A]   ${stance.name}   [E / D] ▶`, w / 2, sy + 19);

    ctx.font = '11px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(stance.perk, w / 2, sy + 37);

    // Endless Gauntlet Banner at the bottom of the Title Screen
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 230, h - 76, 460, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#fb923c';
    ctx.fillText(`🔥 PRESS [G] FOR ENDLESS GAUNTLET  •  BEST STREAK: ${gauntletState.bestStreak} WINS`, w / 2, h - 55);

    ctx.restore();
    return;
  }

  // B. Active Gameplay: Show Active Stance & Endless Gauntlet Wave Counter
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

  // C. Between-Wave Shrine Perk Overlay (Endless Gauntlet Victory)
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
