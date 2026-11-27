const FIXED_SCALE = 1000;
const toFixed = (px) => Math.round(px * FIXED_SCALE);
const toPixels = (fx) => fx / FIXED_SCALE;
const fixedMul = (a, b) => Math.trunc((a * b) / FIXED_SCALE);
const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

const BTN = {
  UP: 1 << 0,
  DOWN: 1 << 1,
  LEFT: 1 << 2,
  RIGHT: 1 << 3,
  LP: 1 << 4,
  HP: 1 << 5,
  LK: 1 << 6,
  HK: 1 << 7,
};

class InputBuffer {
  constructor() {
    this.size = 60;
    this.buffer = Array.from({ length: 60 }, () => ({ frame: -1, buttons: 0, dir: 5 }));
  }

  push(frame, rawButtons, facing) {
    const up = (rawButtons & BTN.UP) !== 0;
    const down = (rawButtons & BTN.DOWN) !== 0;
    const left = (rawButtons & BTN.LEFT) !== 0;
    const right = (rawButtons & BTN.RIGHT) !== 0;
    const v = up && !down ? 1 : down && !up ? -1 : 0;
    const h = (right && !left ? 1 : left && !right ? -1 : 0) * facing;
    let dir = 5;
    if (v === 1) dir = h === 1 ? 9 : h === -1 ? 7 : 8;
    else if (v === -1) dir = h === 1 ? 3 : h === -1 ? 1 : 2;
    else dir = h === 1 ? 6 : h === -1 ? 4 : 5;

    this.buffer[frame % this.size] = { frame, buttons: rawButtons, dir };
  }

  getLatest(frame) {
    return frame < 0 ? { frame: 0, buttons: 0, dir: 5 } : this.buffer[frame % this.size];
  }

  wasPressed(frame, mask, win = 5) {
    for (let i = 0; i < win; i++) {
      const f = frame - i;
      if (f < 0) break;
      const curr = this.buffer[f % this.size].buttons;
      const prev = f > 0 ? this.buffer[(f - 1) % this.size].buttons : 0;
      if (((curr & ~prev) & mask) !== 0) return true;
    }
    return false;
  }

  checkMotion(frame, seq, win = 15) {
    let idx = seq.length - 1;
    let lastF = frame;
    for (let i = 0; i < win; i++) {
      const f = frame - i;
      if (f < 0) break;
      const d = this.buffer[f % this.size].dir;
      const target = seq[idx];
      const match =
        d === target ||
        (idx === seq.length - 1 && target === 6 && d === 3) ||
        (idx === seq.length - 1 && target === 4 && d === 1);
      if (match) {
        if (lastF - f > 7) return false;
        lastF = f;
        idx--;
        if (idx < 0) return true;
      }
    }
    return false;
  }

  resolveCommand(frame, airborne, superMeter) {
    const latest = this.getLatest(frame);
    const crouch = !airborne && (latest.dir === 1 || latest.dir === 2 || latest.dir === 3);
    const anyAtk = BTN.LP | BTN.HP | BTN.LK | BTN.HK;
    if (!this.wasPressed(frame, anyAtk, 5)) return null;

    const pLP = this.wasPressed(frame, BTN.LP, 5);
    const pHP = this.wasPressed(frame, BTN.HP, 5);
    const pLK = this.wasPressed(frame, BTN.LK, 5);
    const pHK = this.wasPressed(frame, BTN.HK, 5);

    if (airborne) {
      if (pHP) return 'J_HP';
      if (pLP) return 'J_LP';
      if (pHK) return 'J_HK';
      if (pLK) return 'J_LK';
      return null;
    }

    if (superMeter >= 1000 && (pLP || pHP) && this.checkMotion(frame, Array.of(2, 3, 6, 2, 3, 6), 24)) return 'SUPER_ART';
    if ((pLP || pHP) && this.checkMotion(frame, Array.of(6, 2, 3), 14)) return pHP ? 'DP_HP' : 'DP_LP';
    if ((pLP || pHP) && this.checkMotion(frame, Array.of(2, 3, 6), 15)) return pHP ? 'QCF_HP' : 'QCF_LP';
    if ((pLK || pHK) && this.checkMotion(frame, Array.of(2, 1, 4), 15)) return pHK ? 'QCB_HK' : 'QCB_LK';
    if (latest.dir === 6 && pHP) return 'F_HP';

    if (crouch) {
      if (pHP) return 'CR_HP';
      if (pLP) return 'CR_LP';
      if (pHK) return 'CR_HK';
      if (pLK) return 'CR_LK';
    }
    if (pHP) return 'ST_HP';
    if (pLP) return 'ST_LP';
    if (pHK) return 'ST_HK';
    if (pLK) return 'ST_LK';
    return null;
  }

  flush(frame) {
    for (let i = 0; i < 6; i++) {
      const f = frame - i;
      if (f < 0) break;
      this.buffer[f % this.size].buttons &= ~(BTN.LP | BTN.HP | BTN.LK | BTN.HK);
    }
  }
}
const STAND_HURT = [
  { offsetX: toFixed(-28), offsetY: toFixed(-145), width: toFixed(56), height: toFixed(145) },
];
const CROUCH_HURT = [
  { offsetX: toFixed(-30), offsetY: toFixed(-95), width: toFixed(60), height: toFixed(95) },
];
const AIR_HURT = [
  { offsetX: toFixed(-28), offsetY: toFixed(-130), width: toFixed(56), height: toFixed(105) },
];

function buildSharedNormals() {
  return {
    ST_LP: {
      id: 'ST_LP', name: 'Jab', totalFrames: 13, startup: 4, active: 3, recovery: 6,
      cancelWindow: Array.of(4, 10),
      hurtboxes: [...STAND_HURT, { offsetX: toFixed(20), offsetY: toFixed(-125), width: toFixed(52), height: toFixed(22) }],
      hitboxes: [{
        offsetX: toFixed(25), offsetY: toFixed(-125), width: toFixed(55), height: toFixed(24),
        damage: 30, chip: 0, hitstun: 12, blockstun: 10, hitstop: 7,
        pushbackX: toFixed(3.2), launchY: 0, heightType: 'HIGH', superGain: 25,
      }],
    },
    ST_HP: {
      id: 'ST_HP', name: 'Straight Cross', totalFrames: 29, startup: 9, active: 4, recovery: 16,
      cancelWindow: Array.of(9, 16),
      hurtboxes: [...STAND_HURT, { offsetX: toFixed(25), offsetY: toFixed(-122), width: toFixed(78), height: toFixed(26) }],
      hitboxes: [{
        offsetX: toFixed(30), offsetY: toFixed(-124), width: toFixed(80), height: toFixed(28),
        damage: 85, chip: 0, hitstun: 19, blockstun: 15, hitstop: 12,
        pushbackX: toFixed(6.5), launchY: 0, heightType: 'MID', superGain: 70,
      }],
    },
    ST_LK: {
      id: 'ST_LK', name: 'Snap Kick', totalFrames: 16, startup: 5, active: 3, recovery: 8,
      cancelWindow: Array.of(5, 11),
      hurtboxes: [...STAND_HURT],
      hitboxes: [{
        offsetX: toFixed(28), offsetY: toFixed(-75), width: toFixed(65), height: toFixed(30),
        damage: 40, chip: 0, hitstun: 13, blockstun: 11, hitstop: 8,
        pushbackX: toFixed(3.8), launchY: 0, heightType: 'MID', superGain: 30,
      }],
    },
    ST_HK: {
      id: 'ST_HK', name: 'Roundhouse Kick', totalFrames: 33, startup: 11, active: 4, recovery: 18,
      hurtboxes: [...STAND_HURT],
      hitboxes: [{
        offsetX: toFixed(30), offsetY: toFixed(-135), width: toFixed(92), height: toFixed(45),
        damage: 95, chip: 0, hitstun: 21, blockstun: 16, hitstop: 13,
        pushbackX: toFixed(7.5), launchY: 0, heightType: 'HIGH', superGain: 80,
      }],
    },
    F_HP: {
      id: 'F_HP', name: 'Hammer Fist', totalFrames: 36, startup: 19, active: 4, recovery: 13,
      velocityX: toFixed(2.2),
      hurtboxes: [...STAND_HURT],
      hitboxes: [{
        offsetX: toFixed(25), offsetY: toFixed(-130), width: toFixed(68), height: toFixed(55),
        damage: 70, chip: 0, hitstun: 16, blockstun: 12, hitstop: 11,
        pushbackX: toFixed(4.5), launchY: 0, heightType: 'OVERHEAD', superGain: 55,
      }],
    },
    CR_LP: {
      id: 'CR_LP', name: 'Crouch Jab', totalFrames: 12, startup: 4, active: 2, recovery: 6,
      cancelWindow: Array.of(4, 9),
      hurtboxes: [...CROUCH_HURT],
      hitboxes: [{
        offsetX: toFixed(26), offsetY: toFixed(-82), width: toFixed(54), height: toFixed(22),
        damage: 30, chip: 0, hitstun: 12, blockstun: 10, hitstop: 7,
        pushbackX: toFixed(3.0), launchY: 0, heightType: 'MID', superGain: 25,
      }],
    },
    CR_HP: {
      id: 'CR_HP', name: 'Crouch Uppercut', totalFrames: 30, startup: 8, active: 5, recovery: 17,
      cancelWindow: Array.of(8, 15),
      hurtboxes: [...CROUCH_HURT],
      hitboxes: [{
        offsetX: toFixed(20), offsetY: toFixed(-155), width: toFixed(56), height: toFixed(75),
        damage: 85, chip: 0, hitstun: 19, blockstun: 14, hitstop: 12,
        pushbackX: toFixed(5.5), launchY: 0, heightType: 'MID', superGain: 70,
      }],
    },
    CR_LK: {
      id: 'CR_LK', name: 'Low Shin Kick', totalFrames: 14, startup: 4, active: 3, recovery: 7,
      cancelWindow: Array.of(4, 10),
      hurtboxes: [...CROUCH_HURT],
      hitboxes: [{
        offsetX: toFixed(28), offsetY: toFixed(-32), width: toFixed(68), height: toFixed(28),
        damage: 30, chip: 0, hitstun: 12, blockstun: 10, hitstop: 7,
        pushbackX: toFixed(3.2), launchY: 0, heightType: 'LOW', superGain: 25,
      }],
    },
    CR_HK: {
      id: 'CR_HK', name: 'Leg Sweep', totalFrames: 34, startup: 8, active: 4, recovery: 22,
      hurtboxes: [...CROUCH_HURT],
      hitboxes: [{
        offsetX: toFixed(30), offsetY: toFixed(-36), width: toFixed(95), height: toFixed(32),
        damage: 80, chip: 0, hitstun: 28, blockstun: 16, hitstop: 12,
        pushbackX: toFixed(5.0), launchY: toFixed(-6.5), heightType: 'LOW', superGain: 65,
      }],
    },
    J_LP: {
      id: 'J_LP', name: 'Jumping Jab', totalFrames: 24, startup: 5, active: 8, recovery: 11,
      airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(20), offsetY: toFixed(-85), width: toFixed(52), height: toFixed(35),
        damage: 45, chip: 0, hitstun: 15, blockstun: 12, hitstop: 8,
        pushbackX: toFixed(3.5), launchY: 0, heightType: 'OVERHEAD', superGain: 35,
      }],
    },
    J_HP: {
      id: 'J_HP', name: 'Jumping Heavy Punch', totalFrames: 28, startup: 8, active: 6, recovery: 14,
      airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(22), offsetY: toFixed(-75), width: toFixed(68), height: toFixed(45),
        damage: 85, chip: 0, hitstun: 21, blockstun: 17, hitstop: 12,
        pushbackX: toFixed(5.0), launchY: 0, heightType: 'OVERHEAD', superGain: 65,
      }],
    },
    J_LK: {
      id: 'J_LK', name: 'Jumping Knee', totalFrames: 24, startup: 5, active: 9, recovery: 10,
      airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(18), offsetY: toFixed(-65), width: toFixed(55), height: toFixed(40),
        damage: 45, chip: 0, hitstun: 15, blockstun: 12, hitstop: 8,
        pushbackX: toFixed(3.5), launchY: 0, heightType: 'OVERHEAD', superGain: 35,
      }],
    },
    J_HK: {
      id: 'J_HK', name: 'Jumping Dropkick', totalFrames: 30, startup: 9, active: 6, recovery: 15,
      airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(24), offsetY: toFixed(-70), width: toFixed(80), height: toFixed(42),
        damage: 90, chip: 0, hitstun: 22, blockstun: 18, hitstop: 13,
        pushbackX: toFixed(5.5), launchY: 0, heightType: 'OVERHEAD', superGain: 70,
      }],
    },
  };
}
function buildMoves(charId) {
  const base = buildSharedNormals();
  if (charId === 'KAMIL') {
    return Object.assign(base, {
      QCF_LP: {
        id: 'QCF_LP', name: 'Duch Blast (Light)', totalFrames: 42, startup: 13, active: 2, recovery: 27,
        hurtboxes: STAND_HURT,
        hitboxes: [{
          offsetX: toFixed(45), offsetY: toFixed(-105), width: toFixed(36), height: toFixed(36),
          damage: 60, chip: 12, hitstun: 16, blockstun: 14, hitstop: 9,
          pushbackX: toFixed(4.0), launchY: 0, heightType: 'MID', superGain: 50,
          projectile: { speedX: toFixed(6.8), damage: 60, hitstun: 16, blockstun: 14, w: toFixed(38), h: toFixed(38), offsetY: toFixed(-105) },
        }],
      },
      QCF_HP: {
        id: 'QCF_HP', name: 'Duch Blast (Heavy)', totalFrames: 44, startup: 15, active: 2, recovery: 27,
        hurtboxes: STAND_HURT,
        hitboxes: [{
          offsetX: toFixed(45), offsetY: toFixed(-105), width: toFixed(36), height: toFixed(36),
          damage: 70, chip: 15, hitstun: 18, blockstun: 15, hitstop: 10,
          pushbackX: toFixed(4.5), launchY: 0, heightType: 'MID', superGain: 60,
          projectile: { speedX: toFixed(10.5), damage: 70, hitstun: 18, blockstun: 15, w: toFixed(42), h: toFixed(42), offsetY: toFixed(-105) },
        }],
      },
      DP_LP: {
        id: 'DP_LP', name: 'Smok Uppercut (Light)', totalFrames: 38, startup: 4, active: 8, recovery: 26,
        velocityX: toFixed(4.5), velocityY: toFixed(-13.5), airborne: true,
        invincible: Array.of(1, 6), hurtboxes: AIR_HURT,
        hitboxes: [{
          offsetX: toFixed(15), offsetY: toFixed(-155), width: toFixed(55), height: toFixed(95),
          damage: 100, chip: 20, hitstun: 26, blockstun: 16, hitstop: 14,
          pushbackX: toFixed(5.5), launchY: toFixed(-11.0), heightType: 'MID', superGain: 90,
        }],
      },
      DP_HP: {
        id: 'DP_HP', name: 'Smok Uppercut (Heavy)', totalFrames: 46, startup: 6, active: 10, recovery: 30,
        velocityX: toFixed(6.8), velocityY: toFixed(-16.5), airborne: true,
        invincible: Array.of(1, 9), hurtboxes: AIR_HURT,
        hitboxes: [{
          offsetX: toFixed(15), offsetY: toFixed(-165), width: toFixed(60), height: toFixed(105),
          damage: 130, chip: 25, hitstun: 30, blockstun: 18, hitstop: 15,
          pushbackX: toFixed(6.5), launchY: toFixed(-13.0), heightType: 'MID', superGain: 110,
        }],
      },
      QCB_LK: {
        id: 'QCB_LK', name: 'Huragan Kick (Light)', totalFrames: 34, startup: 9, active: 10, recovery: 15,
        velocityX: toFixed(7.5), velocityY: toFixed(-4.5), airborne: true, hurtboxes: AIR_HURT,
        hitboxes: [{
          offsetX: toFixed(15), offsetY: toFixed(-105), width: toFixed(78), height: toFixed(42),
          damage: 85, chip: 18, hitstun: 22, blockstun: 15, hitstop: 11,
          pushbackX: toFixed(5.5), launchY: toFixed(-8.0), heightType: 'MID', superGain: 80,
        }],
      },
      QCB_HK: {
        id: 'QCB_HK', name: 'Huragan Kick (Heavy)', totalFrames: 42, startup: 12, active: 14, recovery: 16,
        velocityX: toFixed(9.8), velocityY: toFixed(-5.5), airborne: true, hurtboxes: AIR_HURT,
        hitboxes: [{
          offsetX: toFixed(15), offsetY: toFixed(-105), width: toFixed(85), height: toFixed(45),
          damage: 115, chip: 22, hitstun: 26, blockstun: 16, hitstop: 13,
          pushbackX: toFixed(6.5), launchY: toFixed(-9.5), heightType: 'MID', superGain: 100,
        }],
      },
      SUPER_ART: {
        id: 'SUPER_ART', name: 'SUPER: Gniew Mistrza', totalFrames: 54, startup: 8, active: 14, recovery: 32,
        superCost: 1000, invincible: Array.of(1, 14), hurtboxes: STAND_HURT,
        hitboxes: [{
          offsetX: toFixed(35), offsetY: toFixed(-135), width: toFixed(290), height: toFixed(80),
          damage: 280, chip: 55, hitstun: 36, blockstun: 24, hitstop: 18,
          pushbackX: toFixed(11.0), launchY: toFixed(-12.5), heightType: 'MID', superGain: 0,
        }],
      },
    });
  }

  return Object.assign(base, {
    QCF_LP: {
      id: 'QCF_LP', name: 'Błysk Palm (Light)', totalFrames: 28, startup: 8, active: 5, recovery: 15,
      velocityX: toFixed(8.5), hurtboxes: STAND_HURT,
      hitboxes: [{
        offsetX: toFixed(25), offsetY: toFixed(-118), width: toFixed(75), height: toFixed(36),
        damage: 70, chip: 14, hitstun: 18, blockstun: 14, hitstop: 10,
        pushbackX: toFixed(5.0), launchY: 0, heightType: 'MID', superGain: 65,
      }],
    },
    QCF_HP: {
      id: 'QCF_HP', name: 'Błysk Palm (Heavy)', totalFrames: 35, startup: 12, active: 6, recovery: 17,
      velocityX: toFixed(12.0), hurtboxes: STAND_HURT,
      hitboxes: [{
        offsetX: toFixed(25), offsetY: toFixed(-118), width: toFixed(85), height: toFixed(40),
        damage: 105, chip: 20, hitstun: 24, blockstun: 16, hitstop: 13,
        pushbackX: toFixed(7.0), launchY: toFixed(-8.5), heightType: 'MID', superGain: 90,
      }],
    },
    DP_LP: {
      id: 'DP_LP', name: 'Orzeł Flip Kick (Light)', totalFrames: 36, startup: 4, active: 7, recovery: 25,
      velocityX: toFixed(3.5), velocityY: toFixed(-14.5), airborne: true,
      invincible: Array.of(1, 6), hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(12), offsetY: toFixed(-160), width: toFixed(65), height: toFixed(100),
        damage: 95, chip: 18, hitstun: 25, blockstun: 15, hitstop: 13,
        pushbackX: toFixed(5.0), launchY: toFixed(-11.5), heightType: 'MID', superGain: 85,
      }],
    },
    DP_HP: {
      id: 'DP_HP', name: 'Orzeł Flip Kick (Heavy)', totalFrames: 44, startup: 5, active: 9, recovery: 30,
      velocityX: toFixed(5.2), velocityY: toFixed(-17.2), airborne: true,
      invincible: Array.of(1, 8), hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(12), offsetY: toFixed(-170), width: toFixed(72), height: toFixed(110),
        damage: 125, chip: 24, hitstun: 28, blockstun: 17, hitstop: 15,
        pushbackX: toFixed(6.0), launchY: toFixed(-13.5), heightType: 'MID', superGain: 105,
      }],
    },
    QCB_LK: {
      id: 'QCB_LK', name: 'Kosa Axe Kick (Light)', totalFrames: 32, startup: 14, active: 5, recovery: 13,
      velocityX: toFixed(6.5), velocityY: toFixed(-7.5), airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(20), offsetY: toFixed(-125), width: toFixed(75), height: toFixed(65),
        damage: 80, chip: 16, hitstun: 20, blockstun: 15, hitstop: 11,
        pushbackX: toFixed(4.5), launchY: 0, heightType: 'OVERHEAD', superGain: 75,
      }],
    },
    QCB_HK: {
      id: 'QCB_HK', name: 'Kosa Axe Kick (Heavy)', totalFrames: 38, startup: 17, active: 6, recovery: 15,
      velocityX: toFixed(8.5), velocityY: toFixed(-9.0), airborne: true, hurtboxes: AIR_HURT,
      hitboxes: [{
        offsetX: toFixed(20), offsetY: toFixed(-125), width: toFixed(82), height: toFixed(70),
        damage: 110, chip: 22, hitstun: 24, blockstun: 16, hitstop: 13,
        pushbackX: toFixed(6.0), launchY: toFixed(-7.5), heightType: 'OVERHEAD', superGain: 95,
      }],
    },
    SUPER_ART: {
      id: 'SUPER_ART', name: 'SUPER: Taniec Walkirii', totalFrames: 48, startup: 6, active: 16, recovery: 26,
      velocityX: toFixed(16.0), superCost: 1000, invincible: Array.of(1, 14), hurtboxes: STAND_HURT,
      hitboxes: [{
        offsetX: toFixed(15), offsetY: toFixed(-145), width: toFixed(120), height: toFixed(125),
        damage: 295, chip: 50, hitstun: 38, blockstun: 24, hitstop: 18,
        pushbackX: toFixed(10.0), launchY: toFixed(-14.0), heightType: 'MID', superGain: 0,
      }],
    },
  });
}

function createFighter(index, charId, startX, facing) {
  const isKamil = charId === 'KAMIL';
  return {
    index,
    name: isKamil ? 'KAMIL' : 'ZOFIA',
    color: isKamil ? '#f8fafc' : '#dc2626',
    accent: isKamil ? '#ef4444' : '#facc15',
    x: startX, y: 0, vx: 0, vy: 0, facing,
    hp: 1000, maxHp: 1000, superMeter: 0,
    state: 'IDLE', stateFrame: 0, stunRemaining: 0, hitstopRemaining: 0,
    currentMove: null, hasHit: false, comboCount: 0, comboDamage: 0,
    pushbox: { offsetX: toFixed(-24), offsetY: toFixed(-125), width: toFixed(48), height: toFixed(125) },
    moves: buildMoves(charId),
    stats: isKamil
      ? { walkFwd: toFixed(4.2), walkBack: toFixed(3.3), jumpY: toFixed(-16.5), jumpX: toFixed(5.2), grav: toFixed(0.88) }
      : { walkFwd: toFixed(5.2), walkBack: toFixed(4.1), jumpY: toFixed(-17.2), jumpX: toFixed(6.2), grav: toFixed(0.92) },
  };
}
class GameEngine {
  constructor(p1Char = 'KAMIL', p2Char = 'ZOFIA') {
    this.p1Char = p1Char;
    this.p2Char = p2Char;
    this.reset();
  }

  reset() {
    this.buffers = [new InputBuffer(), new InputBuffer()];
    this.state = {
      frame: 0,
      stageWidth: toFixed(560),
      fighters: [
        createFighter(0, this.p1Char, toFixed(-180), 1),
        createFighter(1, this.p2Char, toFixed(180), -1),
      ],
      projectiles: [],
      hitSparks: [],
      screenShake: 0,
      roundOver: false,
      winnerText: '',
    };
  }

  tick(p1Btns, p2Btns) {
    const s = this.state;
    s.frame++;
    if (s.screenShake > 0) s.screenShake--;
    s.hitSparks = s.hitSparks.filter((sp) => s.frame - sp.frame < 12);

    const inputs = [p1Btns, p2Btns];
    for (let i = 0; i < 2; i++) {
      this.buffers[i].push(s.frame, inputs[i], s.fighters[i].facing);
    }

    if (!s.roundOver) {
      for (let i = 0; i < 2; i++) {
        this.updateFighter(s.fighters[i], this.buffers[i]);
      }
      this.resolvePushboxes();
      this.updateFacing();
      this.updateProjectiles();
      this.resolveCombatHits();
    }
  }

  updateFighter(f, buf) {
    if (f.hitstopRemaining > 0) {
      f.hitstopRemaining--;
      return;
    }

    f.stateFrame++;
    const input = buf.getLatest(this.state.frame);

    if (f.y < 0 || f.vy !== 0) {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += f.stats.grav;

      if (f.y >= 0) {
        f.y = 0;
        f.vy = 0;
        f.vx = 0;
        if (f.state === 'AIRBORNE' || (f.state === 'ATTACK' && f.currentMove && f.currentMove.airborne)) {
          f.state = 'IDLE';
          f.stateFrame = 0;
          f.currentMove = null;
        }
      }
    } else if (f.vx !== 0) {
      f.x += f.vx;
      f.vx = fixedMul(f.vx, 820);
      if (Math.abs(f.vx) < 100) f.vx = 0;
    }

    f.x = clamp(f.x, -this.state.stageWidth, this.state.stageWidth);

    if (f.state === 'HITSTUN' || f.state === 'BLOCKSTUN') {
      f.stunRemaining--;
      if (f.stunRemaining <= 0 && f.y === 0) {
        f.state = 'IDLE';
        f.stateFrame = 0;
        f.comboCount = 0;
        f.comboDamage = 0;
      }
      return;
    }

    if (f.state === 'KNOCKDOWN') {
      if (f.y === 0) {
        f.stunRemaining--;
        if (f.stunRemaining <= 0) {
          f.state = 'WAKEUP';
          f.stateFrame = 0;
        }
      }
      return;
    }

    if (f.state === 'WAKEUP') {
      if (f.stateFrame >= 8) {
        f.state = 'IDLE';
        f.stateFrame = 0;
      }
      return;
    }

    if (f.state === 'ATTACK' && f.currentMove) {
      const m = f.currentMove;
      const canCancel =
        f.hasHit &&
        m.cancelWindow &&
        f.stateFrame >= m.cancelWindow &&
        f.stateFrame <= m.cancelWindow;

      if (canCancel) {
        const nextId = buf.resolveCommand(this.state.frame, f.y < 0, f.superMeter);
        if (nextId && (nextId.startsWith('QCF') || nextId.startsWith('DP') || nextId.startsWith('QCB') || nextId === 'SUPER_ART')) {
          buf.flush(this.state.frame);
          this.startMove(f, f.moves[nextId]);
          return;
        }
      }

      if (f.stateFrame >= m.totalFrames) {
        f.state = f.y < 0 ? 'AIRBORNE' : 'IDLE';
        f.stateFrame = 0;
        f.currentMove = null;
      }
      return;
    }

    const moveId = buf.resolveCommand(this.state.frame, f.y < 0, f.superMeter);
    if (moveId && f.moves[moveId]) {
      buf.flush(this.state.frame);
      this.startMove(f, f.moves[moveId]);
      return;
    }

    if (f.y === 0) {
      if (input.dir === 7 || input.dir === 8 || input.dir === 9) {
        f.state = 'AIRBORNE';
        f.stateFrame = 0;
        f.vy = f.stats.jumpY;
        const sign = input.dir === 9 ? 1 : input.dir === 7 ? -1 : 0;
        f.vx = sign * f.facing * f.stats.jumpX;
      } else if (input.dir === 1 || input.dir === 2 || input.dir === 3) {
        f.state = 'CROUCH';
      } else if (input.dir === 6) {
        f.state = 'WALK_FORWARD';
        f.x += f.facing * f.stats.walkFwd;
      } else if (input.dir === 4) {
        f.state = 'WALK_BACK';
        f.x -= f.facing * f.stats.walkBack;
      } else {
        f.state = 'IDLE';
      }
      f.x = clamp(f.x, -this.state.stageWidth, this.state.stageWidth);
    }
  }

  startMove(f, move) {
    if (move.superCost) {
      if (f.superMeter < move.superCost) return;
      f.superMeter -= move.superCost;
    }
    f.state = 'ATTACK';
    f.stateFrame = 1;
    f.currentMove = move;
    f.hasHit = false;
    if (move.velocityX !== undefined) f.vx = f.facing * move.velocityX;
    if (move.velocityY !== undefined) f.vy = move.velocityY;

    const proj = move.hitboxes && move.hitboxes[0] && move.hitboxes[0].projectile;
    if (proj) {
      this.state.projectiles.push({
        ownerIndex: f.index,
        x: f.x + f.facing * toFixed(55),
        y: f.y + proj.offsetY,
        vx: f.facing * proj.speedX,
        facing: f.facing,
        active: true,
        hitbox: {
          offsetX: -proj.w / 2, offsetY: -proj.h / 2, width: proj.w, height: proj.h,
          damage: proj.damage, chip: 12, hitstun: proj.hitstun, blockstun: proj.blockstun,
          hitstop: 8, pushbackX: toFixed(4.0), launchY: 0, heightType: 'MID', superGain: 40,
        },
      });
    }
  }

  resolvePushboxes() {
    const [p1, p2] = this.state.fighters;
    const b1 = this.toWorldBox(p1.x, p1.y, p1.facing, p1.pushbox);
    const b2 = this.toWorldBox(p2.x, p2.y, p2.facing, p2.pushbox);
    if (this.overlap(b1, b2)) {
      const ov = Math.min(b1.right - b2.left, b2.right - b1.left);
      const half = Math.ceil(ov / 2);
      if (p1.x <= p2.x) { p1.x -= half; p2.x += half; }
      else { p1.x += half; p2.x -= half; }
      p1.x = clamp(p1.x, -this.state.stageWidth, this.state.stageWidth);
      p2.x = clamp(p2.x, -this.state.stageWidth, this.state.stageWidth);
    }
  }

  updateFacing() {
    const [p1, p2] = this.state.fighters;
    if (p1.y === 0 && p1.state !== 'ATTACK') p1.facing = p1.x <= p2.x ? 1 : -1;
    if (p2.y === 0 && p2.state !== 'ATTACK') p2.facing = p2.x <= p1.x ? 1 : -1;
  }

  updateProjectiles() {
    for (const p of this.state.projectiles) {
      if (!p.active) continue;
      p.x += p.vx;
      if (Math.abs(p.x) > this.state.stageWidth + toFixed(120)) p.active = false;
    }
    this.state.projectiles = this.state.projectiles.filter((p) => p.active);
  }

  resolveCombatHits() {
    const [p1, p2] = this.state.fighters;
    this.checkAttack(p1, p2);
    this.checkAttack(p2, p1);

    for (const proj of this.state.projectiles) {
      if (!proj.active) continue;
      const atk = this.state.fighters[proj.ownerIndex];
      const def = this.state.fighters[1 - proj.ownerIndex];
      const pBox = this.toWorldBox(proj.x, proj.y, proj.facing, proj.hitbox);
      if (this.getHurtboxes(def).some((hb) => this.overlap(pBox, hb))) {
        proj.active = false;
        this.applyHit(atk, def, proj.hitbox, proj.x, proj.y);
      }
    }
  }
    checkAttack(atk, def) {
    if (atk.state !== 'ATTACK' || !atk.currentMove || atk.hasHit) return;
    const m = atk.currentMove;
    if (m.hitboxes && m.hitboxes && m.hitboxes.projectile) return;

    const end = m.startup + m.active - 1;
    if (atk.stateFrame < m.startup || atk.stateFrame > end) return;

    const hurts = this.getHurtboxes(def);
    if (hurts.length === 0) return;

    for (const hb of m.hitboxes) {
      const wHit = this.toWorldBox(atk.x, atk.y, atk.facing, hb);
      if (hurts.some((h) => this.overlap(wHit, h))) {
        atk.hasHit = true;
        this.applyHit(atk, def, hb, (wHit.left + wHit.right) / 2, (wHit.top + wHit.bottom) / 2);
        break;
      }
    }
  }

  applyHit(atk, def, hb, sx, sy) {
    const defIn = this.buffers[def.index].getLatest(this.state.frame);
    const holdBack = defIn.dir === 4 || defIn.dir === 1;
    const crouch = defIn.dir === 1 || defIn.dir === 2 || defIn.dir === 3;
    const canBlock = def.y === 0 && (def.state === 'IDLE' || def.state === 'WALK_BACK' || def.state === 'CROUCH' || def.state === 'BLOCKSTUN');

    let blocked = false;
    if (canBlock && holdBack) {
      if (hb.heightType === 'LOW' && crouch) blocked = true;
      else if (hb.heightType === 'OVERHEAD' && !crouch) blocked = true;
      else if (hb.heightType === 'MID' || hb.heightType === 'HIGH') blocked = true;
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
      def.hp = Math.max(1, def.hp - hb.chip);
      def.state = 'BLOCKSTUN';
      def.stateFrame = 0;
      def.stunRemaining = hb.blockstun;
      this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: true });
    } else {
      const scale = Math.max(0.3, 1 - def.comboCount * 0.1);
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
        def.stunRemaining = 28;
      } else {
        def.state = 'HITSTUN';
        def.stunRemaining = hb.hitstun;
      }

      if (def.hp <= 0) {
        this.state.roundOver = true;
        this.state.winnerText = `${atk.name} WINS! (Press R to Rematch)`;
      }
    }
  }

  getHurtboxes(f) {
    if (f.state === 'KNOCKDOWN' || f.state === 'WAKEUP') return [];
    if (f.state === 'ATTACK' && f.currentMove && f.currentMove.invincible) {
      const [s, e] = f.currentMove.invincible;
      if (f.stateFrame >= s && f.stateFrame <= e) return [];
    }
    const boxes =
      f.state === 'ATTACK' && f.currentMove
        ? f.currentMove.hurtboxes
        : f.state === 'CROUCH'
        ? CROUCH_HURT
        : STAND_HURT;
    return boxes.map((b) => this.toWorldBox(f.x, f.y, f.facing, b));
  }

  toWorldBox(rx, ry, facing, box) {
    const x1 = rx + facing * box.offsetX;
    const x2 = rx + facing * (box.offsetX + box.width);
    return {
      left: Math.min(x1, x2),
      right: Math.max(x1, x2),
      top: ry + box.offsetY,
      bottom: ry + box.offsetY + box.height,
    };
  }

  overlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
}

class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
    this.showHitboxes = false;
  }

  render(engine) {
    const { ctx } = this;
    const state = engine.state;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    const [p1, p2] = state.fighters;
    const midX = toPixels((p1.x + p2.x) / 2);
    const shakeX = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * 2 : 0;
    const shakeY = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * 2 : 0;
    const camX = w / 2 - midX * 0.65 + shakeX;
    const floorY = h - 90 + shakeY;

    this.drawStage(camX, floorY, w, h, toPixels(state.stageWidth));
    this.drawFighter(p1, camX, floorY);
    this.drawFighter(p2, camX, floorY);
    this.drawProjectiles(state, camX, floorY);
    this.drawHitSparks(state, camX, floorY);

    if (this.showHitboxes) this.drawDebugBoxes(engine, camX, floorY);

    ctx.restore();
    this.drawHUD(state, w, h);
  }

  drawStage(camX, floorY, w, h, stageHalfW) {
    const { ctx } = this;
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#334155';
    for (let x = -stageHalfW; x <= stageHalfW; x += 280) {
      ctx.fillRect(camX + x - 18, floorY - 340, 36, 340);
    }

    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.fillRect(camX - stageHalfW - 8, floorY - 220, 8, 220);
    ctx.fillRect(camX + stageHalfW, floorY - 220, 8, 220);
  }

  drawFighter(f, camX, floorY) {
    const { ctx } = this;
    const x = camX + toPixels(f.x);
    const y = floorY + toPixels(f.y);
    const dir = f.facing;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, -toPixels(f.y), 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'KNOCKDOWN') {
      ctx.fillStyle = f.color;
      ctx.fillRect(-55, -26, 110, 26);
      ctx.fillStyle = f.accent;
      ctx.fillRect(dir * 25, -24, 22, 22);
      ctx.restore();
      return;
    }

    const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_'));
    const bodyH = crouch ? 82 : 122;
    const headY = -bodyH - 18;

    ctx.fillStyle = f.state === 'HITSTUN' ? '#fca5a5' : f.color;
    ctx.fillRect(-22, -bodyH, 44, bodyH);

    ctx.fillStyle = f.accent;
    ctx.fillRect(-23, -bodyH * 0.45, 46, 10);

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, headY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.accent;
    ctx.fillRect(-16, headY - 6, 32, 6);

    if (f.state === 'ATTACK' && f.currentMove) {
      const m = f.currentMove;
      const isActive = f.stateFrame >= m.startup && f.stateFrame < m.startup + m.active;
      ctx.fillStyle = isActive ? '#facc15' : '#94a3b8';

      if (m.id === 'SUPER_ART' && isActive) {
        const grad = ctx.createLinearGradient(0, 0, dir * 320, 0);
        grad.addColorStop(0, f.accent);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(dir * 25, -130, dir * 300, 75);
      } else if (m.hitboxes.length > 0) {
        const hb = m.hitboxes;
        ctx.fillRect(dir * toPixels(hb.offsetX), toPixels(hb.offsetY), dir * toPixels(hb.width), toPixels(hb.height));
      }
    }

    if (f.state === 'BLOCKSTUN') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(-28, -bodyH - 6, 56, bodyH + 6);
    }
    ctx.restore();
  }

  drawProjectiles(state, camX, floorY) {
    const { ctx } = this;
    for (const p of state.projectiles) {
      const px = camX + toPixels(p.x);
      const py = floorY + toPixels(p.y);
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(px, py, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawHitSparks(state, camX, floorY) {
    const { ctx } = this;
    for (const sp of state.hitSparks) {
      const age = state.frame - sp.frame;
      ctx.save();
      ctx.strokeStyle = sp.isBlock ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 4 - age * 0.25;
      ctx.beginPath();
      ctx.arc(camX + toPixels(sp.x), floorY + toPixels(sp.y), 12 + age * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  drawHUD(state, w, h) {
    const { ctx } = this;
    const [p1, p2] = state.fighters;
    const barW = Math.min(380, w * 0.36);
    const barH = 24;

    this.drawMeter(32, 28, barW, barH, p1.hp / p1.maxHp, '#22c55e', false);
    this.drawMeter(w - 32 - barW, 28, barW, barH, p2.hp / p2.maxHp, '#22c55e', true);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p1.name, 32, 74);
    ctx.textAlign = 'right';
    ctx.fillText(p2.name, w - 32, 74);

    const superW = Math.min(280, w * 0.28);
    this.drawMeter(32, h - 42, superW, 16, p1.superMeter / 1000, '#38bdf8', false);
    this.drawMeter(w - 32 - superW, h - 42, superW, 16, p2.superMeter / 1000, '#38bdf8', true);

    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = p1.superMeter >= 1000 ? '#facc15' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(p1.superMeter >= 1000 ? 'SUPER READY (236236+P)' : `SUPER ${Math.floor(p1.superMeter / 10)}%`, 32, h - 48);

    ctx.fillStyle = p2.superMeter >= 1000 ? '#facc15' : '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(p2.superMeter >= 1000 ? 'SUPER READY (236236+P)' : `SUPER ${Math.floor(p2.superMeter / 10)}%`, w - 32, h - 48);

    if (p2.comboCount > 1) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`${p2.comboCount} HITS! (${p2.comboDamage} DMG)`, 36, 130);
    }
    if (p1.comboCount > 1) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`${p1.comboCount} HITS! (${p1.comboDamage} DMG)`, w - 36, 130);
    }

    if (state.roundOver) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(0, h / 2 - 50, w, 100);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.winnerText, w / 2, h / 2 + 12);
    }
  }

  drawMeter(x, y, w, h, ratio, color, alignRight) {
    const { ctx } = this;
    const clamped = Math.max(0, Math.min(1, ratio));
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);

    const fillW = w * clamped;
    const fillX = alignRight ? x + (w - fillW) : x;
    ctx.fillStyle = clamped < 0.25 && color === '#22c55e' ? '#ef4444' : color;
    ctx.fillRect(fillX, y, fillW, h);
  }

  drawDebugBoxes(engine, camX, floorY) {
    const { ctx } = this;
    for (const f of engine.state.fighters) {
      this.strokeBox(engine.toWorldBox(f.x, f.y, f.facing, f.pushbox), camX, floorY, '#22c55e');
      for (const hb of engine.getHurtboxes(f)) this.strokeBox(hb, camX, floorY, '#3b82f6');

      if (f.state === 'ATTACK' && f.currentMove) {
        const m = f.currentMove;
        if (f.stateFrame >= m.startup && f.stateFrame < m.startup + m.active) {
          for (const hit of m.hitboxes) {
            this.strokeBox(engine.toWorldBox(f.x, f.y, f.facing, hit), camX, floorY, '#ef4444');
          }
        }
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      const label = f.currentMove ? `${f.currentMove.name} [${f.stateFrame}/${f.currentMove.totalFrames}]` : `${f.state} (${f.stateFrame})`;
      ctx.fillText(label, camX + toPixels(f.x), floorY + toPixels(f.y) - 165);
    }
  }

  strokeBox(box, camX, floorY, color) {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(camX + toPixels(box.left), floorY + toPixels(box.top), toPixels(box.right - box.left), toPixels(box.bottom - box.top));
  }
}

// --- BOOTSTRAP, CONTROLS & 60HZ LOOP ---
const canvas = document.getElementById('game');
const engine = new GameEngine('KAMIL', 'ZOFIA');
const renderer = new Renderer(canvas);

const keys = new Set();
let aiEnabled = true;
let paused = false;
let stepFrame = false;

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyH') renderer.showHitboxes = !renderer.showHitboxes;
  if (e.code === 'KeyG') { paused = true; stepFrame = true; }
  if (e.code === 'KeyP') paused = !paused;
  if (e.code === 'KeyT') aiEnabled = !aiEnabled;
  if (e.code === 'KeyR') engine.reset();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

function getP1Input() {
  let m = 0;
  if (keys.has('KeyW')) m |= BTN.UP;
  if (keys.has('KeyS')) m |= BTN.DOWN;
  if (keys.has('KeyA')) m |= BTN.LEFT;
  if (keys.has('KeyD')) m |= BTN.RIGHT;
  if (keys.has('KeyU')) m |= BTN.LP;
  if (keys.has('KeyI')) m |= BTN.HP;
  if (keys.has('KeyJ')) m |= BTN.LK;
  if (keys.has('KeyK')) m |= BTN.HK;
  return m;
}

function getP2Input() {
  let m = 0;
  if (keys.has('ArrowUp')) m |= BTN.UP;
  if (keys.has('ArrowDown')) m |= BTN.DOWN;
  if (keys.has('ArrowLeft')) m |= BTN.LEFT;
  if (keys.has('ArrowRight')) m |= BTN.RIGHT;
  if (keys.has('KeyN')) m |= BTN.LP;
  if (keys.has('KeyM')) m |= BTN.HP;
  if (keys.has('Comma')) m |= BTN.LK;
  if (keys.has('Period')) m |= BTN.HK;
  return m;
}

function getAIInput() {
  const [p1, p2] = engine.state.fighters;
  const dist = Math.abs(p1.x - p2.x);
  const back = p2.facing === 1 ? BTN.LEFT : BTN.RIGHT;
  const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;

  if (p1.state === 'ATTACK' && dist < 170000) {
    const low = p1.currentMove && (p1.currentMove.id === 'CR_LK' || p1.currentMove.id === 'CR_HK');
    return back | (low ? BTN.DOWN : 0);
  }
  if (p1.y < -40000 && dist < 140000 && p2.state === 'IDLE') return BTN.DOWN | BTN.HP;

  const c = engine.state.frame % 120;
  if (dist > 260000 && c < 45) return fwd;
  if (dist < 110000 && c === 60) return BTN.DOWN | BTN.LK;
  if (dist < 140000 && c === 90) return BTN.HP;
  return 0;
}

const STEP = 1000 / 60;
let last = performance.now();
let acc = 0;

function loop(now) {
  acc += Math.min(now - last, 100);
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    if (!paused || stepFrame) {
      engine.tick(getP1Input(), aiEnabled ? getAIInput() : getP2Input());
      stepFrame = false;
    }
  }
  renderer.render(engine);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
