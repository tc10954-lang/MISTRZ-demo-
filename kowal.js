// Challenger II: KOWAL (The Blacksmith), Sunset Cliff Cutscene & Polish Roster
let activeEnemyId = 'ISKA';
let kowalUnlocked = localStorage.getItem('mistrz_kowal_unlocked') === 'true';

// 1. Update Campaign Roster to Authentic Polish Names & Unlock Kowal
MENU_CHALLENGERS.length = 0;
MENU_CHALLENGERS.push(
  {
    id: 'ISKA',
    rank: 'CHALLENGER I',
    name: 'ISKA',
    title: 'The Crimson Spark',
    style: 'High-Speed Rushdown & Axe Kicks',
    bio: 'Your former star pupil. Cocky, relentless, and eager to prove you belong in retirement.',
    unlocked: true,
  },
  {
    id: 'KOWAL',
    rank: 'CHALLENGER II',
    name: 'KOWAL',
    title: 'The Mountain Blacksmith',
    style: 'Heavyweight Power & Forged Iron Strikes',
    bio: 'Slow, massive, and honorable. Climbed the peaks to demand a proper duel for the title.',
    unlocked: true, // Playable immediately for testing & unlocks permanently when Iska falls!
  },
  {
    id: 'JASKOLKA',
    rank: 'CHALLENGER III',
    name: 'JASKÓŁKA',
    title: 'The Night Swallow',
    style: 'Acrobatic Aerials & Dive Kicks',
    bio: 'Strikes from the sky before your feet leave the floorboards. Coming soon.',
    unlocked: false,
  },
  {
    id: 'KRUK',
    rank: 'CHALLENGER IV',
    name: 'KRUK',
    title: 'The Black Raven',
    style: 'Dirty Street Feints & Counters',
    bio: 'An exiled rival who cares nothing for honor—only stealing the Mistrz title. Coming soon.',
    unlocked: false,
  },
  {
    id: 'GROM',
    rank: 'CHALLENGER V',
    name: 'GROM',
    title: 'Tatra Thunderbolt',
    style: 'Long-Range Storm Ki & Zoning',
    bio: 'Mastered pure lightning energy in the frozen mountain peaks. Coming soon.',
    unlocked: false,
  },
  {
    id: 'DUCH',
    rank: 'FINAL TRIAL',
    name: 'DUCH MISTRZA',
    title: 'Spirit of the Master',
    style: 'Mirrors Your Own Mastery',
    bio: 'Only when all five challengers fall does the true spirit awaken. Coming soon.',
    unlocked: false,
  }
);

// 2. Kowal's Heavyweight Moveset (Slow startup, devastating damage & heavy hitstop)
function buildKowalMoves() {
  const base = buildSharedNormals();
  // Make Kowal's normals slower & heavier-hitting
  base.ST_HP.startup = 12; base.ST_HP.recovery = 19; base.ST_HP.hitboxes.damage = 110; base.ST_HP.hitboxes.hitstop = 15;
  base.ST_HK.startup = 14; base.ST_HK.recovery = 21; base.ST_HK.hitboxes.damage = 120; base.ST_HK.hitboxes.hitstop = 16;
  base.CR_HK.startup = 11; base.CR_HK.recovery = 24; base.CR_HK.hitboxes.damage = 100;

  return Object.assign(base, {
    QCF_LP: {
      id: 'QCF_LP', name: 'Kuźnia Ember Wave (Light)', totalFrames: 48, startup: 16, active: 3, recovery: 29,
      hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(45), offsetY: toFixed(-95), width: toFixed(44), height: toFixed(44),
        damage: 85, chip: 18, hitstun: 20, blockstun: 16, hitstop: 12,
        pushbackX: toFixed(5.5), launchY: 0, heightType: 'MID', superGain: 60,
        projectile: { speedX: toFixed(5.4), damage: 85, hitstun: 20, blockstun: 16, w: toFixed(48), h: toFixed(48), offsetY: toFixed(-95) },
      }),
    },
    QCF_HP: {
      id: 'QCF_HP', name: 'Żelazo Shoulder Charge (Heavy)', totalFrames: 44, startup: 15, active: 8, recovery: 21,
      velocityX: toFixed(10.5), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(20), offsetY: toFixed(-130), width: toFixed(85), height: toFixed(75),
        damage: 135, chip: 26, hitstun: 28, blockstun: 18, hitstop: 16,
        pushbackX: toFixed(9.5), launchY: toFixed(-10.5), heightType: 'MID', superGain: 100,
      }),
    },
    DP_LP: {
      id: 'DP_LP', name: 'Młot Rising Anvil (Light)', totalFrames: 44, startup: 6, active: 8, recovery: 30,
      velocityX: toFixed(3.2), velocityY: toFixed(-12.5), airborne: true,
      invincible: Array.of(1, 7), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(15), offsetY: toFixed(-165), width: toFixed(68), height: toFixed(105),
        damage: 125, chip: 24, hitstun: 28, blockstun: 17, hitstop: 16,
        pushbackX: toFixed(6.5), launchY: toFixed(-12.5), heightType: 'MID', superGain: 95,
      }),
    },
    DP_HP: {
      id: 'DP_HP', name: 'Młot Rising Anvil (Heavy)', totalFrames: 52, startup: 8, active: 10, recovery: 34,
      velocityX: toFixed(4.8), velocityY: toFixed(-15.0), airborne: true,
      invincible: Array.of(1, 10), hurtboxes: AIR_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(15), offsetY: toFixed(-175), width: toFixed(75), height: toFixed(115),
        damage: 160, chip: 30, hitstun: 32, blockstun: 19, hitstop: 18,
        pushbackX: toFixed(8.0), launchY: toFixed(-14.5), heightType: 'MID', superGain: 120,
      }),
    },
    QCB_LK: {
      id: 'QCB_LK', name: 'Kowadło Slam (Light)', totalFrames: 40, startup: 16, active: 6, recovery: 18,
      velocityX: toFixed(4.0), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(25), offsetY: toFixed(-90), width: toFixed(95), height: toFixed(85),
        damage: 115, chip: 22, hitstun: 24, blockstun: 17, hitstop: 15,
        pushbackX: toFixed(7.0), launchY: 0, heightType: 'OVERHEAD', superGain: 85,
      }),
    },
    QCB_HK: {
      id: 'QCB_HK', name: 'Kowadło Earthbreaker (Heavy)', totalFrames: 48, startup: 20, active: 7, recovery: 21,
      velocityX: toFixed(5.5), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(25), offsetY: toFixed(-95), width: toFixed(110), height: toFixed(90),
        damage: 145, chip: 28, hitstun: 30, blockstun: 19, hitstop: 17,
        pushbackX: toFixed(8.5), launchY: toFixed(-9.5), heightType: 'OVERHEAD', superGain: 105,
      }),
    },
    SUPER_ART: {
      id: 'SUPER_ART', name: 'SUPER: Gniew Kowala', totalFrames: 60, startup: 10, active: 16, recovery: 34,
      superCost: 1000, invincible: Array.of(1, 16), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(20), offsetY: toFixed(-155), width: toFixed(240), height: toFixed(145),
        damage: 340, chip: 65, hitstun: 42, blockstun: 26, hitstop: 22,
        pushbackX: toFixed(13.0), launchY: toFixed(-15.5), heightType: 'MID', superGain: 0,
      }),
    },
  });
}

// 3. Separate Dialogue Pools for ISKA vs KOWAL
const ISKA_LINES = Object.assign({}, ENEMY_LINES);
const KOWAL_LINES = {
  intro: Array.of(
    'The moment I have waited years for. A worthy opponent.',
    'An honourable battle to the end, Mistrz.'
  ),
  p1_75: Array.of('We all make mistakes.'),
  p2_75: Array.of('Ah, a good one.'),
  p1_50: Array.of('Careful, Mistrz. Do not underestimate me.'),
  p2_50: Array.of('There we go! Show the world what your name means!'),
  p1_25: Array.of('On the brink of embarrassment, aren\'t you?'),
  p2_25: Array.of('Enough! I came here for a title!'),
  combo: Array.of('Can you stop me? I don\'t think so.'),
  blockedHeavy: Array.of('Your title is weakening. If I could just snatch it...'),
  superMax: Array.of('Those lessons were not for nothing...'),
  turtling: Array.of('What is this? Show some respect, old man!'),
  win: Array.of('Oh, the glory! How it shimmers away! And passes to me!'),
  loseDominant: Array.of('Do not speak. I know you\'re gonna run your cocky mouth throughout the town.'),
  loseNormal: Array.of('A disappointing result, but a brilliant match. It is an honour.'),
};
// 4. Sunset Mountain Cliffside Intro Cutscene Script
const KOWAL_CUTSCENE = Array.of(
  { speaker: 'KOWAL', side: 'RIGHT', text: 'Sitting on a cliff won\'t protect your title, Mistrz.' },
  { speaker: 'MISTRZ', side: 'LEFT', text: 'I am not merely sitting on a cliff, child. I am meditating. And yes, it does help me.' },
  { speaker: 'KOWAL', side: 'RIGHT', text: 'Oh, did Iska really take the energy out of you? I know that you are stronger than that. And we will test that.' },
  { speaker: 'MISTRZ', side: 'LEFT', text: 'As you wish, Kowal.' }
);

const cutsceneState = {
  active: false,
  step: 0,
  charIndex: 0,
};

function startKowalCutscene() {
  activeEnemyId = 'KOWAL';
  cutsceneState.active = true;
  cutsceneState.step = 0;
  cutsceneState.charIndex = 0;
  menuState.screen = 'CUTSCENE';
}

// Intercept Campaign Selection & Quick Sparring to launch ISKA or KOWAL + Cutscene
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'CUTSCENE') {
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      cutsceneState.active = false;
      engine.reset();
      menuState.screen = 'PLAYING';
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.stopImmediatePropagation();
      const line = KOWAL_CUTSCENE[cutsceneState.step];
      if (cutsceneState.charIndex < line.text.length) {
        cutsceneState.charIndex = line.text.length; // Instant reveal full line
      } else if (cutsceneState.step < KOWAL_CUTSCENE.length - 1) {
        cutsceneState.step++;
        cutsceneState.charIndex = 0;
      } else {
        cutsceneState.active = false;
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
    return;
  }

  if (menuState.screen === 'TITLE' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    if (menuState.titleIndex === 2) {
      activeEnemyId = 'ISKA';
    }
  }

  if (menuState.screen === 'CAMPAIGN' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    const chosen = MENU_CHALLENGERS[menuState.enemyIndex];
    if (chosen && chosen.unlocked) {
      e.stopImmediatePropagation();
      if (chosen.id === 'KOWAL') {
        startKowalCutscene();
      } else {
        activeEnemyId = 'ISKA';
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
  }
}, true);

// Configure Enemy Fighter (ISKA vs KOWAL) + Dialogue Pool on every reset
const _origResetKowal = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetKowal.call(this);
  const p1 = this.state.fighters;
  const p2 = this.state.fighters;
  p1.name = 'MISTRZ';

  if (activeEnemyId === 'KOWAL') {
    p2.name = 'KOWAL';
    p2.color = '#334155';
    p2.accent = '#f97316';
    p2.hp = 1250;
    p2.maxHp = 1250;
    p2.moves = buildKowalMoves();
    p2.stats = {
      walkFwd: toFixed(2.7),
      walkBack: toFixed(2.2),
      jumpY: toFixed(-14.2),
      jumpX: toFixed(3.8),
      grav: toFixed(0.95),
    };
    Object.assign(ENEMY_LINES, KOWAL_LINES);
  } else {
    p2.name = 'ISKA';
    Object.assign(ENEMY_LINES, ISKA_LINES);
  }
};
engine.reset();

// 5. Sunset Mountain Cliffside Background & Cutscene Renderer
function drawSunsetMountainStage(ctx, frame, camX, floorY, w, h) {
  // Rich Sunset Sky Gradient (Deep Indigo -> Crimson -> Burning Gold)
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#1e1b4b');
  sky.addColorStop(0.35, '#7f1d1d');
  sky.addColorStop(0.72, '#ea580c');
  sky.addColorStop(1, '#fde047');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);

  // Giant Setting Sun on the Horizon
  const sunX = w * 0.68 + (camX - w / 2) * 0.08;
  const sunY = floorY - 68;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 190);
  sunGlow.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
  sunGlow.addColorStop(0.35, 'rgba(251, 146, 60, 0.45)');
  sunGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
  ctx.fill();

  // Drifting Sunset Clouds
  ctx.fillStyle = 'rgba(254, 215, 170, 0.28)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + frame * 0.15) % (w + 240)) - 120;
    const cy = 65 + (i % 3) * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 85, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far Tatra Mountain Peaks
  ctx.fillStyle = '#431407';
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  const farPeaks = Array.of(0, 140, 290, 450, 620, 790, 960, 1120);
  const farHeights = Array.of(130, 225, 165, 255, 180, 240, 150, 190);
  for (let i = 0; i < farPeaks.length; i++) {
    ctx.lineTo(farPeaks[i] + (camX - w / 2) * 0.15, floorY - farHeights[i]);
  }
  ctx.lineTo(w, floorY);
  ctx.closePath();
  ctx.fill();

  // Mid Mountain Ridge & Mist Valley
  ctx.fillStyle = '#290d06';
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  const midPeaks = Array.of(0, 180, 380, 560, 760, 940, 1100);
  const midHeights = Array.of(95, 160, 110, 175, 120, 155, 100);
  for (let i = 0; i < midPeaks.length; i++) {
    ctx.lineTo(midPeaks[i] + (camX - w / 2) * 0.28, floorY - midHeights[i]);
  }
  ctx.lineTo(w, floorY);
  ctx.closePath();
  ctx.fill();

  // Rugged Cliff Edge Ledge (Foreground)
  const cliffGrad = ctx.createLinearGradient(0, floorY, 0, h);
  cliffGrad.addColorStop(0, '#57534e');
  cliffGrad.addColorStop(0.25, '#292524');
  cliffGrad.addColorStop(1, '#0c0a09');
  ctx.fillStyle = cliffGrad;
  ctx.fillRect(0, floorY, w, h - floorY);

  // Golden Sunset Rim Light along the Cliff Edge
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w, floorY);
  ctx.stroke();
}
// 6. Use Sunset Mountain Stage for Kowal Fights & Draw Heavyweight Kowal Visuals
const _origDrawStageKowal = Renderer.prototype.drawStage;
Renderer.prototype.drawStage = function (frame, camX, floorY, w, h, stageHalfW) {
  if (activeEnemyId === 'KOWAL' && menuState.screen === 'PLAYING') {
    drawSunsetMountainStage(this.ctx, frame, camX, floorY, w, h);
    return;
  }
  _origDrawStageKowal.call(this, frame, camX, floorY, w, h, stageHalfW);
};

// Render Kowal with Broad Heavyweight Shoulders, Blacksmith Apron, & Glowing Forge Gauntlets
const _origDrawFighterKowal = Renderer.prototype.drawFighter;
Renderer.prototype.drawFighter = function (f, frame, camX, floorY) {
  if (f.name !== 'KOWAL') {
    _origDrawFighterKowal.call(this, f, frame, camX, floorY);
    return;
  }

  const { ctx } = this;
  const x = camX + toPixels(f.x);
  const y = floorY + toPixels(f.y);
  const dir = f.facing;
  const breathe = Math.sin(frame * 0.08) * 2;
  const walkPhase = (f.state === 'WALK_FORWARD' || f.state === 'WALK_BACK') ? frame * 0.18 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Heavy ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, -toPixels(f.y), 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.superMeter >= 1000) {
    const aura = ctx.createRadialGradient(0, -80, 12, 0, -80, 96);
    aura.addColorStop(0, 'rgba(249, 115, 22, 0.42)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -80, 96 + Math.sin(frame * 0.25) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(dir, 1);

  if (f.state === 'KNOCKDOWN') {
    this.drawJointLimb(-55, -16, 0, -20, 55, -14, 20, '#334155', '#090d16');
    ctx.fillStyle = '#e2b48a';
    ctx.beginPath();
    ctx.arc(-58, -18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  let strikeAmt = 0;
  let torsoLean = 8;
  let isKick = false;
  let isActive = false;

  if (f.state === 'ATTACK' && f.currentMove) {
    const m = f.currentMove;
    const sf = f.stateFrame;
    isKick = m.id.includes('K') && !m.id.startsWith('QCB');
    isActive = sf >= m.startup && sf < m.startup + m.active;

    if (sf < m.startup) {
      const t = sf / Math.max(1, m.startup);
      strikeAmt = -0.4 * Math.sin(t * Math.PI * 0.5);
      torsoLean = -14 * t;
    } else if (sf < m.startup + m.active) {
      strikeAmt = 1.0;
      torsoLean = 24;
    } else {
      const recT = (sf - (m.startup + m.active)) / Math.max(1, m.recovery);
      strikeAmt = Math.max(0, 1.0 - recT * 1.1);
      torsoLean = 24 * (1 - recT) + 8 * recT;
    }
  } else if (f.state === 'HITSTUN') {
    torsoLean = -20;
  }

  const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_'));
  const hipX = crouch ? -4 : 0;
  const hipY = crouch ? -52 : -76 + breathe * 0.3;
  const shoulderX = hipX + torsoLean;
  const shoulderY = (crouch ? -96 : -134) + breathe;
  const headX = shoulderX + 5;
  const headY = shoulderY - 22;

  const skinCol = '#e2b48a';
  const pantsCol = '#1e293b';

  // Heavy Pillar Legs
  const stride = walkPhase ? Math.sin(walkPhase) * 15 : 0;
  this.drawJointLimb(hipX - 6, hipY, hipX - 14 - stride * 0.5, hipY * 0.5, -26 - stride, -6, 18, pantsCol, '#090d16');

  let frontAnkleX = crouch ? 34 : 26 + stride;
  let frontAnkleY = -6;
  if (isKick && strikeAmt > 0) {
    frontAnkleX = 26 + 68 * strikeAmt;
    frontAnkleY = -6 - 65 * strikeAmt;
  }
  this.drawJointLimb(hipX + 8, hipY, (hipX + frontAnkleX) * 0.5 + 10, hipY * 0.5, frontAnkleX, frontAnkleY, 19, pantsCol, '#090d16');

  // Broad Muscular Blacksmith Torso & Leather Apron
  ctx.fillStyle = f.state === 'HITSTUN' ? '#fca5a5' : skinCol;
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 26, shoulderY);
  ctx.lineTo(shoulderX + 28, shoulderY);
  ctx.lineTo(hipX + 20, hipY + 4);
  ctx.lineTo(hipX - 20, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy Forged Leather Apron
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 14, shoulderY + 4);
  ctx.lineTo(shoulderX + 16, shoulderY + 4);
  ctx.lineTo(hipX + 18, hipY + 18);
  ctx.lineTo(hipX - 18, hipY + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iron-Studded Belt
  ctx.fillStyle = '#f97316';
  ctx.fillRect(hipX - 21, hipY - 5, 42, 10);
  ctx.strokeRect(hipX - 21, hipY - 5, 42, 10);

  // Head, Beard & Blacksmith Bandana
  ctx.fillStyle = skinCol;
  ctx.beginPath();
  ctx.arc(headX, headY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark Beard & Hair
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(headX + 2, headY + 4, 15, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(headX - 15, headY - 9, 32, 7);

  // Massive Arms & Glowing Forge Gauntlets
  let leadFistX = shoulderX + 34;
  let leadFistY = shoulderY + 18 + breathe;
  let rearFistX = shoulderX - 14;
  let rearFistY = shoulderY + 22 - breathe;

  if (!isKick && strikeAmt !== 0) {
    if (strikeAmt < 0) {
      leadFistX = shoulderX + 12;
      leadFistY = shoulderY + 22;
    } else {
      const isUp = f.currentMove.id.startsWith('DP') || f.currentMove.id === 'CR_HP';
      const reachX = isUp ? shoulderX + 42 : shoulderX + 96;
      const reachY = isUp ? shoulderY - 52 : shoulderY + 10;
      leadFistX = shoulderX + 34 + (reachX - (shoulderX + 34)) * strikeAmt;
      leadFistY = shoulderY + 18 + (reachY - (shoulderY + 18)) * strikeAmt;
    }
  }

  this.drawJointLimb(shoulderX - 18, shoulderY + 6, rearFistX - 10, rearFistY + 14, rearFistX, rearFistY, 14, skinCol, '#090d16');
  this.drawGlove(rearFistX, rearFistY, '#f97316');

  const elbowX = (shoulderX + 18 + leadFistX) * 0.5 - 4;
  const elbowY = Math.max(shoulderY + 20, (shoulderY + leadFistY) * 0.5 + 12);
  this.drawJointLimb(shoulderX + 18, shoulderY + 6, elbowX, elbowY, leadFistX, leadFistY, 15, skinCol, '#090d16');
  this.drawGlove(leadFistX, leadFistY, '#f97316');

  if (isActive && f.currentMove) {
    ctx.save();
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.9)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(leadFistX - 14, leadFistY, 28, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  if (f.state === 'BLOCKSTUN') {
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(shoulderX + 16, shoulderY + 18, 54, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
  }

  ctx.restore();
};

// 7. Render the Sunset Cliffside Meditation Cutscene
const _origRenderCutscene = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen !== 'CUTSCENE') {
    _origRenderCutscene.call(this, engine);
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const floorY = h - 135;

  // Typewriter text progression
  const current = KOWAL_CUTSCENE[cutsceneState.step];
  if (f % 2 === 0 && cutsceneState.charIndex < current.text.length) {
    cutsceneState.charIndex++;
  }

  ctx.save();
  drawSunsetMountainStage(ctx, f, w / 2, floorY, w, h);

  // Drop-off abyss on the left side of the cliff
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(w * 0.28, floorY);
  ctx.lineTo(w * 0.22, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // MISTRZ sitting cross-legged in meditation near the cliff edge (turns head on step 3!)
  const mX = w * 0.34;
  const breathe = Math.sin(f * 0.08) * 2;
  ctx.save();
  ctx.translate(mX, floorY);
  // Crossed legs
  this.drawJointLimb(-24, -10, 0, -14, 24, -10, 14, '#e2e8f0', '#090d16');
  // Torso
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, -64 + breathe);
  ctx.lineTo(16, -64 + breathe);
  ctx.lineTo(14, -14);
  ctx.lineTo(-14, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Head & flowing crimson headband in mountain breeze
  ctx.fillStyle = '#f5d0a9';
  ctx.beginPath();
  ctx.arc(0, -82 + breathe, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-14, -88 + breathe, 28, 5);
  const wind = Math.sin(f * 0.18) * 7;
  this.drawJointLimb(-14, -86 + breathe, -28, -82 + wind * 0.5, -44, -78 + wind, 5, '#ef4444', '#090d16');
  ctx.restore();

  // KOWAL standing behind Mistrz on the right
  const kowalDummy = Object.assign({}, engine.state.fighters, {
    name: 'KOWAL', x: toFixed(160), y: 0, facing: -1, state: 'IDLE', superMeter: 0, accent: '#f97316',
  });
  this.drawFighter(kowalDummy, f, w / 2, floorY);

  // Cinematic Letterbox Bars & Dialogue Box
  ctx.fillStyle = 'rgba(5, 8, 22, 0.92)';
  ctx.fillRect(40, h - 122, w - 80, 102);
  ctx.strokeStyle = current.speaker === 'KOWAL' ? '#f97316' : '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, h - 122, w - 80, 102);

  // Speaker Nameplate
  ctx.fillStyle = current.speaker === 'KOWAL' ? '#f97316' : '#facc15';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(current.speaker, 64, h - 94);

  // Typewriter Dialogue Text
  ctx.fillStyle = '#f8fafc';
  ctx.font = '16px system-ui, sans-serif';
  const shownText = current.text.slice(0, cutsceneState.charIndex);
  ctx.fillText(shownText, 64, h - 64);

  // Prompt at bottom right
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('[SPACE / ENTER] CONTINUE   •   [ESC] SKIP', w - 60, h - 32);

  ctx.restore();
};
// 8. Fix Player 1 ("MISTRZ") & Player 2 ("ISKA" / "KOWAL") Array Indexes + Distinct Kowal Visuals
const _origResetFixNames = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetFixNames.call(this);
  const p1 = this.state.fighters.at(0);
  const p2 = this.state.fighters.at(1);
  p1.name = 'MISTRZ';

  if (activeEnemyId === 'KOWAL') {
    p2.name = 'KOWAL';
    p2.color = '#334155';
    p2.accent = '#f97316';
    p2.hp = 1250;
    p2.maxHp = 1250;
    p2.moves = buildKowalMoves();
    p2.stats = {
      walkFwd: toFixed(2.7),
      walkBack: toFixed(2.2),
      jumpY: toFixed(-14.2),
      jumpX: toFixed(3.8),
      grav: toFixed(0.95),
    };
    Object.assign(ENEMY_LINES, KOWAL_LINES);
  } else {
    p2.name = 'ISKA';
    Object.assign(ENEMY_LINES, ISKA_LINES);
  }
};
engine.reset();

// Override Kowal's visual renderer so he towers over Mistrz with a bald head, thick mustache, iron pauldron & molten gauntlets
const _prevDrawFighterKowal = Renderer.prototype.drawFighter;
Renderer.prototype.drawFighter = function (f, frame, camX, floorY) {
  if (f.name !== 'KOWAL') {
    _prevDrawFighterKowal.call(this, f, frame, camX, floorY);
    return;
  }

  const { ctx } = this;
  const x = camX + toPixels(f.x);
  const y = floorY + toPixels(f.y);
  const dir = f.facing;
  const breathe = Math.sin(frame * 0.08) * 2;
  const walkPhase = (f.state === 'WALK_FORWARD' || f.state === 'WALK_BACK') ? frame * 0.18 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Wide heavyweight shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
  ctx.beginPath();
  ctx.ellipse(0, -toPixels(f.y), 54, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.superMeter >= 1000) {
    const aura = ctx.createRadialGradient(0, -85, 14, 0, -85, 105);
    aura.addColorStop(0, 'rgba(249, 115, 22, 0.45)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -85, 105 + Math.sin(frame * 0.25) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Towering heavyweight scale (18% wider, 15% taller than Mistrz)
  ctx.scale(dir * 1.18, 1.15);

  if (f.state === 'KNOCKDOWN') {
    this.drawJointLimb(-55, -16, 0, -20, 55, -14, 22, '#292524', '#090d16');
    ctx.fillStyle = '#d69e72';
    ctx.beginPath();
    ctx.arc(-58, -18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  let strikeAmt = 0;
  let torsoLean = 10;
  let isKick = false;
  let isActive = false;

  if (f.state === 'ATTACK' && f.currentMove) {
    const m = f.currentMove;
    const sf = f.stateFrame;
    isKick = m.id.includes('K') && !m.id.startsWith('QCB');
    isActive = sf >= m.startup && sf < m.startup + m.active;

    if (sf < m.startup) {
      const t = sf / Math.max(1, m.startup);
      strikeAmt = -0.4 * Math.sin(t * Math.PI * 0.5);
      torsoLean = -14 * t;
    } else if (sf < m.startup + m.active) {
      strikeAmt = 1.0;
      torsoLean = 24;
    } else {
      const recT = (sf - (m.startup + m.active)) / Math.max(1, m.recovery);
      strikeAmt = Math.max(0, 1.0 - recT * 1.1);
      torsoLean = 24 * (1 - recT) + 10 * recT;
    }
  } else if (f.state === 'HITSTUN') {
    torsoLean = -20;
  }

  const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_'));
  const hipX = crouch ? -4 : 0;
  const hipY = crouch ? -50 : -74 + breathe * 0.3;
  const shoulderX = hipX + torsoLean;
  const shoulderY = (crouch ? -94 : -130) + breathe;
  const headX = shoulderX + 6;
  const headY = shoulderY - 20;

  const skinCol = '#d69e72';
  const pantsCol = '#1c1917';

  // Heavy Blacksmith Trousers + Steel-Toed Forge Boots
  const stride = walkPhase ? Math.sin(walkPhase) * 14 : 0;
  this.drawJointLimb(hipX - 6, hipY, hipX - 14 - stride * 0.5, hipY * 0.5, -26 - stride, -6, 19, pantsCol, '#090d16');
  ctx.fillStyle = '#44403c';
  ctx.fillRect(-34 - stride, -14, 18, 14);

  let frontAnkleX = crouch ? 34 : 26 + stride;
  let frontAnkleY = -6;
  if (isKick && strikeAmt > 0) {
    frontAnkleX = 26 + 68 * strikeAmt;
    frontAnkleY = -6 - 65 * strikeAmt;
  }
  this.drawJointLimb(hipX + 8, hipY, (hipX + frontAnkleX) * 0.5 + 10, hipY * 0.5, frontAnkleX, frontAnkleY, 20, pantsCol, '#090d16');
  ctx.fillStyle = '#44403c';
  ctx.fillRect(frontAnkleX - 6, frontAnkleY - 8, 18, 14);

  // Barrel-Chested Torso + Crossed Leather Straps + Blacksmith Apron
  ctx.fillStyle = f.state === 'HITSTUN' ? '#fca5a5' : skinCol;
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 28, shoulderY);
  ctx.lineTo(shoulderX + 30, shoulderY);
  ctx.lineTo(hipX + 22, hipY + 4);
  ctx.lineTo(hipX - 22, hipY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy Dark Leather Forge Apron
  ctx.fillStyle = '#3f1d0b';
  ctx.beginPath();
  ctx.moveTo(shoulderX - 12, shoulderY + 2);
  ctx.lineTo(shoulderX + 18, shoulderY + 2);
  ctx.lineTo(hipX + 20, hipY + 22);
  ctx.lineTo(hipX - 20, hipY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forged Steel Shoulder Pauldron (distinctive silhouette!)
  ctx.fillStyle = '#57534e';
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(shoulderX + 18, shoulderY + 4, 18, Math.PI, Math.PI * 2.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Molten-Core Belt Buckle
  ctx.fillStyle = '#292524';
  ctx.fillRect(hipX - 22, hipY - 5, 44, 11);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(hipX + 6, hipY, 7, 0, Math.PI * 2);
  ctx.fill();

  // Bald Strongman Head + Thick Handlebar Mustache (No Headband!)
  ctx.fillStyle = skinCol;
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(headX, headY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Heavy Brow & Thick Handlebar Mustache
  ctx.fillStyle = '#292524';
  ctx.fillRect(headX + 2, headY - 6, 12, 4);
  ctx.beginPath();
  ctx.moveTo(headX + 2, headY + 4);
  ctx.quadraticCurveTo(headX + 14, headY + 2, headX + 18, headY + 12);
  ctx.lineTo(headX + 12, headY + 13);
  ctx.quadraticCurveTo(headX + 8, headY + 7, headX + 2, headY + 8);
  ctx.closePath();
  ctx.fill();

  // Massive Arms + Glowing Molten-Iron Gauntlets
  let leadFistX = shoulderX + 34;
  let leadFistY = shoulderY + 18 + breathe;
  let rearFistX = shoulderX - 14;
  let rearFistY = shoulderY + 22 - breathe;

  if (!isKick && strikeAmt !== 0) {
    if (strikeAmt < 0) {
      leadFistX = shoulderX + 12;
      leadFistY = shoulderY + 22;
    } else {
      const isUp = f.currentMove.id.startsWith('DP') || f.currentMove.id === 'CR_HP';
      const reachX = isUp ? shoulderX + 42 : shoulderX + 94;
      const reachY = isUp ? shoulderY - 52 : shoulderY + 10;
      leadFistX = shoulderX + 34 + (reachX - (shoulderX + 34)) * strikeAmt;
      leadFistY = shoulderY + 18 + (reachY - (shoulderY + 18)) * strikeAmt;
    }
  }

  this.drawJointLimb(shoulderX - 18, shoulderY + 6, rearFistX - 10, rearFistY + 14, rearFistX, rearFistY, 15, skinCol, '#090d16');
  this.drawGlove(rearFistX, rearFistY, '#ea580c');

  const elbowX = (shoulderX + 18 + leadFistX) * 0.5 - 4;
  const elbowY = Math.max(shoulderY + 20, (shoulderY + leadFistY) * 0.5 + 12);
  this.drawJointLimb(shoulderX + 18, shoulderY + 6, elbowX, elbowY, leadFistX, leadFistY, 16, skinCol, '#090d16');
  this.drawGlove(leadFistX, leadFistY, '#ea580c');

  if (isActive && f.currentMove) {
    ctx.save();
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.92)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(leadFistX - 14, leadFistY, 30, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  if (f.state === 'BLOCKSTUN') {
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(shoulderX + 16, shoulderY + 18, 56, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
  }

  ctx.restore();
};
// 9. Kowal Boss AI & Heavyweight Hyper-Armor
let kowalArmorUsedThisMove = false;

// Give Kowal 1-hit Hyper-Armor during his heavy blacksmith wind-up frames!
const _origApplyHitKowal = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  if (
    def.name === 'KOWAL' &&
    def.state === 'ATTACK' &&
    def.currentMove &&
    (def.currentMove.id === 'QCF_HP' || def.currentMove.id === 'QCB_HK') &&
    def.stateFrame < def.currentMove.startup &&
    !kowalArmorUsedThisMove
  ) {
    kowalArmorUsedThisMove = true;
    def.hp = Math.max(1, def.hp - Math.round(hb.damage * 0.45));
    atk.hitstopRemaining = 6;
    def.hitstopRemaining = 4;
    this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: true });
    return; // Kowal powers right through your light poke!
  }
  _origApplyHitKowal.call(this, atk, def, hb, sx, sy);
};

// Override AI specifically when fighting KOWAL
const _origGetAIInputKowal = getAIInput;
getAIInput = function () {
  if (activeEnemyId !== 'KOWAL') {
    return _origGetAIInputKowal();
  }

  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  if (p2.state !== 'ATTACK') kowalArmorUsedThisMove = false;

  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  // 1. Guaranteed Boss Combo Cancels on Hit!
  if (p2.state === 'ATTACK' && p2.hasHit) {
    if (p2.superMeter >= 1000) return BTN.SUPER; // Instant 340 DMG Super cancel!
    if (dist < 145000) return BTN.UP | BTN.SPECIAL; // Cancel into Młot Rising Anvil
    return BTN.SPECIAL; // Cancel into Żelazo Shoulder Charge
  }

  if (aiRecoveryCooldown > 0) {
    aiRecoveryCooldown--;
    return 0;
  }

  // 2. Iron Wall Defense (Blocks ~85% of attacks & reads Lows vs Overheads)
  if (p1.state === 'ATTACK' && p1.currentMove) {
    if (aiLastSeenMoveFrame !== p1.stateFrame && p1.stateFrame === 1) {
      aiLastSeenMoveFrame = p1.stateFrame;
      aiBlockDecision = Math.random() < 0.85;
      const isLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
      aiGuessLow = Math.random() < 0.85 ? isLow : !isLow;
    }
    // Punish slow whiffed/blocked heavy moves immediately!
    if (p1.stateFrame > p1.currentMove.startup + p1.currentMove.active + 4 && dist < 175000) {
      aiRecoveryCooldown = 12;
      return p2.superMeter >= 1000 ? BTN.SUPER : BTN.SPECIAL;
    }
    if (aiBlockDecision && p1.stateFrame >= 3 && dist < 195000) {
      return back | (aiGuessLow ? BTN.DOWN : 0);
    }
    return 0;
  } else {
    aiLastSeenMoveFrame = -1;
  }

  // 3. Instant Anti-Air Anvil Uppercut if you jump in
  if (p1.y < -40000 && dist < 160000 && p2.state === 'IDLE') {
    aiRecoveryCooldown = 18;
    return BTN.UP | BTN.SPECIAL;
  }

  // 4. Relentless Juggernaut Offense
  const cycle = engine.state.frame % 44;

  // Long range: throw Ember Waves or bull-rush with Shoulder Charge
  if (dist > 220000) {
    if (cycle === 12) {
      aiRecoveryCooldown = 18;
      return Math.random() < 0.55 ? BTN.SPECIAL : BTN.LP; // Shoulder Charge or Ember Wave
    }
    return fwd;
  }

  // Close-mid range: brutal Overhead Earthbreaker vs Low Sweep vs Heavy Cross mixups
  if (dist < 165000 && cycle === 10) {
    aiRecoveryCooldown = 14;
    if (p2.superMeter >= 1000 && dist < 210000) return BTN.SUPER;
    const roll = Math.random();
    if (roll < 0.35) return BTN.DOWN | BTN.SPECIAL; // Kowadło Earthbreaker (Overhead slam!)
    if (roll < 0.65) return BTN.DOWN | BTN.HK;      // Heavy Low Sweep
    if (roll < 0.85) return BTN.HP;                  // Crushing Straight Cross
    return BTN.SPECIAL;                              // Armored Shoulder Charge
  }

  return fwd; // Always press forward like a wall of iron
};

