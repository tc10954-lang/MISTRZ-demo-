// Dynamic Enemy Rival Speech Bubbles & Combat Triggers
const ENEMY_LINES = {
  intro: Array.of(
    'So they call you the Mistrz...',
    'Never bite the hand that feeds me, they say...',
    'Just because you taught me doesn\'t mean you know me!',
    'It would be FRESH meat, but you\'re old as a rock...'
  ),
  p1_75: Array.of('Ha! Not smiling now, you old man!'),
  p2_75: Array.of('Lucky hit. You can\'t be talking.'),
  p1_50: Array.of('Go back to your crib, donkey!'),
  p2_50: Array.of('It was a warm-up. Nothing more, nothing less.'),
  p1_25: Array.of('Ah, the beauty. To see the Mistrz crumble.'),
  p2_25: Array.of('You don\'t have the guts to finish me off, coward.'),
  combo: Array.of('Can you see me now?'),
  blockedHeavy: Array.of('It\'s like throwing a potato at a battleship!'),
  superMax: Array.of('Ladies and gentlemen, thank you for coming!'),
  turtling: Array.of('As boring as your speeches. Predictable.'),
  win: Array.of(
    'Now the student becomes the master.',
    'Who\'s the Mistrz now, you pig?'
  ),
  loseDominant: Array.of('You vile animal. I wasn\'t warmed up.'),
  loseNormal: Array.of('HA! It does not matter. I am the new Mistrz, whether I won or not.'),
};

const dialogueState = {
  text: '',
  timer: 0,
  triggered: new Set(),
  p1BlockStreak: 0,
  lastComboAnnounced: 0,
};

function triggerEnemyLine(category, duration = 180, allowRepeat = false) {
  if (!allowRepeat && dialogueState.triggered.has(category)) return;
  const pool = ENEMY_LINES[category];
  if (!pool || pool.length === 0) return;

  dialogueState.triggered.add(category);
  dialogueState.text = pool[Math.floor(Math.random() * pool.length)];
  dialogueState.timer = duration;
}

const _origReset = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origReset.call(this);
  dialogueState.text = '';
  dialogueState.timer = 0;
  dialogueState.triggered.clear();
  dialogueState.p1BlockStreak = 0;
  dialogueState.lastComboAnnounced = 0;
};

const _origTick = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  const prevP2Super = this.state.fighters[1].superMeter;
  const prevRoundOver = this.state.roundOver;

  _origTick.call(this, p1Btns, p2Btns);

  const [p1, p2] = this.state.fighters;
  if (dialogueState.timer > 0) dialogueState.timer--;

  // 1. Match Start Intro
  if (this.state.frame === 15) {
    triggerEnemyLine('intro', 190);
  }

  // 2. Health Milestones (75%, 50%, 25%)
  if (p1.hp <= p1.maxHp * 0.75 && p1.hp > 0) triggerEnemyLine('p1_75', 175);
  if (p2.hp <= p2.maxHp * 0.75 && p2.hp > 0) triggerEnemyLine('p2_75', 175);
  if (p1.hp <= p1.maxHp * 0.50 && p1.hp > 0) triggerEnemyLine('p1_50', 175);
  if (p2.hp <= p2.maxHp * 0.50 && p2.hp > 0) triggerEnemyLine('p2_50', 175);
  if (p1.hp <= p1.maxHp * 0.25 && p1.hp > 0) triggerEnemyLine('p1_25', 185);
  if (p2.hp <= p2.maxHp * 0.25 && p2.hp > 0) triggerEnemyLine('p2_25', 185);

  // 3. Enemy 3+ Hit Combo
  if (p1.comboCount >= 3 && dialogueState.lastComboAnnounced < p1.comboCount) {
    dialogueState.lastComboAnnounced = p1.comboCount;
    triggerEnemyLine('combo', 150, true);
  } else if (p1.comboCount === 0) {
    dialogueState.lastComboAnnounced = 0;
  }

  // 4. Enemy Super Meter Reaches 100%
  if (prevP2Super < 1000 && p2.superMeter >= 1000) {
    triggerEnemyLine('superMax', 165);
  }

  // 5. Player Turtling (Holding Block for 3.5+ continuous seconds)
  if ((p1Btns & BTN.BLOCK) !== 0) {
    dialogueState.p1BlockStreak++;
    if (dialogueState.p1BlockStreak === 210) {
      triggerEnemyLine('turtling', 165);
    }
  } else {
    dialogueState.p1BlockStreak = 0;
  }

  // 6. Round Over Victory / Defeat Quotes (Almost unanimous loss if P1 still has >= 85% HP)
  if (!prevRoundOver && this.state.roundOver) {
    if (p1.hp <= 0) {
      triggerEnemyLine('win', 420);
    } else if (p1.hp >= p1.maxHp * 0.85) {
      triggerEnemyLine('loseDominant', 420);
    } else {
      triggerEnemyLine('loseNormal', 420);
    }
  }
};

// Enemy mocks you when blocking your Heavy or Special
const _origHitForDialogue = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const prevState = def.state;
  _origHitForDialogue.call(this, atk, def, hb, sx, sy);
  if (def.index === 1 && prevState !== 'BLOCKSTUN' && def.state === 'BLOCKSTUN' && hb.damage >= 70) {
    if (Math.random() < 0.55) triggerEnemyLine('blockedHeavy', 140, true);
  }
};

// Render Comic Speech Bubble Above Enemy's Head
const _origRenderDialogue = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderDialogue.call(this, engine);
  if (dialogueState.timer <= 0 || !dialogueState.text) return;

  const { ctx } = this;
  const state = engine.state;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const [p1, p2] = state.fighters;

  const midX = toPixels((p1.x + p2.x) / 2);
  const camX = w / 2 - midX * 0.65;
  const floorY = h - 88;
  const enemyX = camX + toPixels(p2.x);
  const enemyTopY = floorY + toPixels(p2.y) - 165;

  // Word-wrap cleanly up to 3 lines so longer quotes fit comfortably
  const words = dialogueState.text.split(' ');
  const lines = Array.of('');
  for (const word of words) {
    const idx = lines.length - 1;
    if ((lines[idx] + ' ' + word).trim().length > 30 && lines.length < 3) {
      lines.push(word);
    } else {
      lines[idx] = (lines[idx] + ' ' + word).trim();
    }
  }

  ctx.save();
  ctx.font = 'bold 13px system-ui, sans-serif';
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const boxW = textW + 26;
  const boxH = lines.length * 18 + 16;

  const bx = clamp(enemyX - boxW / 2, 16, w - boxW - 16);
  const by = Math.max(85, enemyTopY - boxH - 12);
  ctx.globalAlpha = Math.min(1, dialogueState.timer / 20);

  ctx.fillStyle = '#fefce8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 10);
  ctx.fill();
  ctx.stroke();

  const tailX = clamp(enemyX, bx + 16, bx + boxW - 16);
  ctx.beginPath();
  ctx.moveTo(tailX - 7, by + boxH);
  ctx.lineTo(tailX, by + boxH + 10);
  ctx.lineTo(tailX + 7, by + boxH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  lines.forEach((line, i) => {
    ctx.fillText(line, bx + boxW / 2, by + 20 + i * 18);
  });

  ctx.restore();
};
