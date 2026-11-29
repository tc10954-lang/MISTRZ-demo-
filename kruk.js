// Challenger IV: KRUK (The Black Raven) — Ulica Diabła Intro, Moveset & Cinematic Kill Outro
let krukSmokeTimer = 0;
let krukSmokeX = 0;

// 1. Add / Unlock KRUK in Campaign Roster
const krukSlot = MENU_CHALLENGERS.find((c) => c.id === 'KRUK');
if (krukSlot) {
  krukSlot.unlocked = true;
  krukSlot.title = 'The Black Raven of Ulica Diabła';
  krukSlot.style = 'Smoke Bombs, Feint Counters & Dirty Sweeps';
  krukSlot.bio = 'Cynical street-brawler who ambushes Mistrz on the cursed Street of the Devil.';
}

// 2. Kruk's Dirty-Trick Moveset (Counter-parry, Smoke Vial, Low Slide & Raven Super)
function buildKrukMoves() {
  const base = buildSharedNormals();
  base.ST_LP.startup = 3; base.ST_LP.recovery = 6;
  base.CR_LK.startup = 4; base.CR_LK.hitboxes.damage = 45;
  base.ST_HP.startup = 8; base.ST_HP.hitboxes.damage = 85;

  return Object.assign(base, {
    QCF_LP: {
      id: 'QCF_LP', name: 'Cinder Smoke Vial', totalFrames: 34, startup: 11, active: 2, recovery: 21,
      hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(42), offsetY: toFixed(-90), width: toFixed(38), height: toFixed(38),
        damage: 55, chip: 12, hitstun: 16, blockstun: 14, hitstop: 9,
        pushbackX: toFixed(4.0), launchY: 0, heightType: 'MID', superGain: 55,
        projectile: { speedX: toFixed(8.5), damage: 55, hitstun: 16, blockstun: 14, w: toFixed(40), h: toFixed(40), offsetY: toFixed(-90) },
      }),
    },
    QCF_HP: {
      id: 'QCF_HP', name: 'Raven Fang Lunge', totalFrames: 36, startup: 9, active: 7, recovery: 20,
      velocityX: toFixed(12.5), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(24), offsetY: toFixed(-125), width: toFixed(84), height: toFixed(68),
        damage: 105, chip: 20, hitstun: 22, blockstun: 15, hitstop: 13,
        pushbackX: toFixed(7.5), launchY: toFixed(-7.5), heightType: 'MID', superGain: 85,
      }),
    },
    DP_LP: {
      id: 'DP_LP', name: 'Shadow Feint Counter', totalFrames: 36, startup: 4, active: 14, recovery: 18,
      invincible: Array.of(4, 18), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(18), offsetY: toFixed(-145), width: toFixed(75), height: toFixed(95),
        damage: 115, chip: 18, hitstun: 26, blockstun: 15, hitstop: 15,
        pushbackX: toFixed(8.0), launchY: toFixed(-10.5), heightType: 'MID', superGain: 90,
      }),
    },
    DP_HP: {
      id: 'DP_HP', name: 'Black Feather Reversal', totalFrames: 40, startup: 3, active: 16, recovery: 21,
      invincible: Array.of(3, 19), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(18), offsetY: toFixed(-150), width: toFixed(82), height: toFixed(105),
        damage: 140, chip: 22, hitstun: 30, blockstun: 16, hitstop: 16,
        pushbackX: toFixed(9.5), launchY: toFixed(-12.5), heightType: 'MID', superGain: 105,
      }),
    },
    QCB_LK: {
      id: 'QCB_LK', name: 'Alley Heel-Slide (Low)', totalFrames: 34, startup: 8, active: 9, recovery: 17,
      velocityX: toFixed(11.0), hurtboxes: CROUCH_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(22), offsetY: toFixed(-42), width: toFixed(92), height: toFixed(42),
        damage: 85, chip: 15, hitstun: 20, blockstun: 14, hitstop: 12,
        pushbackX: toFixed(5.5), launchY: toFixed(-7.5), heightType: 'LOW', superGain: 75,
      }),
    },
    QCB_HK: {
      id: 'QCB_HK', name: 'Gutter Blade Sweep (Low)', totalFrames: 38, startup: 10, active: 10, recovery: 18,
      velocityX: toFixed(13.5), hurtboxes: CROUCH_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(24), offsetY: toFixed(-45), width: toFixed(104), height: toFixed(45),
        damage: 110, chip: 20, hitstun: 24, blockstun: 16, hitstop: 14,
        pushbackX: toFixed(7.0), launchY: toFixed(-9.5), heightType: 'LOW', superGain: 90,
      }),
    },
    SUPER_ART: {
      id: 'SUPER_ART', name: 'SUPER: Klątwa Ulicy Diabła', totalFrames: 56, startup: 8, active: 16, recovery: 32,
      superCost: 1000, invincible: Array.of(1, 16), hurtboxes: STAND_HURT,
      hitboxes: Array.of({
        offsetX: toFixed(20), offsetY: toFixed(-150), width: toFixed(260), height: toFixed(140),
        damage: 315, chip: 60, hitstun: 40, blockstun: 24, hitstop: 20,
        pushbackX: toFixed(12.0), launchY: toFixed(-14.0), heightType: 'MID', superGain: 0,
      }),
    },
  });
}

// 3. Kruk's Mid-Fight Dialogue Lines
const KRUK_LINES = {
  intro: Array.of(
    'One walks away tonight. The other drowns in his own blood.',
    'Place your bets, gentlemen! Only one will be left standing tonight!'
  ),
  p1_75: Array.of('Put your kurwa shopping bags away!'),
  p2_75: Array.of('I can make a comeback...'),
  p1_50: Array.of('Oh, the great Mistrz is wounded!'),
  p2_50: Array.of('Your title means nothing, fałszywiec.'),
  p1_25: Array.of('One stab away and I am the Mistrz... ONE STAB...'),
  p2_25: Array.of('You ass. To nic nie znaczy!'),
  combo: Array.of('Too fast for you, old man!'),
  blockedHeavy: Array.of('Just blind hits!'),
  superMax: Array.of('Look away, everyone!'),
  turtling: Array.of('Ty nudny chuju.'),
  win: Array.of('THE GREAT MISTRZ HAS FALLEN! Oh, a shocker! You were long expired, skurwysyn.'),
  loseDominant: Array.of('...'),
  loseNormal: Array.of('...'),
};

// 4. Pre-Fight Rainy Ulica Diabła Intro Cutscene Script
const KRUK_INTRO_CUTSCENE = Array.of(
  {
    speaker: 'KRUK',
    text: 'Well, well, well. Look what we have here. The "honourable" Mistrz hanging around on these streets. Shouldn\'t you be in Bieszczady, wallowing in your sorrows?',
  },
  {
    speaker: 'MISTRZ',
    text: 'Such an underestimation of me, I\'m impressed. I am just here for a quick business trip, and shopping. Bieszczady is running out of resources.',
  },
  {
    speaker: 'KRUK',
    text: 'Whatever you say, old man. Anyway, do you know where you\'re standing on? This very street is Ulica Diabła, the Street of the Devil. It was said if a battle were to commence here, only one person would return. Shall we put that to the test?',
  },
  {
    speaker: 'MISTRZ',
    text: 'I admire your confidence, but I have had an eventful week already. As you can see, my clothes are quite tattered. Now, if you excuse me, I will—',
  },
  {
    speaker: 'KRUK',
    text: 'Nice try. Nie bądź tchórzem.',
  }
);
// 5. Cutscene & Outro State Machine
const krukScene = {
  mode: 'NONE', // 'INTRO' | 'OUTRO'
  step: 0,
  charIndex: 0,
  timer: 0,
  outroTriggered: false,
};

function startKrukIntro() {
  activeEnemyId = 'KRUK';
  krukScene.mode = 'INTRO';
  krukScene.step = 0;
  krukScene.charIndex = 0;
  krukScene.timer = 0;
  krukScene.outroTriggered = false;
  menuState.screen = 'KRUK_SCENE';
}

function triggerKrukKillOutro() {
  krukScene.mode = 'OUTRO';
  krukScene.step = 0; // 0: Kruk in blood puddle ("Go on, finish me.") | 1: Pitch Black + Punches & Groan | 2: Mistrz Close-Up & Bloodied Hands | 3: Walking Away
  krukScene.charIndex = 0;
  krukScene.timer = 0;
  krukScene.outroTriggered = true;
  menuState.screen = 'KRUK_SCENE';
}

// Visceral Web Audio SFX for Scene 1 (Darkness Punches + Final Groan)
function playOutroDarknessAudio() {
  if (typeof sfx === 'undefined' || !sfx.ctx || sfx.muted) return;
  sfx.unlock();
  // Heavy flesh impacts in the dark
  sfx.sfxHit(true);
  setTimeout(() => sfx.sfxHit(true), 320);
  setTimeout(() => sfx.sfxHit(true), 640);
  // Low pained groan fading out
  setTimeout(() => {
    sfx.playTone(135, 68, 0.95, 'sawtooth', 0.22, 0);
    sfx.playTone(95, 52, 1.05, 'triangle', 0.20, 0.05);
  }, 820);
}

// Intercept Campaign Selection & Cutscene Controls
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'KRUK_SCENE') {
    if (krukScene.mode === 'INTRO') {
      if (e.code === 'Escape') {
        e.stopImmediatePropagation();
        krukScene.mode = 'NONE';
        engine.reset();
        menuState.screen = 'PLAYING';
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
        e.stopImmediatePropagation();
        const line = KRUK_INTRO_CUTSCENE[krukScene.step];
        if (krukScene.charIndex < line.text.length) {
          krukScene.charIndex = line.text.length;
        } else if (krukScene.step < KRUK_INTRO_CUTSCENE.length - 1) {
          krukScene.step++;
          krukScene.charIndex = 0;
        } else {
          krukScene.mode = 'NONE';
          engine.reset();
          menuState.screen = 'PLAYING';
        }
      }
    } else if (krukScene.mode === 'OUTRO') {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
        e.stopImmediatePropagation();
        if (krukScene.step === 0) {
          const lineText = '"Go on, finish me."';
          if (krukScene.charIndex < lineText.length) {
            krukScene.charIndex = lineText.length;
          } else {
            krukScene.step = 1;
            krukScene.timer = 0;
            playOutroDarknessAudio();
          }
        } else if (krukScene.step === 2 && krukScene.timer > 90) {
          krukScene.step = 3;
          krukScene.timer = 0;
        } else if (krukScene.step === 3 && krukScene.timer > 90) {
          krukScene.mode = 'NONE';
          menuState.screen = 'TITLE';
        }
      }
    }
    return;
  }

  if (menuState.screen === 'CAMPAIGN' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    const chosen = MENU_CHALLENGERS[menuState.enemyIndex];
    if (chosen && chosen.id === 'KRUK') {
      e.stopImmediatePropagation();
      startKrukIntro();
    }
  }
}, true);

// Configure Kruk on Reset & Trigger Kill Outro when P1 Defeats Kruk
const _origResetKruk = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetKruk.call(this);
  krukSmokeTimer = 0;
  krukScene.outroTriggered = false;
  const p1 = this.state.fighters.at(0);
  const p2 = this.state.fighters.at(1);
  p1.name = 'MISTRZ';

  if (activeEnemyId === 'KRUK') {
    p2.name = 'KRUK';
    p2.color = '#0f172a';
    p2.accent = '#10b981';
    p2.hp = 1050;
    p2.maxHp = 1050;
    p2.moves = buildKrukMoves();
    p2.stats = {
      walkFwd: toFixed(4.4),
      walkBack: toFixed(3.8),
      jumpY: toFixed(-16.5),
      jumpX: toFixed(5.4),
      grav: toFixed(0.95),
    };
    Object.assign(ENEMY_LINES, KRUK_LINES);
  }
};

const _origTickKruk = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  _origTickKruk.call(this, p1Btns, p2Btns);

  if (krukSmokeTimer > 0) krukSmokeTimer--;

  // Spawn smoke cloud when Kruk's Cinder Vial travels mid-screen
  for (const proj of this.state.projectiles) {
    if (proj.owner === 1 && activeEnemyId === 'KRUK' && krukSmokeTimer === 0) {
      krukSmokeTimer = 95;
      krukSmokeX = proj.x;
    }
  }

  // Trigger the dramatic Ulica Diabła Kill Outro ONLY when Mistrz defeats Kruk!
  if (
    menuState.screen === 'PLAYING' &&
    activeEnemyId === 'KRUK' &&
    this.state.roundOver &&
    !krukScene.outroTriggered
  ) {
    const p1 = this.state.fighters.at(0);
    const p2 = this.state.fighters.at(1);
    if (p2.hp <= 0 && p1.hp > 0) {
      // Brief 1.1s dramatic pause on the KO blow before cutting to the blood puddle scene
      setTimeout(() => {
        if (menuState.screen === 'PLAYING' && activeEnemyId === 'KRUK') {
          triggerKrukKillOutro();
        }
      }, 1100);
      krukScene.outroTriggered = true;
    }
  }
};

// Kruk's Dirty-Trick AI (Uses smoke bombs, low heel-slides & feather counter-parries)
const _origGetAIKruk = getAIInput;
getAIInput = function () {
  if (activeEnemyId !== 'KRUK') {
    return _origGetAIKruk();
  }

  const p1 = engine.state.fighters.at(0);
  const p2 = engine.state.fighters.at(1);
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  if (p2.state === 'ATTACK' && p2.hasHit) {
    if (p2.superMeter >= 1000) return BTN.SUPER;
    if (dist < 145000) return BTN.DOWN | BTN.SPECIAL; // Cancel into Gutter Blade Sweep
    return BTN.SPECIAL;
  }

  if (aiRecoveryCooldown > 0) {
    aiRecoveryCooldown--;
    return 0;
  }

  // Deceptive Counter-Parry when P1 winds up a Heavy move!
  if (p1.state === 'ATTACK' && p1.currentMove) {
    if (aiLastSeenMoveFrame !== p1.stateFrame && p1.stateFrame === 1) {
      aiLastSeenMoveFrame = p1.stateFrame;
      if (p1.currentMove.id.includes('H') && dist < 170000 && Math.random() < 0.48) {
        aiRecoveryCooldown = 16;
        return BTN.UP | BTN.SPECIAL; // Black Feather Reversal!
      }
      aiBlockDecision = Math.random() < 0.78;
      const isLow = p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK';
      aiGuessLow = Math.random() < 0.8 ? isLow : !isLow;
    }
    if (aiBlockDecision && p1.stateFrame >= 3 && dist < 190000) {
      return back | (aiGuessLow ? BTN.DOWN : 0);
    }
    return 0;
  } else {
    aiLastSeenMoveFrame = -1;
  }

  const cycle = engine.state.frame % 48;
  if (dist > 210000) {
    if (cycle === 14) {
      aiRecoveryCooldown = 18;
      return Math.random() < 0.55 ? BTN.LP : BTN.SPECIAL; // Cinder Smoke Vial or Raven Lunge
    }
    return fwd;
  }

  if (dist < 160000 && cycle === 12) {
    aiRecoveryCooldown = 15;
    if (p2.superMeter >= 1000) return BTN.SUPER;
    const roll = Math.random();
    if (roll < 0.4) return BTN.DOWN | BTN.SPECIAL; // Dirty low heel-slide
    if (roll < 0.72) return fwd | BTN.HP;           // Overhead ambush
    return BTN.LK;
  }

  return cycle < 22 ? fwd : back;
};

// Add Moody Noir "Ulica Diabła" Soundtrack to audio.js automatically
if (typeof MUSIC_TRACKS !== 'undefined') {
  MUSIC_TRACKS.KRUK = {
    stepSec: 0.19,
    bass: Array.of(130.8, 0, 155.6, 130.8, 116.5, 0, 98.0, 116.5), // C minor noir street bass
    lead: Array.of(523.3, 466.2, 392.0, 0, 466.2, 392.0, 311.1, 293.7),
    wave: 'triangle',
    vol: 0.055,
  };
  const _origTickAudioKruk = GameEngine.prototype.tick;
  GameEngine.prototype.tick = function (p1Btns, p2Btns) {
    if (activeEnemyId === 'KRUK' && menuState.screen === 'PLAYING' && typeof sfx !== 'undefined') {
      sfx.currentTrack = 'KRUK';
    }
    _origTickAudioKruk.call(this, p1Btns, p2Btns);
  };
}
// 6. Rainy Cobblestone "Ulica Diabła" Stage & Kruk Visuals
function drawUlicaDiablaStage(ctx, frame, camX, floorY, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, '#030712');
  sky.addColorStop(0.55, '#0f172a');
  sky.addColorStop(1, '#1e293b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);

  const parallax = (camX - w / 2) * 0.25;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(40 + parallax, 65, 220, floorY - 65);
  ctx.fillRect(w - 280 + parallax, 50, 240, floorY - 50);

  ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
  for (let row = 0; row < 3; row++) {
    ctx.fillRect(75 + parallax, 100 + row * 78, 36, 48);
    ctx.fillRect(155 + parallax, 100 + row * 78, 36, 48);
    ctx.fillRect(w - 240 + parallax, 90 + row * 78, 36, 48);
    ctx.fillRect(w - 150 + parallax, 90 + row * 78, 36, 48);
  }

  const flicker = 0.85 + Math.sin(frame * 0.37) * 0.08 + (frame % 47 === 0 ? -0.25 : 0);
  for (const lx of Array.of(w * 0.22 + parallax * 1.4, w * 0.78 + parallax * 1.4)) {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lx, floorY);
    ctx.lineTo(lx, floorY - 235);
    ctx.stroke();

    const halo = ctx.createRadialGradient(lx, floorY - 240, 4, lx, floorY - 240, 120);
    halo.addColorStop(0, `rgba(253, 224, 71, ${0.55 * flicker})`);
    halo.addColorStop(0.45, `rgba(217, 119, 6, ${0.18 * flicker})`);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lx, floorY - 240, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(lx, floorY - 240, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const roadGrad = ctx.createLinearGradient(0, floorY, 0, h);
  roadGrad.addColorStop(0, '#1e293b');
  roadGrad.addColorStop(0.35, '#0f172a');
  roadGrad.addColorStop(1, '#020617');
  ctx.fillStyle = roadGrad;
  ctx.fillRect(0, floorY, w, h - floorY);

  ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
  ctx.beginPath();
  ctx.ellipse(w * 0.25, floorY + 26, 95, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.72, floorY + 34, 110, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i < 65; i++) {
    const rx = ((i * 73 + frame * 5) % (w + 100)) - 50;
    const ry = (i * 41 + frame * 16) % floorY;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 18);
  }
  ctx.stroke();
}

const _origDrawStageKruk = Renderer.prototype.drawStage;
Renderer.prototype.drawStage = function (frame, camX, floorY, w, h, stageHalfW) {
  if (activeEnemyId === 'KRUK' && menuState.screen === 'PLAYING') {
    drawUlicaDiablaStage(this.ctx, frame, camX, floorY, w, h);
    return;
  }
  _origDrawStageKruk.call(this, frame, camX, floorY, w, h, stageHalfW);
};

const _origDrawFighterKruk = Renderer.prototype.drawFighter;
Renderer.prototype.drawFighter = function (f, frame, camX, floorY) {
  if (f.name !== 'KRUK') {
    _origDrawFighterKruk.call(this, f, frame, camX, floorY);
    return;
  }

  const { ctx } = this;
  const x = camX + toPixels(f.x);
  const y = floorY + toPixels(f.y);
  const dir = f.facing;
  const breathe = Math.sin(frame * 0.1) * 2;
  const walkPhase = (f.state === 'WALK_FORWARD' || f.state === 'WALK_BACK') ? frame * 0.24 : 0;

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, -toPixels(f.y), 40, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.superMeter >= 1000) {
    const aura = ctx.createRadialGradient(0, -80, 10, 0, -80, 92);
    aura.addColorStop(0, 'rgba(16, 185, 129, 0.42)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -80, 92 + Math.sin(frame * 0.25) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(dir, 1);

  if (f.state === 'KNOCKDOWN') {
    this.drawJointLimb(-52, -14, 0, -18, 52, -12, 16, '#090d16', '#020617');
    ctx.fillStyle = '#e2b48a';
    ctx.beginPath();
    ctx.arc(-55, -16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  let strikeAmt = 0;
  let torsoLean = 10;
  let isKick = false;
  if (f.state === 'ATTACK' && f.currentMove) {
    const m = f.currentMove;
    const sf = f.stateFrame;
    isKick = m.id.includes('K') || m.id.startsWith('QCB');
    if (sf < m.startup) {
      strikeAmt = -0.35 * (sf / Math.max(1, m.startup));
      torsoLean = -12;
    } else if (sf < m.startup + m.active) {
      strikeAmt = 1.0;
      torsoLean = 22;
    } else {
      const recT = (sf - (m.startup + m.active)) / Math.max(1, m.recovery);
      strikeAmt = Math.max(0, 1.0 - recT);
      torsoLean = 22 * (1 - recT) + 10 * recT;
    }
  } else if (f.state === 'HITSTUN') {
    torsoLean = -18;
  }

  const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_')) || (f.currentMove && f.currentMove.id.startsWith('QCB'));
  const hipX = crouch ? -4 : 0;
  const hipY = crouch ? -48 : -74 + breathe * 0.3;
  const shoulderX = hipX + torsoLean;
  const shoulderY = (crouch ? -90 : -130) + breathe;
  const headX = shoulderX + 5;
  const headY = shoulderY - 21;

  const stride = walkPhase ? Math.sin(walkPhase) * 16 : 0;
  this.drawJointLimb(hipX - 4, hipY, hipX - 12 - stride * 0.5, hipY * 0.5, -22 - stride, -6, 13, '#1e293b', '#020617');
  let frontAnkleX = crouch ? 36 : 24 + stride;
  let frontAnkleY = -6;
  if (isKick && strikeAmt > 0) {
    frontAnkleX = 24 + 68 * strikeAmt;
    frontAnkleY = crouch ? -12 : -6 - 58 * strikeAmt;
  }
  this.drawJointLimb(hipX + 6, hipY, (hipX + frontAnkleX) * 0.5 + 8, hipY * 0.5, frontAnkleX, frontAnkleY, 14, '#1e293b', '#020617');

  const flutter = Math.sin(frame * 0.22) * 8;
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 16, shoulderY);
  ctx.lineTo(shoulderX + 18, shoulderY);
  ctx.lineTo(hipX + 16, hipY + 26);
  ctx.lineTo(hipX - 38 - flutter, hipY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2b48a';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(headX, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(headX - 2, headY - 3, 14, Math.PI * 0.85, Math.PI * 2.05);
  ctx.fill();

  ctx.fillStyle = '#059669';
  ctx.beginPath();
  ctx.arc(headX + 2, headY + 3, 13, 0, Math.PI);
  ctx.fill();
  this.drawJointLimb(headX - 10, headY + 4, headX - 26, headY + 8 + flutter * 0.5, headX - 44, headY + 12 + flutter, 5, '#10b981', '#020617');

  let leadFistX = shoulderX + 30;
  let leadFistY = shoulderY + 16 + breathe;
  if (!isKick && strikeAmt > 0) {
    leadFistX = shoulderX + 30 + 62 * strikeAmt;
    leadFistY = shoulderY + 10;
  }
  this.drawJointLimb(shoulderX - 12, shoulderY + 6, shoulderX - 20, shoulderY + 28, shoulderX - 10, shoulderY + 20, 11, '#090d16', '#020617');
  this.drawGlove(shoulderX - 10, shoulderY + 22, '#10b981');
  this.drawJointLimb(shoulderX + 12, shoulderY + 6, (shoulderX + 12 + leadFistX) * 0.5, shoulderY + 22, leadFistX, leadFistY, 11, '#090d16', '#020617');
  this.drawGlove(leadFistX, leadFistY, '#10b981');

  ctx.restore();

  if (krukSmokeTimer > 0) {
    ctx.save();
    const sx = camX + toPixels(krukSmokeX);
    const alpha = Math.min(0.68, krukSmokeTimer / 35);
    const smokeGrad = ctx.createRadialGradient(sx, floorY - 85, 15, sx, floorY - 85, 135);
    smokeGrad.addColorStop(0, `rgba(16, 185, 129, ${alpha})`);
    smokeGrad.addColorStop(0.55, `rgba(15, 23, 42, ${alpha * 0.9})`);
    smokeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = smokeGrad;
    ctx.beginPath();
    ctx.arc(sx, floorY - 85, 135, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};
// 7. Render Both the Rainy Intro Cutscene AND the Dramatic 4-Step Kill Outro Cutscene
const _origRenderKrukScenes = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen !== 'KRUK_SCENE') {
    _origRenderKrukScenes.call(this, engine);
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const floorY = h - 135;

  if (krukScene.mode === 'INTRO') {
    const current = KRUK_INTRO_CUTSCENE[krukScene.step];
    if (f % 2 === 0 && krukScene.charIndex < current.text.length) {
      krukScene.charIndex++;
    }

    ctx.save();
    drawUlicaDiablaStage(ctx, f, w / 2, floorY, w, h);

    // MISTRZ standing on the left in slightly tattered robes + Bieszczady supply sack
    const mDummy = Object.assign({}, engine.state.fighters.at(0), {
      name: 'MISTRZ', x: toFixed(-150), y: 0, facing: 1, state: 'IDLE', superMeter: 0,
    });
    this.drawFighter(mDummy, f, w / 2, floorY);

    const sackX = w / 2 - 195;
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sackX, floorY - 14, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // KRUK standing on the right in the rain
    const kDummy = Object.assign({}, engine.state.fighters.at(1), {
      name: 'KRUK', x: toFixed(155), y: 0, facing: -1, state: 'IDLE', superMeter: 0,
    });
    this.drawFighter(kDummy, f, w / 2, floorY);

    // Cinematic Dialogue Box with Multi-Line Wrap
    ctx.fillStyle = 'rgba(3, 7, 18, 0.94)';
    ctx.fillRect(36, h - 132, w - 72, 114);
    ctx.strokeStyle = current.speaker === 'KRUK' ? '#10b981' : '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, h - 132, w - 72, 114);

    ctx.fillStyle = current.speaker === 'KRUK' ? '#10b981' : '#facc15';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(current.speaker, 58, h - 104);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '15px system-ui, sans-serif';
    const shown = current.text.slice(0, krukScene.charIndex);
    const words = shown.split(' ');
    const lines = Array.of('');
    for (const word of words) {
      const idx = lines.length - 1;
      if ((lines[idx] + ' ' + word).length > 88) lines.push(word);
      else lines[idx] = (lines[idx] + ' ' + word).trim();
    }
    lines.forEach((ln, i) => ctx.fillText(ln, 58, h - 78 + i * 21));

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[SPACE / ENTER] CONTINUE   •   [ESC] SKIP', w - 54, h - 26);
    ctx.restore();
    return;
  }

  // --- OUTRO CUTSCENE (THE CURSE OF ULICA DIABŁA) ---
  krukScene.timer++;

  // SCENE 0: Kruk lying in a spreading blood puddle ("Go on, finish me.")
  if (krukScene.step === 0) {
    const lineText = '"Go on, finish me."';
    if (f % 3 === 0 && krukScene.charIndex < lineText.length) krukScene.charIndex++;

    ctx.save();
    drawUlicaDiablaStage(ctx, f, w / 2, floorY, w, h);

    const poolRadius = Math.min(95, 22 + krukScene.timer * 0.45);
    ctx.fillStyle = 'rgba(153, 27, 27, 0.88)';
    ctx.beginPath();
    ctx.ellipse(w * 0.58, floorY + 8, poolRadius, poolRadius * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    const kDown = Object.assign({}, engine.state.fighters.at(1), {
      name: 'KRUK', x: toFixed(80), y: 0, facing: -1, state: 'KNOCKDOWN', superMeter: 0,
    });
    this.drawFighter(kDown, f, w / 2, floorY + 8);

    const mStand = Object.assign({}, engine.state.fighters.at(0), {
      name: 'MISTRZ', x: toFixed(-65), y: 0, facing: 1, state: 'IDLE', superMeter: 0,
    });
    this.drawFighter(mStand, f, w / 2, floorY);

    ctx.fillStyle = 'rgba(3, 7, 18, 0.94)';
    ctx.fillRect(40, h - 118, w - 80, 96);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, h - 118, w - 80, 96);

    ctx.fillStyle = '#ef4444';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('KRUK (BLEEDING OUT)', 64, h - 90);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 18px system-ui, sans-serif';
    ctx.fillText(lineText.slice(0, krukScene.charIndex), 64, h - 58);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[SPACE / ENTER] CONTINUE', w - 60, h - 30);
    ctx.restore();
    return;
  }

  // SCENE 1: Pitch Black Screen while Punches & Final Groan Echo
  if (krukScene.step === 1) {
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    if ((krukScene.timer >= 1 && krukScene.timer <= 6) || (krukScene.timer >= 20 && krukScene.timer <= 25) || (krukScene.timer >= 39 && krukScene.timer <= 45)) {
      ctx.fillStyle = 'rgba(185, 28, 28, 0.22)';
      ctx.fillRect(0, 0, w, h);
    }

    if (krukScene.timer > 145) {
      krukScene.step = 2;
      krukScene.timer = 0;
    }
    ctx.restore();
    return;
  }

  // SCENE 2: Dramatic Close-Up Portrait of Mistrz — Mortified Eyes & Blood-Stained Hands
  if (krukScene.step === 2) {
    ctx.save();
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, w, h);

    const backGlow = ctx.createRadialGradient(w / 2, h * 0.44, 20, w / 2, h * 0.44, 290);
    backGlow.addColorStop(0, 'rgba(30, 41, 59, 0.9)');
    backGlow.addColorStop(1, 'rgba(3, 7, 18, 0)');
    ctx.fillStyle = backGlow;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.42;
    const tremble = Math.sin(f * 0.85) * 1.6;

    // Close-Up Shoulders & Tattered White Gi
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 175, h);
    ctx.lineTo(cx - 135, cy + 75);
    ctx.lineTo(cx + 135, cy + 75);
    ctx.lineTo(cx + 175, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson Blood Splatters on Gi Collar
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(cx - 42, cy + 115, 14, 0, Math.PI * 2);
    ctx.arc(cx + 55, cy + 130, 10, 0, Math.PI * 2);
    ctx.fill();

    // Close-Up Face
    ctx.fillStyle = '#f5d0a9';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 68, 84, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crimson Headband
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 68, cy - 58, 136, 18);

    // Wide, Mortified Eyes staring downward at his hands
    for (const side of Array.of(-1, 1)) {
      const ex = cx + side * 26;
      const ey = cy - 22;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(ex, ey + 4, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex - side * 14, ey - 16);
      ctx.lineTo(ex + side * 14, ey - 10);
      ctx.stroke();
    }

    // Parted mouth taking a shaky deep breath
    const breathOpen = 6 + Math.sin(f * 0.14) * 3;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 14, breathOpen, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trembling Hands Raised in Foreground Covered in Blood
    for (const side of Array.of(-1, 1)) {
      const hx = cx + side * 72 + tremble;
      const hy = cy + 145 + Math.sin(f * 0.14) * 3;
      ctx.fillStyle = '#f5d0a9';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(hx - 28, hy - 35, 56, 68, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(hx - 26, hy - 34, 52, 34, 10);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx - 10, hy + 8, 9, 0, Math.PI * 2);
      ctx.arc(hx + 12, hy + 14, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rain streaks across close-up
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 45; i++) {
      const rx = (i * 89 + f * 4) % w;
      const ry = (i * 53 + f * 15) % h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 18);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(3, 7, 18, 0.9)';
    ctx.fillRect(60, h - 98, w - 120, 74);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'italic 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Mistrz stares at his trembling, blood-stained hands... and lets out a heavy, haunted sigh.', w / 2, h - 62);

    if (krukScene.timer > 90) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('[SPACE / ENTER] WALK AWAY', w / 2, h - 34);
    }
    ctx.restore();
    return;
  }

  // SCENE 3: Mistrz Walks Away into the Rain, Leaving Kruk Dead on Ulica Diabła
  ctx.save();
  drawUlicaDiablaStage(ctx, f, w / 2, floorY, w, h);

  ctx.fillStyle = 'rgba(153, 27, 27, 0.9)';
  ctx.beginPath();
  ctx.ellipse(w * 0.62, floorY + 8, 96, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  const kDead = Object.assign({}, engine.state.fighters.at(1), {
    name: 'KRUK', x: toFixed(120), y: 0, facing: -1, state: 'KNOCKDOWN', superMeter: 0,
  });
  this.drawFighter(kDead, f, w / 2, floorY + 8);

  const walkOffset = -60 - Math.min(240, krukScene.timer * 1.1);
  const mWalk = Object.assign({}, engine.state.fighters.at(0), {
    name: 'MISTRZ', x: toFixed(walkOffset), y: 0, facing: -1, state: 'WALK_FORWARD', superMeter: 0,
  });
  this.drawFighter(mWalk, f, w / 2, floorY);

  ctx.fillStyle = 'rgba(3, 7, 18, 0.92)';
  ctx.fillRect(60, h - 98, w - 120, 74);
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE CURSE OF ULICA DIABŁA WAS REAL. ONLY ONE WALKED AWAY.', w / 2, h - 62);

  if (krukScene.timer > 90) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 12px monospace';
ctx.fillText('[SPACE / ENTER] RETURN TO MENU', w / 2, h - 34);
}
ctx.restore();
};

// Re-apply Kruk's stats, moveset & lines AFTER kowal.js's reset hook
const _postKowalResetKruk = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _postKowalResetKruk.call(this);
  if (activeEnemyId === 'KRUK') {
    const p2 = this.state.fighters.at(1);
    p2.name = 'KRUK';
    p2.color = '#0f172a';
    p2.accent = '#10b981';
    p2.hp = 1050;
    p2.maxHp = 1050;
    p2.moves = buildKrukMoves();
    p2.stats = {
      walkFwd: toFixed(4.4),
      walkBack: toFixed(3.8),
      jumpY: toFixed(-16.5),
      jumpX: toFixed(5.4),
      grav: toFixed(0.95),
    };
    Object.assign(ENEMY_LINES, KRUK_LINES);
  }
};
// Intercept any earlier script (iska_cutscene.js / jaskolka.js / modes.js) launching a fight when KRUK is selected
const _forceKrukOnReset = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  if (
    typeof MENU_CHALLENGERS !== 'undefined' &&
    MENU_CHALLENGERS[menuState.enemyIndex]?.id === 'KRUK' &&
    menuState.screen !== 'KRUK_SCENE'
  ) {
    activeEnemyId = 'KRUK';
  }

  _forceKrukOnReset.call(this);

  if (activeEnemyId === 'KRUK') {
    const p2 = this.state.fighters.at(1);
    p2.name = 'KRUK';
    p2.color = '#0f172a';
    p2.accent = '#10b981';
    p2.hp = 1050;
    p2.maxHp = 1050;
    p2.moves = buildKrukMoves();
    p2.stats = {
      walkFwd: toFixed(4.4),
      walkBack: toFixed(3.8),
      jumpY: toFixed(-16.5),
      jumpX: toFixed(5.4),
      grav: toFixed(0.95),
    };
    Object.assign(ENEMY_LINES, KRUK_LINES);

    if (!krukScene.outroTriggered && krukScene.mode === 'NONE' && menuState.screen === 'PLAYING') {
      startKrukIntro();
    }
  }
};
// Trigger Kruk's rainy Ulica Diabła intro on the first frame AFTER menu.js switches to PLAYING
let krukNeedsIntro = false;

const _introCatchReset = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _introCatchReset.call(this);
  if (activeEnemyId === 'KRUK' && menuState.screen !== 'KRUK_SCENE' && !krukScene.outroTriggered) {
    krukNeedsIntro = true;
  }
};

const _introCatchTick = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  if (menuState.screen === 'PLAYING' && activeEnemyId === 'KRUK' && krukNeedsIntro) {
    krukNeedsIntro = false;
    startKrukIntro();
    return;
  }
  _introCatchTick.call(this, p1Btns, p2Btns);
};
// 9. UPGRADED CINEMATIC 4-CAMERA-ANGLE KILL OUTRO CUTSCENE FOR KRUK
drawKrukCutsceneScreen = function (renderer, engine) {
  const { ctx } = renderer;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const floorY = h - 135;

  krukScene.timer++;

  // --- INTRO CUTSCENE (UNCHANGED) ---
  if (krukScene.mode === 'INTRO') {
    const current = KRUK_INTRO_CUTSCENE[krukScene.step];
    if (f % 2 === 0 && krukScene.charIndex < current.text.length) {
      krukScene.charIndex++;
    }

    ctx.save();
    drawUlicaDiablaStage(ctx, f, w / 2, floorY, w, h);

    const mDummy = Object.assign({}, engine.state.fighters.at(0), {
      name: 'MISTRZ', x: toFixed(-150), y: 0, facing: 1, state: 'IDLE', superMeter: 0,
    });
    renderer.drawFighter(mDummy, f, w / 2, floorY);

    const sackX = w / 2 - 195;
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sackX, floorY - 14, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const kDummy = Object.assign({}, engine.state.fighters.at(1), {
      name: 'KRUK', x: toFixed(155), y: 0, facing: -1, state: 'IDLE', superMeter: 0,
    });
    renderer.drawFighter(kDummy, f, w / 2, floorY);

    ctx.fillStyle = 'rgba(3, 7, 18, 0.94)';
    ctx.fillRect(36, h - 132, w - 72, 114);
    ctx.strokeStyle = current.speaker === 'KRUK' ? '#10b981' : '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, h - 132, w - 72, 114);

    ctx.fillStyle = current.speaker === 'KRUK' ? '#10b981' : '#facc15';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(current.speaker, 58, h - 104);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '15px system-ui, sans-serif';
    const shown = current.text.slice(0, krukScene.charIndex);
    const words = shown.split(' ');
    const lines = Array.of('');
    for (const word of words) {
      const idx = lines.length - 1;
      if ((lines[idx] + ' ' + word).length > 88) lines.push(word);
      else lines[idx] = (lines[idx] + ' ' + word).trim();
    }
    lines.forEach((ln, i) => ctx.fillText(ln, 58, h - 78 + i * 21));

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[SPACE / ENTER] CONTINUE   •   [ESC] SKIP', w - 54, h - 26);
    ctx.restore();
    return;
  }

  // Helper: Cinema Letterbox Bars & Rain Overlay
  function drawCinemaBarsAndRain(rainAlpha = 0.25) {
    ctx.strokeStyle = `rgba(148, 163, 184, ${rainAlpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < 65; i++) {
      const rx = ((i * 83 + f * 5) % (w + 100)) - 50;
      const ry = (i * 47 + f * 16) % h;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
    }
    ctx.stroke();

    // Top & Bottom 2.39:1 Widescreen Cinema Bars
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillRect(0, h - 46, w, 46);
  }

  // =========================================================================
  // CAMERA ANGLE 1: HIGH-ANGLE OVERHEAD CLOSE-UP OF KRUK BLEEDING ON COBBLESTONES
  // =========================================================================
  if (krukScene.step === 0) {
    const lineText = '"Go on, finish me."';
    if (f % 3 === 0 && krukScene.charIndex < lineText.length) krukScene.charIndex++;

    ctx.save();
    // Dark wet cobblestone texture filling the whole frame (top-down camera)
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, w, h);

    // Subtle cobblestone blocks seen from above
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 12; row++) {
      const yPos = row * 54;
      const offset = (row % 2) * 45;
      for (let col = -1; col < 14; col++) {
        ctx.strokeRect(col * 90 + offset, yPos, 88, 52);
      }
    }

    // Warm streetlamp reflection shimmer on wet stones
    const lampReflect = ctx.createRadialGradient(w * 0.25, h * 0.28, 10, w * 0.25, h * 0.28, 280);
    lampReflect.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
    lampReflect.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lampReflect;
    ctx.fillRect(0, 0, w, h);

    const kx = w * 0.52;
    const ky = h * 0.45;
    const poolR = Math.min(185, 65 + krukScene.timer * 0.65);

    // Glistening, spreading crimson blood pool beneath Kruk
    const bloodPool = ctx.createRadialGradient(kx + 15, ky + 15, 18, kx + 15, ky + 15, poolR);
    bloodPool.addColorStop(0, '#450a0a');
    bloodPool.addColorStop(0.55, '#7f1d1d');
    bloodPool.addColorStop(0.88, 'rgba(153, 27, 27, 0.85)');
    bloodPool.addColorStop(1, 'rgba(69, 10, 10, 0)');
    ctx.fillStyle = bloodPool;
    ctx.beginPath();
    ctx.ellipse(kx + 15, ky + 15, poolR * 1.25, poolR * 0.82, -0.25, 0, Math.PI * 2);
    ctx.fill();

    // Raindrop ripples expanding across the blood pool
    const ripple = (krukScene.timer * 1.4) % 70;
    ctx.strokeStyle = `rgba(248, 113, 113, ${0.35 * (1 - ripple / 70)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(kx + 45, ky + 25, ripple, ripple * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Close-up of Kruk's tattered raven trenchcoat & slumped shoulders from above
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.22);

    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-20, 18, 118, 68, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Outstretched bruised arm on the stones
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(45, -18, 115, 34, 16);
    ctx.fill();
    ctx.stroke();

    // Close-up of Kruk's bruised head & torn emerald scarf mask
    ctx.fillStyle = '#d6a67c';
    ctx.beginPath();
    ctx.arc(-52, -16, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Torn emerald scarf half-mask stained with blood
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.arc(-46, -6, 45, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.fill();
    ctx.fillStyle = 'rgba(153, 27, 27, 0.75)';
    ctx.beginPath();
    ctx.arc(-32, 14, 16, 0, Math.PI * 2);
    ctx.fill();

    // Slicked-back black raven hair splayed on wet stone
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-62, -26, 46, Math.PI * 0.75, Math.PI * 1.95);
    ctx.fill();

    // Half-lidded, defiant yet fading eyes looking up at Mistrz
    ctx.fillStyle = '#fef2f2';
    ctx.beginPath();
    ctx.ellipse(-34, -22, 11, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(-32, -22, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Mistrz's dark shadow falling over Kruk from the left edge
    const shadowGrad = ctx.createLinearGradient(0, h * 0.5, w * 0.42, h * 0.5);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, w * 0.45, h);

    drawCinemaBarsAndRain(0.32);

    // Subtitle Box inside cinema framing
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillRect(w * 0.14, h - 134, w * 0.72, 74);
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.strokeRect(w * 0.14, h - 134, w * 0.72, 74);

    ctx.fillStyle = '#ef4444';
    ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('KRUK', w * 0.16, h - 110);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 18px system-ui, sans-serif';
    ctx.fillText(lineText.slice(0, krukScene.charIndex), w * 0.16, h - 80);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[SPACE / ENTER]', w * 0.84, h - 72);

    ctx.restore();
    return;
  }
  // =========================================================================
  // CAMERA ANGLE 2: PITCH BLACK — VISCERAL PUNCHES & FINAL GROAN IN THE DARK
  // =========================================================================
  if (krukScene.step === 1) {
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Brief, visceral crimson impact flashes synced to the punches in the dark
    if (
      (krukScene.timer >= 2 && krukScene.timer <= 6) ||
      (krukScene.timer >= 21 && krukScene.timer <= 25) ||
      (krukScene.timer >= 40 && krukScene.timer <= 46)
    ) {
      ctx.fillStyle = 'rgba(153, 27, 27, 0.28)';
      ctx.fillRect(0, 0, w, h);
    }

    if (krukScene.timer >= 135) {
      krukScene.step = 2;
      krukScene.timer = 0;
    }
    ctx.restore();
    return;
  }

  // =========================================================================
  // CAMERA ANGLE 3: DRAMATIC CLOSE-UP OF MASKED MISTRZ — MORTIFIED EYES & BLOODY HANDS
  // =========================================================================
  if (krukScene.step === 2) {
    ctx.save();
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, w, h);

    // Cold blue-amber streetlamp backlight halo behind Mistrz's silhouette
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.36, 25, w * 0.5, h * 0.36, 320);
    halo.addColorStop(0, 'rgba(51, 65, 85, 0.85)');
    halo.addColorStop(0.55, 'rgba(15, 23, 42, 0.45)');
    halo.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.37;
    // Anxious deep breath rise and heavy sigh fall
    const breathCycle = Math.sin(krukScene.timer * 0.075);
    const chestRise = breathCycle * 6;
    const tremble = Math.sin(f * 0.9) * 1.8;

    // Close-Up Shoulders & Tattered White Martial-Arts Gi
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 190, h);
    ctx.lineTo(cx - 140, cy + 72 + chestRise);
    ctx.lineTo(cx + 140, cy + 72 + chestRise);
    ctx.lineTo(cx + 190, h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tattered Gi rips & crimson blood splatters on chest
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 85, cy + 95 + chestRise);
    ctx.lineTo(cx - 65, cy + 125 + chestRise);
    ctx.lineTo(cx - 78, cy + 145 + chestRise);
    ctx.stroke();

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(cx + 48, cy + 112 + chestRise, 15, 0, Math.PI * 2);
    ctx.arc(cx - 46, cy + 132 + chestRise, 11, 0, Math.PI * 2);
    ctx.fill();

    // Full Ninja Cowl / Hood Framing Mistrz's Head
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8 + chestRise * 0.4, 78, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Skin Eye-Slit Opening Across Upper Face
    ctx.fillStyle = '#f5d0a9';
    ctx.beginPath();
    ctx.roundRect(cx - 58, cy - 32 + chestRise * 0.4, 116, 36, 14);
    ctx.fill();

    // Lower Ninja Face Mask Covering Nose & Mouth
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 64, cy + 2 + chestRise * 0.4);
    ctx.quadraticCurveTo(cx, cy - 6 + breathCycle * 3, cx + 64, cy + 2 + chestRise * 0.4);
    ctx.lineTo(cx + 54, cy + 68 + chestRise * 0.4);
    ctx.quadraticCurveTo(cx, cy + 82 + chestRise * 0.4, cx - 54, cy + 68 + chestRise * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crimson Headband Tied Across Forehead
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 76, cy - 58 + chestRise * 0.4, 152, 20);
    ctx.strokeRect(cx - 76, cy - 58 + chestRise * 0.4, 152, 20);

    // Wide, Mortified Eyes Staring Downward at His Bloodied Hands
    for (const side of Array.of(-1, 1)) {
      const ex = cx + side * 27;
      const ey = cy - 14 + chestRise * 0.4;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 18, 13, side * -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(ex + tremble * 0.3, ey + 5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - side * 16, ey - 16);
      ctx.lineTo(ex + side * 15, ey - 9);
      ctx.stroke();
    }

    // Mistrz's Trembling Hands & Crimson Wraps Raised in Foreground — Covered in Blood
    for (const side of Array.of(-1, 1)) {
      const hx = cx + side * 74 + tremble;
      const hy = cy + 148 + chestRise * 0.7;

      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(hx - 24, hy + 18, 48, 44, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5d0a9';
      ctx.beginPath();
      ctx.roundRect(hx - 28, hy - 34, 56, 62, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.roundRect(hx - 26, hy - 33, 52, 36, 10);
      ctx.fill();

      const dripY = (krukScene.timer * 0.85 + (side === 1 ? 14 : 0)) % 36;
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.arc(hx - side * 8, hy + 12 + dripY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    drawCinemaBarsAndRain(0.28);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.fillRect(w * 0.14, h - 128, w * 0.72, 68);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'italic 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Behind his mask, Mistrz freezes—staring at the blood on his hands as a shaky breath escapes him.', w * 0.5, h - 96);

    if (krukScene.timer > 90) {
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('[SPACE / ENTER] TURN AND WALK AWAY', w * 0.5, h - 72);
    }

    ctx.restore();
    return;
  }
  // =========================================================================
  // CAMERA ANGLE 4: DEEP 3D-PERSPECTIVE ALLEY SHOT — WALKING AWAY INTO THE FOG
  // =========================================================================
  ctx.save();
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, w, h);

  const vanishX = w * 0.5;
  const vanishY = h * 0.34;

  // Perspective Alley Walls converging toward the misty streetlamp in the distance
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(vanishX - 55, vanishY);
  ctx.lineTo(vanishX - 55, vanishY + 75);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, 0);
  ctx.lineTo(vanishX + 55, vanishY);
  ctx.lineTo(vanishX + 55, vanishY + 75);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Distant Misty Amber Streetlamp at the end of Ulica Diabła
  const farGlow = ctx.createRadialGradient(vanishX, vanishY + 18, 4, vanishX, vanishY + 18, 175);
  farGlow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
  farGlow.addColorStop(0.5, 'rgba(217, 119, 6, 0.14)');
  farGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = farGlow;
  ctx.beginPath();
  ctx.arc(vanishX, vanishY + 18, 175, 0, Math.PI * 2);
  ctx.fill();

  // Perspective Wet Cobblestone Ground
  const streetGrad = ctx.createLinearGradient(0, vanishY + 75, 0, h);
  streetGrad.addColorStop(0, '#0f172a');
  streetGrad.addColorStop(1, '#020617');
  ctx.fillStyle = streetGrad;
  ctx.beginPath();
  ctx.moveTo(vanishX - 55, vanishY + 75);
  ctx.lineTo(vanishX + 55, vanishY + 75);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Foreground Right: Kruk's Lifeless Body & Blood Pool left behind on the stones
  const fgBlood = ctx.createRadialGradient(w * 0.72, h * 0.78, 10, w * 0.72, h * 0.78, 130);
  fgBlood.addColorStop(0, 'rgba(127, 29, 29, 0.95)');
  fgBlood.addColorStop(1, 'rgba(69, 10, 10, 0)');
  ctx.fillStyle = fgBlood;
  ctx.beginPath();
  ctx.ellipse(w * 0.72, h * 0.78, 130, 34, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.ellipse(w * 0.70, h * 0.75, 78, 28, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Midground Center: Mistrz Walking Away Into the Fog (Shrinking in 3D Perspective!)
  const progress = Math.min(0.88, krukScene.timer / 260);
  const scale = 1.0 - progress * 0.68;
  const mx = vanishX - 24 * (1 - progress);
  const my = h * 0.76 - progress * (h * 0.34);
  const stepSway = Math.sin(krukScene.timer * 0.14) * 4 * scale;

  ctx.save();
  ctx.translate(mx + stepSway, my);
  ctx.scale(scale, scale);

  // Back-view of Mistrz's White Gi, Dark Ninja Hood & Flowing Crimson Headband Tails
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(-24, -95);
  ctx.lineTo(24, -95);
  ctx.lineTo(28, -20);
  ctx.lineTo(-28, -20);
  ctx.closePath();
  ctx.fill();

  // Dark Ninja Hood & Red Headband Knot from behind
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -112, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-16, -116, 32, 6);
  ctx.beginPath();
  ctx.moveTo(0, -112);
  ctx.lineTo(-14 + Math.sin(f * 0.2) * 5, -92);
  ctx.lineTo(8 + Math.sin(f * 0.2) * 5, -90);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawCinemaBarsAndRain(0.32);

  // Final Title Card Overlay
  ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
  ctx.fillRect(w * 0.18, 62, w * 0.64, 44);
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE CURSE OF ULICA DIABŁA WAS REAL. ONLY ONE WALKED AWAY.', w * 0.5, 89);

  if (krukScene.timer > 90) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('[SPACE / ENTER] RETURN TO MENU', w * 0.5, h - 62);
  }

  ctx.restore();
};
// Route KRUK_SCENE directly to the upgraded 4-camera-angle cinematic renderer
const _useUpgradedKrukCutscene = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen === 'KRUK_SCENE') {
    drawKrukCutsceneScreen(this, engine);
    return;
  }
  _useUpgradedKrukCutscene.call(this, engine);
};
// Upgrade Camera Angle 1 (step === 0) so Kruk looks 100% like KRUK lying in the blood puddle
const _krukCloseUpFixed = drawKrukCutsceneScreen;
drawKrukCutsceneScreen = function (renderer, engine) {
  if (krukScene.mode !== 'OUTRO' || krukScene.step !== 0) {
    _krukCloseUpFixed(renderer, engine);
    return;
  }

  krukScene.timer++;
  const { ctx } = renderer;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const lineText = '"Go on, finish me."';
  if (f % 3 === 0 && krukScene.charIndex < lineText.length) krukScene.charIndex++;

  ctx.save();
  // Moody low-angle rainy Ulica Diabła alley backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#020617');
  bg.addColorStop(0.6, '#0f172a');
  bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Flickering streetlamp halo in the misty background
  const lamp = ctx.createRadialGradient(w * 0.22, h * 0.26, 8, w * 0.22, h * 0.26, 220);
  lamp.addColorStop(0, 'rgba(253, 224, 71, 0.32)');
  lamp.addColorStop(0.5, 'rgba(217, 119, 6, 0.12)');
  lamp.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, w, h);

  // Wet Cobblestone Ground (Low-Angle Perspective)
  const groundY = h * 0.56;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, groundY, w, h - groundY);

  // Spreading Crimson Blood Pool under Kruk
  const kx = w * 0.54;
  const ky = h * 0.66;
  const poolW = Math.min(250, 95 + krukScene.timer * 0.85);
  const bloodGrad = ctx.createRadialGradient(kx, ky + 18, 15, kx, ky + 18, poolW);
  bloodGrad.addColorStop(0, '#450a0a');
  bloodGrad.addColorStop(0.6, '#991b1b');
  bloodGrad.addColorStop(0.9, 'rgba(153, 27, 27, 0.75)');
  bloodGrad.addColorStop(1, 'rgba(69, 10, 10, 0)');
  ctx.fillStyle = bloodGrad;
  ctx.beginPath();
  ctx.ellipse(kx, ky + 18, poolW, poolW * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- CLOSE-UP OF KRUK PROPPED ON ONE ARM IN HIS BLACK TRENCHCOAT & EMERALD MASK ---
  ctx.save();
  ctx.translate(kx, ky);

  // Tattered Raven-Black Trenchcoat Draped Across the Ground
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-135, 18);
  ctx.quadraticCurveTo(-45, -58, 45, -36);
  ctx.lineTo(155, 22);
  ctx.lineTo(-135, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Emerald Collar & Flowing Scarf Tail on the Stones
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(-42, -38);
  ctx.lineTo(12, -32);
  ctx.lineTo(65, -8 + Math.sin(f * 0.15) * 4);
  ctx.lineTo(48, 4 + Math.sin(f * 0.15) * 4);
  ctx.closePath();
  ctx.fill();

  // Outstretched Arm & Emerald-Wrapped Fist Resting in the Blood
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(12, -16, 95, 26, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(108, -2, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Close-Up of Kruk's Head (Tilted Weakly Toward Mistrz on the Left)
  const hx = -36;
  const hy = -58;
  ctx.fillStyle = '#e2b48a';
  ctx.beginPath();
  ctx.arc(hx, hy, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Kruk's Signature Emerald Half-Face Mask (Stained with Crimson Blood)
  ctx.fillStyle = '#064e3b';
  ctx.beginPath();
  ctx.arc(hx - 2, hy + 4, 40, 0.05 * Math.PI, 0.95 * Math.PI);
  ctx.fill();

  ctx.fillStyle = 'rgba(153, 27, 27, 0.85)';
  ctx.beginPath();
  ctx.arc(hx - 14, hy + 22, 13, 0, Math.PI * 2);
  ctx.fill();

  // Kruk's Sharp Slicked-Back Black Raven Hair
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.moveTo(hx - 40, hy - 10);
  ctx.quadraticCurveTo(hx - 12, hy - 54, hx + 46, hy - 22);
  ctx.lineTo(hx + 34, hy - 4);
  ctx.lineTo(hx - 36, hy - 8);
  ctx.closePath();
  ctx.fill();

  // Half-Lidded, Dying Eyes Staring Up at Mistrz (Left)
  for (const offset of Array.of(-18, 6)) {
    const ex = hx + offset;
    const ey = hy - 8;
    ctx.fillStyle = '#fef2f2';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 10, 5.5, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(ex - 2, ey, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Heavy drooping eyelid
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex - 10, ey - 3);
    ctx.lineTo(ex + 10, ey - 1);
    ctx.stroke();
  }

  ctx.restore();

  // Mistrz's Dark Silhouette Standing Over Him on the Left Foreground Edge
  ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.22);
  ctx.lineTo(w * 0.16, h * 0.28);
  ctx.lineTo(w * 0.22, h);
  ctx.closePath();
  ctx.fill();

  // Rain & Cinema Letterbox Bars
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 65; i++) {
    const rx = ((i * 83 + f * 5) % (w + 100)) - 50;
    const ry = (i * 47 + f * 16) % h;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 18);
  }
  ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillRect(0, h - 46, w, 46);

  // Subtitle Box
  ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
  ctx.fillRect(w * 0.14, h - 134, w * 0.72, 74);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.14, h - 134, w * 0.72, 74);

  ctx.fillStyle = '#10b981';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KRUK', w * 0.16, h - 110);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillText(lineText.slice(0, krukScene.charIndex), w * 0.16, h - 80);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('[SPACE / ENTER]', w * 0.84, h - 72);

  ctx.restore();
};
// Replace Camera Angle 1 with a 2.6x Dutch-tilt close-up of Kruk's ACTUAL fighter model in the blood pool
const _realKrukSpriteOutro = drawKrukCutsceneScreen;
drawKrukCutsceneScreen = function (renderer, engine) {
  if (krukScene.mode !== 'OUTRO' || krukScene.step !== 0) {
    _realKrukSpriteOutro(renderer, engine);
    return;
  }

  krukScene.timer++;
  const { ctx } = renderer;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const lineText = '"Go on, finish me."';
  if (f % 3 === 0 && krukScene.charIndex < lineText.length) krukScene.charIndex++;

  ctx.save();

  // Dramatic 2.6x Dutch-Tilt Camera Zoom focused directly on Kruk collapsed on the cobblestones
  const zoom = 2.55;
  const targetX = w * 0.52;
  const targetY = h * 0.62;
  ctx.translate(w * 0.5, h * 0.52);
  ctx.rotate(-0.07);
  ctx.scale(zoom, zoom);
  ctx.translate(-targetX, -targetY);

  // Draw the real rainy Ulica Diabła stage zoomed in
  drawUlicaDiablaStage(ctx, f, w * 0.5, targetY, w, h);

  // Spreading crimson blood pool directly beneath Kruk's actual body
  const poolR = Math.min(82, 26 + krukScene.timer * 0.35);
  const bloodGrad = ctx.createRadialGradient(targetX + 8, targetY + 2, 4, targetX + 8, targetY + 2, poolR);
  bloodGrad.addColorStop(0, 'rgba(69, 10, 10, 0.98)');
  bloodGrad.addColorStop(0.65, 'rgba(153, 27, 27, 0.9)');
  bloodGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = bloodGrad;
  ctx.beginPath();
  ctx.ellipse(targetX + 8, targetY + 2, poolR, poolR * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Render Kruk's ACTUAL in-game fighter model collapsed on the ground!
  const kRealDown = Object.assign({}, engine.state.fighters.at(1), {
    name: 'KRUK',
    x: toFixed(16),
    y: 0,
    facing: -1,
    state: 'KNOCKDOWN',
    superMeter: 0,
  });
  renderer.drawFighter(kRealDown, f, w * 0.5, targetY);

  // Crimson blood stain on Kruk's face & emerald scarf
  ctx.fillStyle = 'rgba(153, 27, 27, 0.85)';
  ctx.beginPath();
  ctx.arc(targetX - 38, targetY - 12, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Widescreen Cinema Letterbox Bars & Subtitle Box
  ctx.save();
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillRect(0, h - 46, w, 46);

  ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
  ctx.fillRect(w * 0.14, h - 134, w * 0.72, 74);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 2;
  ctx.strokeRect(w * 0.14, h - 134, w * 0.72, 74);

  ctx.fillStyle = '#10b981';
  ctx.font = '900 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KRUK', w * 0.16, h - 110);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic 18px system-ui, sans-serif';
  ctx.fillText(lineText.slice(0, krukScene.charIndex), w * 0.16, h - 80);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('[SPACE / ENTER]', w * 0.84, h - 72);
  ctx.restore();
};
