// Challenger III: JASKÓŁKA (The Night Swallow), Kraków Rooftop Cutscene & Aerial Assassin Moveset

// 1. Unlock JASKÓŁKA on the Campaign Ladder
const jaskolkaSlot = MENU_CHALLENGERS.find((c) => c.id === 'JASKOLKA');
if (jaskolkaSlot) {
  jaskolkaSlot.unlocked = true;
  jaskolkaSlot.bio = 'A lethal Kraków rooftop assassin. Glass-cannon speedster who strikes from the sky.';
}

// 2. Jaskółka's Aerial Acrobat & Shadow Assassin Moveset
function buildJaskolkaMoves() {
  const base = buildSharedNormals();
  // Ultra-fast startup & light combos, slightly lower single-hit damage (glass-cannon speedster)
  base.ST_LP.startup = 3; base.ST_LP.totalFrames = 10;
  base.ST_LK.startup = 4; base.ST_LK.totalFrames = 12;
  base.ST_HP.startup = 7; base.ST_HP.hitboxes.at(0).damage = 75;
  base.ST_HK.startup = 8; base.ST_HK.hitboxes.at(0).damage = 85;

  return Object.assign(base, {
    QCF_LP: {
      id: 'QCF_LP', name: 'Pióro Wind Kunai (Light)', totalFrames: 34, startup: 10, active: 2, recovery: 22,
      hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(42), offsetY: toFixed(-105), width: toFixed(32), height: toFixed(24),
        damage: 50, chip: 10, hitstun: 14, blockstun: 12, hitstop: 7,
        pushbackX: toFixed(3.5), launchY: 0, heightType: 'MID', superGain: 45,
        projectile: { speedX: toFixed(11.8), damage: 50, hitstun: 14, blockstun: 12, w: toFixed(34), h: toFixed(22), offsetY: toFixed(-105) },
      }),
    },
    QCF_HP: {
      id: 'QCF_HP', name: 'Jaskółka Dive Kick (Heavy)', totalFrames: 36, startup: 9, active: 12, recovery: 15,
      velocityX: toFixed(13.5), velocityY: toFixed(-8.5), airborne: true, hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(18), offsetY: toFixed(-75), width: toFixed(78), height: toFixed(55),
        damage: 90, chip: 18, hitstun: 22, blockstun: 15, hitstop: 11,
        pushbackX: toFixed(5.5), launchY: 0, heightType: 'OVERHEAD', superGain: 80,
      }),
    },
    DP_LP: {
      id: 'DP_LP', name: 'Księżyc Crescent Flip (Light)', totalFrames: 34, startup: 4, active: 7, recovery: 23,
      velocityX: toFixed(4.0), velocityY: toFixed(-15.5), airborne: true,
      invincible: Array.of(1, 6), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(14), offsetY: toFixed(-165), width: toFixed(68), height: toFixed(105),
        damage: 85, chip: 16, hitstun: 24, blockstun: 14, hitstop: 12,
        pushbackX: toFixed(5.0), launchY: toFixed(-11.5), heightType: 'MID', superGain: 80,
      }),
    },
    DP_HP: {
      id: 'DP_HP', name: 'Księżyc Crescent Flip (Heavy)', totalFrames: 40, startup: 5, active: 9, recovery: 26,
      velocityX: toFixed(6.2), velocityY: toFixed(-18.2), airborne: true,
      invincible: Array.of(1, 8), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(14), offsetY: toFixed(-175), width: toFixed(75), height: toFixed(115),
        damage: 110, chip: 22, hitstun: 27, blockstun: 16, hitstop: 14,
        pushbackX: toFixed(6.0), launchY: toFixed(-13.0), heightType: 'MID', superGain: 95,
      }),
    },
    QCB_LK: {
      id: 'QCB_LK', name: 'Cień Shadow Dash (Light)', totalFrames: 26, startup: 7, active: 6, recovery: 13,
      velocityX: toFixed(16.5), invincible: Array.of(1, 9), hurtboxes: CROUCH_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(20), offsetY: toFixed(-95), width: toFixed(72), height: toFixed(45),
        damage: 70, chip: 14, hitstun: 19, blockstun: 13, hitstop: 10,
        pushbackX: toFixed(4.5), launchY: 0, heightType: 'LOW', superGain: 70,
      }),
    },
    QCB_HK: {
      id: 'QCB_HK', name: 'Cień Cross-Up Slash (Heavy)', totalFrames: 32, startup: 9, active: 7, recovery: 16,
      velocityX: toFixed(21.0), invincible: Array.of(1, 11), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(15), offsetY: toFixed(-120), width: toFixed(85), height: toFixed(70),
        damage: 95, chip: 18, hitstun: 23, blockstun: 15, hitstop: 12,
        pushbackX: toFixed(5.5), launchY: toFixed(-7.5), heightType: 'OVERHEAD', superGain: 90,
      }),
    },
    SUPER_ART: {
      id: 'SUPER_ART', name: 'SUPER: Taniec Jaskółki', totalFrames: 46, startup: 5, active: 18, recovery: 23,
      velocityX: toFixed(22.0), superCost: 1000, invincible: Array.of(1, 18), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(10), offsetY: toFixed(-150), width: toFixed(165), height: toFixed(135),
        damage: 285, chip: 48, hitstun: 36, blockstun: 22, hitstop: 16,
        pushbackX: toFixed(10.5), launchY: toFixed(-14.5), heightType: 'MID', superGain: 0,
      }),
    },
  });
}

// 3. Jaskółka's Mid-Fight Assassin Dialogue
const JASKOLKA_LINES = {
  intro: Array.of(
    'You will not even see my shadow, Mistrz.',
    'Tonight, the Kraków rooftops claim a legend!'
  ),
  p1_75: Array.of('It\'s nothing, for now.'),
  p2_75: Array.of('You think you\'re slick.'),
  p1_50: Array.of('Ooh, you are crumbling!'),
  p2_50: Array.of('Speed overcomes power, be quiet!'),
  p1_25: Array.of('I told you! You are no match!'),
  p2_25: Array.of('Ah, it\'s... dizzy...'),
  combo: Array.of('You cannot react in time!'),
  blockedHeavy: Array.of('Such power, only to be blocked.'),
  superMax: Array.of('Let\'s see how you handle your own medicine!'),
  turtling: Array.of('You boring Szczur!'),
  win: Array.of(
    'I am the Mistrzyni now, you weak bull!',
    'All that just to lose to an assassin...'
  ),
  loseDominant: Array.of('AH! You Skurwysyn!'),
  loseNormal: Array.of('Not again... NO! Nie mogę przegrać!'),
};
// 4. Kraków Moonlit Rooftop Intro Cutscene Script
const JASKOLKA_CUTSCENE = Array.of(
  { speaker: 'JASKÓŁKA', side: 'RIGHT', text: 'So, the Mistrz. I\'ve heard of your tales. You slice through enemies with power. But you underestimate the ability of speed.' },
  { speaker: 'MISTRZ', side: 'LEFT', text: 'Ah, the famed Jaskółka. I remember you when you were just an infant. It is usual to see you here in Kraków.' },
  { speaker: 'JASKÓŁKA', side: 'RIGHT', text: 'I am not here to talk. I am here to kill you.' },
  { speaker: 'MISTRZ', side: 'LEFT', text: 'So have the rest. But I am still standing on my feet, after 45 years.' }
);

const jaskolkaCutsceneState = {
  active: false,
  step: 0,
  charIndex: 0,
};

function startJaskolkaCutscene() {
  activeEnemyId = 'JASKOLKA';
  jaskolkaCutsceneState.active = true;
  jaskolkaCutsceneState.step = 0;
  jaskolkaCutsceneState.charIndex = 0;
  menuState.screen = 'JASKOLKA_CUTSCENE';
}

// Intercept Campaign Selection & Cutscene Controls
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'JASKOLKA_CUTSCENE') {
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      jaskolkaCutsceneState.active = false;
      engine.reset();
      menuState.screen = 'PLAYING';
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.stopImmediatePropagation();
      const line = JASKOLKA_CUTSCENE.at(jaskolkaCutsceneState.step);
      if (jaskolkaCutsceneState.charIndex < line.text.length) {
        jaskolkaCutsceneState.charIndex = line.text.length;
      } else if (jaskolkaCutsceneState.step < JASKOLKA_CUTSCENE.length - 1) {
        jaskolkaCutsceneState.step++;
        jaskolkaCutsceneState.charIndex = 0;
      } else {
        jaskolkaCutsceneState.active = false;
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
    return;
  }

  if (menuState.screen === 'CAMPAIGN' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    const chosen = MENU_CHALLENGERS.at(menuState.enemyIndex);
    if (chosen && chosen.id === 'JASKOLKA' && chosen.unlocked) {
      e.stopImmediatePropagation();
      startJaskolkaCutscene();
    }
  }
}, true);

// Configure JASKÓŁKA on Game Reset
const _origResetJaskolka = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetJaskolka.call(this);
  const p1 = this.state.fighters.at(0);
  const p2 = this.state.fighters.at(1);
  p1.name = 'MISTRZ';

  if (activeEnemyId === 'JASKOLKA') {
    p2.name = 'JASKÓŁKA';
    p2.color = '#312e81';
    p2.accent = '#c084fc';
    p2.hp = 850;
    p2.maxHp = 850;
    p2.moves = buildJaskolkaMoves();
    p2.stats = {
      walkFwd: toFixed(6.4),
      walkBack: toFixed(5.4),
      jumpY: toFixed(-19.2),
      jumpX: toFixed(7.8),
      grav: toFixed(0.82),
    };
    Object.assign(ENEMY_LINES, JASKOLKA_LINES);
  }
};

// 5. Moonlit Kraków Rooftop Stage Renderer
function drawKrakowRooftopStage(ctx, frame, camX, floorY, w, h) {
  // Deep Midnight Violet & Indigo Sky
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#04030f');
  sky.addColorStop(0.5, '#130e2e');
  sky.addColorStop(1, '#261844');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);

  // Silver-Violet Harvest Moon
  const moonX = w * 0.25 + (camX - w / 2) * 0.1;
  const moonY = 115;
  const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 145);
  halo.addColorStop(0, 'rgba(233, 213, 255, 0.5)');
  halo.addColorStop(0.5, 'rgba(168, 85, 247, 0.14)');
  halo.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 145, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3e8ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Distant Kraków Castle & Cathedral Spires Silhouette
  ctx.fillStyle = '#0a071d';
  const spires = Array.of(80, 210, 390, 560, 740, 910);
  const spireH = Array.of(140, 215, 165, 245, 185, 155);
  for (let i = 0; i < spires.length; i++) {
    const sx = spires.at(i) + (camX - w / 2) * 0.18;
    const sh = spireH.at(i);
    ctx.fillRect(sx - 28, floorY - sh, 56, sh);
    // Pointed Gothic Spire Roof
    ctx.beginPath();
    ctx.moveTo(sx - 32, floorY - sh);
    ctx.lineTo(sx, floorY - sh - 55);
    ctx.lineTo(sx + 32, floorY - sh);
    ctx.closePath();
    ctx.fill();

    // Warm Amber Tower Window
    ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.fillRect(sx - 5, floorY - sh + 22, 10, 18);
    ctx.fillStyle = '#0a071d';
  }

  // Drifting Night Wind Petals / Feathers
  ctx.fillStyle = 'rgba(216, 180, 254, 0.55)';
  for (let i = 0; i < 14; i++) {
    const px = (w - ((frame * 2.4 + i * 95) % (w + 100)));
    const py = ((i * 47 + Math.sin(frame * 0.05 + i) * 24) % (floorY - 30)) + 20;
    ctx.beginPath();
    ctx.ellipse(px, py, 5, 2.2, Math.sin(frame * 0.08 + i), 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark Slate Rooftop Ridge & Overlapping Shingles
  const roofGrad = ctx.createLinearGradient(0, floorY, 0, h);
  roofGrad.addColorStop(0, '#1e1b4b');
  roofGrad.addColorStop(0.35, '#0f172a');
  roofGrad.addColorStop(1, '#030712');
  ctx.fillStyle = roofGrad;
  ctx.fillRect(0, floorY, w, h - floorY);

  // Scalloped Roof Tile Edge
  ctx.strokeStyle = '#a855f7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(168, 85, 247, 0.25)';
  ctx.lineWidth = 2;
  for (let x = -40; x < w + 40; x += 36) {
    const tx = x + ((camX - w / 2) % 36);
    ctx.beginPath();
    ctx.arc(tx, floorY + 14, 16, 0, Math.PI);
    ctx.stroke();
  }
}
// 6. Use Moonlit Kraków Rooftop Stage for Jaskółka & Draw Sleek Assassin Visuals
const _origDrawStageJaskolka = Renderer.prototype.drawStage;
Renderer.prototype.drawStage = function (frame, camX, floorY, w, h, stageHalfW) {
  if (activeEnemyId === 'JASKOLKA' && menuState.screen === 'PLAYING') {
    drawKrakowRooftopStage(this.ctx, frame, camX, floorY, w, h);
    return;
  }
  _origDrawStageJaskolka.call(this, frame, camX, floorY, w, h, stageHalfW);
};

// Render Jaskółka with Sleek Dark-Indigo Shinobi Attire, Flowing Violet Scarf & Twin Daggers/Ribbons
const _prevDrawFighterJaskolka = Renderer.prototype.drawFighter;
Renderer.prototype.drawFighter = function (f, frame, camX, floorY) {
  if (f.name !== 'JASKÓŁKA') {
    _prevDrawFighterJaskolka.call(this, f, frame, camX, floorY);
    return;
  }

  const { ctx } = this;
  const x = camX + toPixels(f.x);
  const y = floorY + toPixels(f.y);
  const dir = f.facing;
  const breathe = Math.sin(frame * 0.16) * 2.5;
  const walkPhase = (f.state === 'WALK_FORWARD' || f.state === 'WALK_BACK') ? frame * 0.36 : 0;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, -toPixels(f.y), 32, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.y < -15000 || Math.abs(f.vx) > toFixed(8)) {
    ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-dir * 26, -65, 22, 52, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (f.superMeter >= 1000) {
    const aura = ctx.createRadialGradient(0, -68, 10, 0, -68, 84);
    aura.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -68, 84 + Math.sin(frame * 0.35) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(dir * 0.92, 0.95);

  if (f.state === 'KNOCKDOWN') {
    this.drawJointLimb(-44, -12, 0, -16, 44, -10, 13, '#312e81', '#090d16');
    ctx.fillStyle = '#f5d0a9';
    ctx.beginPath();
    ctx.arc(-48, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  let strikeAmt = 0;
  let torsoLean = 12;
  let isKick = false;
  let isActive = false;

  if (f.state === 'ATTACK' && f.currentMove) {
    const m = f.currentMove;
    const sf = f.stateFrame;
    isKick = m.id.includes('K') || m.id === 'QCF_HP';
    isActive = sf >= m.startup && sf < m.startup + m.active;

    if (sf < m.startup) {
      const t = sf / Math.max(1, m.startup);
      strikeAmt = -0.35 * Math.sin(t * Math.PI * 0.5);
      torsoLean = -10 * t;
    } else if (sf < m.startup + m.active) {
      strikeAmt = 1.0;
      torsoLean = 26;
    } else {
      const recT = (sf - (m.startup + m.active)) / Math.max(1, m.recovery);
      strikeAmt = Math.max(0, 1.0 - recT * 1.2);
      torsoLean = 26 * (1 - recT) + 12 * recT;
    }
  } else if (f.state === 'HITSTUN') {
    torsoLean = -22;
  }

  const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_'));
  const hipX = crouch ? -4 : 0;
  const hipY = crouch ? -44 : -66 + breathe * 0.3;
  const shoulderX = hipX + torsoLean;
  const shoulderY = (crouch ? -80 : -114) + breathe;
  const headX = shoulderX + 4;
  const headY = shoulderY - 20;

  const skinCol = '#f5d0a9';
  const suitCol = f.state === 'HITSTUN' ? '#fca5a5' : '#1e1b4b';
  const trimCol = '#c084fc';

  const stride = walkPhase ? Math.sin(walkPhase) * 20 : 0;
  this.drawJointLimb(hipX - 4, hipY, hipX - 10 - stride * 0.5, hipY * 0.5, -20 - stride, -5, 12, suitCol, '#090d16');

  let frontAnkleX = crouch ? 28 : 20 + stride;
  let frontAnkleY = -5;
  if (isKick && strikeAmt > 0) {
    frontAnkleX = 20 + 74 * strikeAmt;
    frontAnkleY = f.currentMove.id === 'QCF_HP' ? -25 * strikeAmt : -5 - 88 * strikeAmt;
  }
  this.drawJointLimb(hipX + 6, hipY, (hipX + frontAnkleX) * 0.5 + 12, hipY * 0.48, frontAnkleX, frontAnkleY, 13, suitCol, '#090d16');

  ctx.fillStyle = suitCol;
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 15, shoulderY);
  ctx.lineTo(shoulderX + 17, shoulderY);
  ctx.lineTo(hipX + 13, hipY + 4);
  ctx.lineTo(hipX - 13, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = trimCol;
  ctx.fillRect(hipX - 14, hipY - 4, 28, 7);
  const sashWave = Math.sin(frame * 0.28) * 9;
  this.drawJointLimb(hipX - 12, hipY + 1, hipX - 28, hipY + 10 + sashWave * 0.5, hipX - 46, hipY + 18 + sashWave, 5, trimCol, '#090d16');

  ctx.fillStyle = skinCol;
  ctx.beginPath();
  ctx.arc(headX, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.arc(headX + 1, headY + 2, 13.5, 0.05 * Math.PI, 0.95 * Math.PI);
  ctx.fill();

  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(headX - 2, headY - 4, 14, Math.PI * 0.85, Math.PI * 2.1);
  ctx.fill();
  const tailWave = Math.sin(frame * 0.3) * 8;
  this.drawJointLimb(headX - 12, headY - 8, headX - 28, headY - 14 + tailWave * 0.5, headX - 44, headY - 4 + tailWave, 6, '#090d16', '#c084fc');

  ctx.fillStyle = trimCol;
  ctx.fillRect(shoulderX - 12, shoulderY - 4, 26, 7);
  this.drawJointLimb(shoulderX - 12, shoulderY, shoulderX - 34, shoulderY + 6 - tailWave * 0.6, shoulderX - 58, shoulderY + 14 + tailWave, 6, trimCol, '#090d16');

  let leadFistX = shoulderX + 26;
  let leadFistY = shoulderY + 12 + breathe;
  let rearFistX = shoulderX - 10;
  let rearFistY = shoulderY + 15 - breathe;

  if (!isKick && strikeAmt !== 0) {
    if (strikeAmt < 0) {
      leadFistX = shoulderX + 8;
      leadFistY = shoulderY + 16;
    } else {
      const reachX = shoulderX + 82;
      const reachY = shoulderY + 4;
      leadFistX = shoulderX + 26 + (reachX - (shoulderX + 26)) * strikeAmt;
      leadFistY = shoulderY + 12 + (reachY - (shoulderY + 12)) * strikeAmt;
    }
  }

  this.drawJointLimb(shoulderX - 11, shoulderY + 4, rearFistX - 8, rearFistY + 10, rearFistX, rearFistY, 9, suitCol, '#090d16');
  this.drawGlove(rearFistX, rearFistY, trimCol);

  const elbowX = (shoulderX + 11 + leadFistX) * 0.5 - 4;
  const elbowY = Math.max(shoulderY + 14, (shoulderY + leadFistY) * 0.5 + 8);
  this.drawJointLimb(shoulderX + 11, shoulderY + 4, elbowX, elbowY, leadFistX, leadFistY, 10, suitCol, '#090d16');
  this.drawGlove(leadFistX, leadFistY, trimCol);

  if (isActive && f.currentMove) {
    ctx.save();
    const tipX = isKick ? frontAnkleX : leadFistX;
    const tipY = isKick ? frontAnkleY : leadFistY;
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.95)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(tipX - 14, tipY, 26, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  if (f.state === 'BLOCKSTUN') {
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(shoulderX + 14, shoulderY + 14, 46, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
  }

  ctx.restore();
};
// 7. Render the Kraków Rooftop Intro Cutscene
const _prevRenderJaskolkaCutscene = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen !== 'JASKOLKA_CUTSCENE') {
    _prevRenderJaskolkaCutscene.call(this, engine);
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const floorY = h - 135;

  const current = JASKOLKA_CUTSCENE.at(jaskolkaCutsceneState.step);
  if (f % 2 === 0 && jaskolkaCutsceneState.charIndex < current.text.length) {
    jaskolkaCutsceneState.charIndex++;
  }

  ctx.save();
  drawKrakowRooftopStage(ctx, f, w / 2, floorY, w, h);

  // MISTRZ standing alert on the left of the Kraków temple roof
  const mDummy = Object.assign({}, engine.state.fighters.at(0), {
    name: 'MISTRZ', x: toFixed(-150), y: 0, facing: 1, state: 'IDLE', superMeter: 0,
  });
  this.drawFighter(mDummy, f, w / 2, floorY);

  // JASKÓŁKA poised on the right roof ridge (drops down in the first 25 frames!)
  const dropY = Math.max(0, 180 - f * 9);
  const jDummy = Object.assign({}, engine.state.fighters.at(1), {
    name: 'JASKÓŁKA', x: toFixed(160), y: toFixed(-dropY), facing: -1, state: 'IDLE', superMeter: 0, accent: '#c084fc',
  });
  this.drawFighter(jDummy, f, w / 2, floorY);

  // Dialogue Box
  ctx.fillStyle = 'rgba(5, 8, 22, 0.92)';
  ctx.fillRect(40, h - 122, w - 80, 102);
  ctx.strokeStyle = current.speaker === 'JASKÓŁKA' ? '#c084fc' : '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, h - 122, w - 80, 102);

  ctx.fillStyle = current.speaker === 'JASKÓŁKA' ? '#c084fc' : '#facc15';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(current.speaker, 64, h - 94);

  // Wrap long cutscene line cleanly across 2 lines if needed
  ctx.fillStyle = '#f8fafc';
  ctx.font = '15px system-ui, sans-serif';
  const shown = current.text.slice(0, jaskolkaCutsceneState.charIndex);
  if (shown.length > 78) {
    const split = shown.lastIndexOf(' ', 78);
    ctx.fillText(shown.slice(0, split), 64, h - 68);
    ctx.fillText(shown.slice(split + 1), 64, h - 46);
  } else {
    ctx.fillText(shown, 64, h - 64);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('[SPACE / ENTER] CONTINUE   •   [ESC] SKIP', w - 60, h - 30);

  ctx.restore();
};

// 8. Aerial Assassin AI for JASKÓŁKA (Dive Kicks, Shadow Cross-Ups & Fast Combos)
const _prevGetAIJaskolka = getAIInput;
getAIInput = function () {
  if (activeEnemyId !== 'JASKOLKA') {
    return _prevGetAIJaskolka();
  }

  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  if (p1.guardCrushTimer > 0) {
    if (dist > 150000) return fwd;
    return p2.superMeter >= 1000 ? BTN.SUPER : BTN.HP;
  }

  if (p2.state === 'ATTACK' && p2.hasHit) {
    if (p2.superMeter >= 1000) return BTN.SUPER;
    return dist < 130000 ? (BTN.UP | BTN.SPECIAL) : BTN.SPECIAL;
  }

  if (aiRecoveryCooldown > 0) {
    aiRecoveryCooldown--;
    return fwd;
  }

  if (p1.state === 'ATTACK' && p1.currentMove) {
    if (aiLastSeenMoveFrame !== p1.stateFrame && p1.stateFrame === 1) {
      aiLastSeenMoveFrame = p1.stateFrame;
      aiBlockDecision = Math.random() < 0.72;
      const isLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
      aiGuessLow = Math.random() < 0.78 ? isLow : !isLow;
    }
    if (p1.stateFrame > p1.currentMove.startup + p1.currentMove.active + 2 && dist < 185000) {
      aiRecoveryCooldown = 8;
      return BTN.DOWN | BTN.SPECIAL;
    }
    if (aiBlockDecision && p1.stateFrame >= 3 && dist < 180000) {
      return back | (aiGuessLow ? BTN.DOWN : 0);
    }
    return 0;
  } else {
    aiLastSeenMoveFrame = -1;
  }

  const pace = aiDifficulty === 1 ? 34 : aiDifficulty === 2 ? 20 : 14;
  const cycle = engine.state.frame % pace;

  if (dist > 185000) {
    if (cycle === 6) {
      aiRecoveryCooldown = 12;
      return Math.random() < 0.5 ? BTN.SPECIAL : (BTN.DOWN | BTN.SPECIAL);
    }
    return fwd;
  }

  if (dist <= 185000 && cycle === 4) {
    aiRecoveryCooldown = aiDifficulty === 3 ? 6 : 10;
    if (p2.superMeter >= 1000) return BTN.SUPER;
    const roll = Math.random();
    if (roll < 0.30) return BTN.DOWN | BTN.SPECIAL;
    if (roll < 0.58) return BTN.DOWN | BTN.LK;
    if (roll < 0.82) return BTN.LP;
    return fwd | BTN.UP;
  }

  return fwd;
};

// 9. Fast 154 BPM Shamisen / Flute Assassin Soundtrack when fighting JASKÓŁKA
if (typeof MUSIC_TRACKS !== 'undefined') {
  MUSIC_TRACKS.JASKOLKA = {
    stepSec: 0.13,
    bass: Array.of(185.0, 0, 185.0, 220.0, 246.9, 220.0, 164.8, 185.0),
    lead: Array.of(740.0, 880.0, 1108.7, 987.8, 880.0, 740.0, 659.3, 740.0),
    wave: 'triangle',
    vol: 0.055,
  };
  const _origUpdateMusicJaskolka = updateMusicSequencer;
  updateMusicSequencer = function () {
    if (menuState.screen === 'PLAYING' && activeEnemyId === 'JASKOLKA' && sfx.ctx && !sfx.muted && !paused) {
      if (sfx.currentTrack !== 'JASKOLKA') {
        sfx.currentTrack = 'JASKOLKA';
        sfx.step = 0;
        sfx.nextNoteTime = sfx.ctx.currentTime + 0.05;
      }
      const track = MUSIC_TRACKS.JASKOLKA;
      while (sfx.nextNoteTime < sfx.ctx.currentTime + 0.12) {
        const idx = sfx.step % track.bass.length;
        const bassFreq = track.bass.at(idx);
        const leadFreq = track.lead.at(idx);
        const delay = Math.max(0, sfx.nextNoteTime - sfx.ctx.currentTime);
        if (bassFreq > 0) sfx.playTone(bassFreq, bassFreq * 0.98, track.stepSec * 0.85, 'triangle', track.vol * 1.25, delay);
        if (leadFreq > 0) sfx.playTone(leadFreq, leadFreq, track.stepSec * 0.72, 'triangle', track.vol * 0.9, delay);
        sfx.step++;
        sfx.nextNoteTime += track.stepSec;
      }
      return;
    }
    _origUpdateMusicJaskolka();
  };
}
// 10. Priority Campaign Hook so selecting JASKÓŁKA launches her Rooftop Cutscene & Fight
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'CAMPAIGN' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    const chosen = MENU_CHALLENGERS.at(menuState.enemyIndex);
    if (chosen && chosen.id === 'JASKOLKA' && chosen.unlocked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      startJaskolkaCutscene();
    }
  }
}, true);

// Re-apply Jaskółka's stats, moves, and dialogue AFTER all earlier reset hooks
const _finalResetJaskolka = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _finalResetJaskolka.call(this);
  if (activeEnemyId === 'JASKOLKA') {
    const p1 = this.state.fighters.at(0);
    const p2 = this.state.fighters.at(1);
    p1.name = 'MISTRZ';
    p2.name = 'JASKÓŁKA';
    p2.color = '#312e81';
    p2.accent = '#c084fc';
    p2.hp = 850;
    p2.maxHp = 850;
    p2.moves = buildJaskolkaMoves();
    p2.stats = {
      walkFwd: toFixed(6.4),
      walkBack: toFixed(5.4),
      jumpY: toFixed(-19.2),
      jumpX: toFixed(7.8),
      grav: toFixed(0.82),
    };
    Object.assign(ENEMY_LINES, JASKOLKA_LINES);
  }
};
// 11. Override kowal.js fallback whenever JASKÓŁKA (index 2) is selected on Campaign screen
const _origTickJaskolkaIntercept = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  // If kowal.js started 'PLAYING' while JASKÓŁKA was highlighted on the Campaign menu, redirect to Jaskółka's Cutscene!
  if (
    menuState.screen === 'PLAYING' &&
    this.state.frame === 1 &&
    MENU_CHALLENGERS.at(menuState.enemyIndex) &&
    MENU_CHALLENGERS.at(menuState.enemyIndex).id === 'JASKOLKA' &&
    activeEnemyId !== 'JASKOLKA'
  ) {
    startJaskolkaCutscene();
    return;
  }
  _origTickJaskolkaIntercept.call(this, p1Btns, p2Btns);
};

// Also make sure returning to Menu resets enemyIndex cleanly so Quick Sparring still picks Iska
const _origRenderMenuResetIdx = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen === 'TITLE' && menuState.titleIndex === 2) {
    menuState.enemyIndex = 0;
  }
  _origRenderMenuResetIdx.call(this, engine);
};

