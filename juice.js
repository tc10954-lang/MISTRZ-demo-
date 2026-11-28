// Combat Juice Pack (Super Flash Freeze, Dodge Dash) + Post-Match Victory Rank Screen
const juiceState = {
  superFlashTimer: 0,
  superFlashUser: null,
  dashCooldown: Array.of(0, 0),
  dashInvuln: Array.of(0, 0),
  dashTrail: Array.of(),
  lastTapDir: 0,
  lastTapFrame: -99,
  maxComboP1: 0,
  matchFrames: 0,
  victoryIndex: 0,
};

// Reset juice & victory tracking on rematch
const _origResetJuice = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetJuice.call(this);
  juiceState.superFlashTimer = 0;
  juiceState.superFlashUser = null;
  juiceState.dashCooldown = Array.of(0, 0);
  juiceState.dashInvuln = Array.of(0, 0);
  juiceState.dashTrail = Array.of();
  juiceState.maxComboP1 = 0;
  juiceState.matchFrames = 0;
  juiceState.victoryIndex = 0;
};

// Trigger Super Flash Freeze when Super Art activates
const _origStartMoveJuice = GameEngine.prototype.startMove;
GameEngine.prototype.startMove = function (f, move) {
  const prevState = f.state;
  const prevFrame = f.stateFrame;
  _origStartMoveJuice.call(this, f, move);

  if (move.id === 'SUPER_ART' && f.state === 'ATTACK' && (prevState !== 'ATTACK' || prevFrame !== f.stateFrame)) {
    juiceState.superFlashTimer = 26;
    juiceState.superFlashUser = f;
  }
};

// Invincible Dodge Dash Helper
function performDodgeDash(fighter, dirSign) {
  const idx = fighter.index;
  if (juiceState.dashCooldown.at(idx) > 0 || fighter.y !== 0 || fighter.state === 'HITSTUN' || fighter.state === 'KNOCKDOWN') {
    return;
  }
  juiceState.dashCooldown[idx] = 28;
  juiceState.dashInvuln[idx] = 12;
  fighter.vx = dirSign * toFixed(16.5);
  for (let i = 0; i < 3; i++) {
    juiceState.dashTrail.push({
      x: fighter.x - dirSign * toFixed(i * 18),
      y: fighter.y,
      color: idx === 0 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(250, 204, 21, 0.35)',
      life: 12 - i * 2,
    });
  }
  if (typeof sfx !== 'undefined') sfx.sfxWhiff(false);
}

// Listen for [Shift] Dodge Dash + Double-Tap [A]/[D] + Victory Screen Menu Navigation
window.addEventListener('keydown', (e) => {
  if (menuState.screen !== 'PLAYING' || paused) return;

  if (engine.state.roundOver) {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      e.stopImmediatePropagation();
      juiceState.victoryIndex = (juiceState.victoryIndex + 2) % 3;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      e.stopImmediatePropagation();
      juiceState.victoryIndex = (juiceState.victoryIndex + 1) % 3;
      if (typeof sfx !== 'undefined') sfx.sfxMenuMove();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();

      if (juiceState.victoryIndex === 0) {
        const order = Array.of('ISKA', 'KOWAL', 'JASKOLKA');
        const curIdx = order.indexOf(activeEnemyId);
        const nextId = order.at((curIdx + 1) % order.length);
        const slotIdx = MENU_CHALLENGERS.findIndex((c) => c.id === nextId);
        if (slotIdx >= 0) menuState.enemyIndex = slotIdx;

        if (nextId === 'KOWAL' && typeof startKowalCutscene === 'function') {
          startKowalCutscene();
        } else if (nextId === 'JASKOLKA' && typeof startJaskolkaCutscene === 'function') {
          startJaskolkaCutscene();
        } else {
          activeEnemyId = 'ISKA';
          engine.reset();
        }
      } else if (juiceState.victoryIndex === 1) {
        engine.reset();
      } else {
        menuState.screen = 'TITLE';
      }
    }
    return;
  }

  const p1 = engine.state.fighters.at(0);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    const dir = keys.has('KeyA') ? -1 : keys.has('KeyD') ? 1 : p1.facing;
    performDodgeDash(p1, dir);
  } else if (!e.repeat && (e.code === 'KeyA' || e.code === 'KeyD')) {
    const tapDir = e.code === 'KeyD' ? 1 : -1;
    if (juiceState.lastTapDir === tapDir && engine.state.frame - juiceState.lastTapFrame <= 14) {
      performDodgeDash(p1, tapDir);
      juiceState.lastTapDir = 0;
    } else {
      juiceState.lastTapDir = tapDir;
      juiceState.lastTapFrame = engine.state.frame;
    }
  }
}, true);

// Grant Invulnerability during Dodge Dash
const _origGetHurtboxesJuice = GameEngine.prototype.getHurtboxes;
GameEngine.prototype.getHurtboxes = function (f) {
  if (juiceState.dashInvuln.at(f.index) > 0) return Array.of();
  return _origGetHurtboxesJuice.call(this, f);
};

// Update Super Flash Freeze, Dash Cooldowns & Match Stats
const _origTickJuice = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  if (menuState.screen === 'PLAYING' && !paused) {
    if (juiceState.superFlashTimer > 0) {
      juiceState.superFlashTimer--;
      this.state.frame++;
      return;
    }

    for (let i = 0; i < 2; i++) {
      if (juiceState.dashCooldown.at(i) > 0) juiceState.dashCooldown[i]--;
      if (juiceState.dashInvuln.at(i) > 0) juiceState.dashInvuln[i]--;
    }
    juiceState.dashTrail = juiceState.dashTrail.filter((t) => --t.life > 0);

    if (!this.state.roundOver) {
      juiceState.matchFrames++;
    }
  }

  _origTickJuice.call(this, p1Btns, p2Btns);

  const p2 = this.state.fighters.at(1);
  if (p2.comboCount > juiceState.maxComboP1) {
    juiceState.maxComboP1 = p2.comboCount;
  }
};
// Render Dash Ghost Afterimages, Super Art Cinematic Flash & Post-Match Victory Rank Screen
const _origRenderJuice = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderJuice.call(this, engine);
  if (menuState.screen !== 'PLAYING') return;

  const { ctx } = this;
  const state = engine.state;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const p1 = state.fighters.at(0);
  const p2 = state.fighters.at(1);
  const camX = w / 2 - toPixels((p1.x + p2.x) / 2) * 0.65;
  const floorY = h - 88;

  // 1. Dodge Dash Ghost Afterimages
  for (const ghost of juiceState.dashTrail) {
    const gx = camX + toPixels(ghost.x);
    const gy = floorY + toPixels(ghost.y) - 65;
    ctx.save();
    ctx.globalAlpha = ghost.life / 12;
    ctx.fillStyle = ghost.color;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 24, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Super Art Cinematic Freeze-Frame ("SUPER FLASH")
  if (juiceState.superFlashTimer > 0 && juiceState.superFlashUser) {
    const u = juiceState.superFlashUser;
    const ux = camX + toPixels(u.x);
    const uy = floorY + toPixels(u.y) - 85;

    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 22, 0.72)';
    ctx.fillRect(0, 0, w, h);

    // Radial Anime Speed-Lines
    ctx.strokeStyle = u.index === 0 ? '#38bdf8' : '#facc15';
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const ang = (i * Math.PI * 2) / 24 + state.frame * 0.08;
      ctx.beginPath();
      ctx.moveTo(ux + Math.cos(ang) * 45, uy + Math.sin(ang) * 45);
      ctx.lineTo(ux + Math.cos(ang) * 520, uy + Math.sin(ang) * 520);
      ctx.stroke();
    }

    // Glowing Energy Burst Ring
    const burst = ctx.createRadialGradient(ux, uy, 8, ux, uy, 110);
    burst.addColorStop(0, '#ffffff');
    burst.addColorStop(0.4, u.index === 0 ? '#38bdf8' : '#facc15');
    burst.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = burst;
    ctx.beginPath();
    ctx.arc(ux, uy, 110, 0, Math.PI * 2);
    ctx.fill();

    // Super Art Callout Banner
    ctx.fillStyle = '#facc15';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(u.currentMove ? u.currentMove.name.toUpperCase() : 'SUPER ART!', w / 2, 130);
    ctx.restore();
  }

  // 3. Post-Match Arcade Victory & Rank Scroll (Replaces the plain yellow banner)
  if (state.roundOver) {
    const p1Won = p1.hp > 0;
    const hpPct = Math.max(0, Math.round((p1.hp / p1.maxHp) * 100));
    const sec = (juiceState.matchFrames / 60).toFixed(1);

    let grade = 'C';
    let gradeCol = '#94a3b8';
    if (!p1Won) {
      grade = 'F';
      gradeCol = '#ef4444';
    } else if (hpPct >= 75 && juiceState.maxComboP1 >= 3) {
      grade = 'S';
      gradeCol = '#facc15';
    } else if (hpPct >= 50) {
      grade = 'A';
      gradeCol = '#4ade80';
    } else if (hpPct >= 25) {
      grade = 'B';
      gradeCol = '#38bdf8';
    }

    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 22, 0.84)';
    ctx.fillRect(0, 0, w, h);

    // Center Victory Scroll Panel
    const pw = 500;
    const ph = 370;
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = p1Won ? '#facc15' : '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 14);
    ctx.fill();
    ctx.stroke();

    // Header Title
    ctx.textAlign = 'center';
    ctx.font = '900 32px system-ui, sans-serif';
    ctx.fillStyle = p1Won ? '#facc15' : '#f87171';
    ctx.fillText(p1Won ? `MISTRZ DEFEATED ${p2.name}!` : `${p2.name} WINS THE DUEL`, w / 2, py + 48);

    // Rank Grade Badge on Right Side of Stats
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = gradeCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + pw - 82, py + 118, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('RANK', px + pw - 82, py + 94);
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillStyle = gradeCol;
    ctx.fillText(grade, px + pw - 82, py + 136);

    // Match Stats on Left Side
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`REMAINING HP:  ${hpPct}%`, px + 40, py + 96);
    ctx.fillText(`MAX COMBO:     ${juiceState.maxComboP1} HITS`, px + 40, py + 124);
    ctx.fillText(`BATTLE TIME:   ${sec}s`, px + 40, py + 152);

    // Interactive Post-Match Options
    const options = Array.of('NEXT CHALLENGER', 'REMATCH', 'RETURN TO MENU');
    options.forEach((label, idx) => {
      const sel = juiceState.victoryIndex === idx;
      const bw = 360;
      const bh = 44;
      const bx = w / 2 - bw / 2;
      const by = py + 185 + idx * 54;

      ctx.fillStyle = sel ? '#dc2626' : '#1e293b';
      ctx.strokeStyle = sel ? '#facc15' : '#475569';
      ctx.lineWidth = sel ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = sel ? '#ffffff' : '#cbd5e1';
      ctx.fillText(sel ? `▶  ${label}  ◀` : label, w / 2, by + 28);
    });

    ctx.restore();
  }
};
// Display the Enemy's Final Win/Lose Quote cleanly above the Post-Match Victory Scroll
const _origRenderFinalQuote = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderFinalQuote.call(this, engine);
  if (menuState.screen !== 'PLAYING' || !engine.state.roundOver) return;
  if (typeof dialogueState === 'undefined' || !dialogueState.text) return;

  const { ctx } = this;
  const w = ctx.canvas.width;
  const p2 = engine.state.fighters.at(1);

  ctx.save();
  ctx.font = 'italic bold 14px system-ui, sans-serif';
  const label = `${p2.name}: "${dialogueState.text}"`;
  const boxW = Math.min(w - 80, ctx.measureText(label).width + 36);
  const bx = w / 2 - boxW / 2;
  const by = 52;

  ctx.fillStyle = '#fefce8';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, 34, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.fillText(label, w / 2, by + 22);
  ctx.restore();
};
