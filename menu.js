// Night-Dojo Main Menu, Campaign Ladder ("Choose Enemy"), and Settings Screen
const MENU_CHALLENGERS = Array.of(
  {
    id: 'ZOFIA',
    rank: 'CHALLENGER I',
    name: 'ZOFIA',
    title: 'The Crimson Rebel',
    style: 'High-Speed Rushdown & Axe Kicks',
    bio: 'Your former top student. Cocky, relentless, and determined to prove the old master belongs in retirement.',
    unlocked: true,
    color: '#dc2626',
    accent: '#facc15',
  },
  {
    id: 'BORYS',
    rank: 'CHALLENGER II',
    name: 'BORYS',
    title: 'The Silesian Anvil',
    style: 'Heavy Power & Unbreakable Guard',
    bio: 'A towering forge-master whose fists hit like falling hammers. Coming in next update.',
    unlocked: false,
    color: '#475569',
    accent: '#fb923c',
  },
  {
    id: 'KASIA',
    rank: 'CHALLENGER III',
    name: 'KASIA',
    title: 'The Night Swallow',
    style: 'Acrobatic Aerials & Dive Kicks',
    bio: 'Strikes from above before your feet leave the floorboards. Coming in next update.',
    unlocked: false,
    color: '#7c3aed',
    accent: '#38bdf8',
  },
  {
    id: 'KAZIMIERZ',
    rank: 'CHALLENGER IV',
    name: 'KAZIMIERZ',
    title: 'The Old Crow',
    style: 'Dirty Street Feints & Counters',
    bio: 'An exiled rival who cares nothing for honor—only taking the Mistrz title. Coming in next update.',
    unlocked: false,
    color: '#1e293b',
    accent: '#a3e635',
  },
  {
    id: 'WANDA',
    rank: 'CHALLENGER V',
    name: 'WANDA',
    title: 'Tatra Storm',
    style: 'Long-Range Ki Waves & Zoning',
    bio: 'Trained in the freezing mountain peaks to master pure spirit energy. Coming in next update.',
    unlocked: false,
    color: '#0284c7',
    accent: '#fef08a',
  },
  {
    id: 'SHADOW',
    rank: 'FINAL TRIAL',
    name: 'CIEŃ MISTRZA',
    title: 'Phantom of the Dojo',
    style: 'Mirrors Your Own Mastery',
    bio: 'Only when all five challengers fall does the true test of Mistrz awaken. Coming in next update.',
    unlocked: false,
    color: '#090d16',
    accent: '#ef4444',
  }
);

const menuState = {
  screen: 'TITLE', // 'TITLE' | 'CAMPAIGN' | 'SETTINGS' | 'PLAYING'
  titleIndex: 0,
  enemyIndex: 0,
  settingIndex: 0,
  dialogueEnabled: true,
  flashNotice: '',
  flashTimer: 0,
};

// Intercept dialogue if toggled off in Settings
const _origTriggerLineMenu = triggerEnemyLine;
triggerEnemyLine = function (category, duration = 180, allowRepeat = false) {
  if (!menuState.dialogueEnabled) return;
  _origTriggerLineMenu(category, duration, allowRepeat);
};

// Pause gameplay simulation while in the Menu
const _origTickMenu = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  if (menuState.screen !== 'PLAYING') {
    this.state.frame++;
    if (menuState.flashTimer > 0) menuState.flashTimer--;
    return;
  }
  _origTickMenu.call(this, p1Btns, p2Btns);
};

// Menu Keyboard Navigation + Click Support
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'PLAYING') {
    if (e.code === 'Escape' || e.code === 'KeyM') {
      menuState.screen = 'TITLE';
    }
    return;
  }

  if (e.code === 'Escape' || e.code === 'Backspace') {
    if (menuState.screen !== 'TITLE') menuState.screen = 'TITLE';
    return;
  }

  if (menuState.screen === 'TITLE') {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') menuState.titleIndex = (menuState.titleIndex + 2) % 3;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') menuState.titleIndex = (menuState.titleIndex + 1) % 3;
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      if (menuState.titleIndex === 0) menuState.screen = 'CAMPAIGN';
      else if (menuState.titleIndex === 1) menuState.screen = 'SETTINGS';
      else {
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
  } else if (menuState.screen === 'CAMPAIGN') {
    const len = MENU_CHALLENGERS.length;
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') menuState.enemyIndex = (menuState.enemyIndex + len - 1) % len;
    if (e.code === 'KeyD' || e.code === 'ArrowRight') menuState.enemyIndex = (menuState.enemyIndex + 1) % len;
    if (e.code === 'KeyW' || e.code === 'ArrowUp') menuState.enemyIndex = (menuState.enemyIndex + len - 3) % len;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') menuState.enemyIndex = (menuState.enemyIndex + 3) % len;
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      const chosen = MENU_CHALLENGERS[menuState.enemyIndex];
      if (chosen.unlocked) {
        engine.reset();
        menuState.screen = 'PLAYING';
      } else {
        menuState.flashNotice = `${chosen.name} IS LOCKED — COMING IN FUTURE UPDATE!`;
        menuState.flashTimer = 110;
      }
    }
  } else if (menuState.screen === 'SETTINGS') {
    if (e.code === 'KeyW' || e.code === 'ArrowUp') menuState.settingIndex = (menuState.settingIndex + 4) % 5;
    if (e.code === 'KeyS' || e.code === 'ArrowDown') menuState.settingIndex = (menuState.settingIndex + 1) % 5;
    const change = e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'ArrowLeft';
    if (change) {
      if (menuState.settingIndex === 0) aiDifficulty = (aiDifficulty % 3) + 1;
      if (menuState.settingIndex === 1) menuState.dialogueEnabled = !menuState.dialogueEnabled;
      if (menuState.settingIndex === 2) renderer.showHitboxes = !renderer.showHitboxes;
      if (menuState.settingIndex === 3) aiEnabled = !aiEnabled;
      if (menuState.settingIndex === 4) menuState.screen = 'TITLE';
    }
  }
});
// Hook Renderer to draw the Night-Dojo Menu Screens when not in active combat
const _origRenderMenu = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen === 'PLAYING') {
    _origRenderMenu.call(this, engine);
    // Small corner hint to return to Menu
    const { ctx } = this;
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('[ESC / M] MENU', 36, 92);
    ctx.restore();
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;

  // Reuse the atmospheric night-dojo background & full moon
  this.drawStage(f, w / 2, h - 75, w, h, 560);

  // Dark vignette overlay so menu typography pops cleanly
  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 22, 0.74)';
  ctx.fillRect(0, 0, w, h);

  if (menuState.screen === 'TITLE') {
    drawTitleScreen(ctx, w, h, f);
  } else if (menuState.screen === 'CAMPAIGN') {
    drawCampaignScreen(ctx, w, h, f);
  } else if (menuState.screen === 'SETTINGS') {
    drawSettingsScreen(ctx, w, h);
  }

  ctx.restore();
};

function drawMistrzLogo(ctx, cx, cy, f) {
  ctx.save();
  ctx.translate(cx, cy);
  const pulse = Math.sin(f * 0.06) * 3;

  // Outer golden-crimson emblem ring
  const glow = ctx.createRadialGradient(0, 0, 15, 0, 0, 95);
  glow.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
  glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 95 + pulse, 0, Math.PI * 2);
  ctx.fill();

  // Stylized Martial Wings (Polish White & Crimson motif)
  for (const side of Array.of(-1, 1)) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(34, -8);
    ctx.lineTo(135, -34);
    ctx.lineTo(112, -8);
    ctx.lineTo(148, 4);
    ctx.lineTo(104, 18);
    ctx.lineTo(34, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Center Shield Diamond
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.lineTo(48, 0);
  ctx.lineTo(0, 56);
  ctx.lineTo(-48, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stylized Clenched Martial Fist inside emblem
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -22, 36, 30, 6);
  ctx.fill();
  ctx.stroke();
  // Knuckle ridges & thumb
  for (let i = -9; i <= 9; i += 9) {
    ctx.beginPath();
    ctx.moveTo(i, -22);
    ctx.lineTo(i, -8);
    ctx.stroke();
  }
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-14, 11, 28, 10);

  // Main "MISTRZ" Title Banner
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#090d16';
  ctx.fillText('MISTRZ', 4, 108);
  const titleGrad = ctx.createLinearGradient(0, 62, 0, 112);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#facc15');
  titleGrad.addColorStop(1, '#ef4444');
  ctx.fillStyle = titleGrad;
  ctx.fillText('MISTRZ', 0, 104);

  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('THE WAY OF THE IRON FIST', 0, 126);
  ctx.restore();
}

function drawTitleScreen(ctx, w, h, f) {
  drawMistrzLogo(ctx, w / 2, 130, f);

  const items = Array.of(
    { label: 'CHOOSE ENEMY  (CAMPAIGN)', sub: 'Prove who truly holds the title of Mistrz' },
    { label: 'SETTINGS', sub: 'Difficulty, Rival Dialogue & Hitbox X-Ray' },
    { label: 'QUICK SPARRING', sub: 'Jump straight into the dojo against Zofia' }
  );

  items.forEach((item, idx) => {
    const selected = menuState.titleIndex === idx;
    const bw = 420;
    const bh = 58;
    const bx = w / 2 - bw / 2;
    const by = 290 + idx * 72;

    ctx.fillStyle = selected ? 'rgba(220, 38, 38, 0.9)' : 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = selected ? '#facc15' : '#334155';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillStyle = selected ? '#ffffff' : '#e2e8f0';
    ctx.fillText(selected ? `▶  ${item.label}  ◀` : item.label, w / 2, by + 26);

    ctx.font = '12px monospace';
    ctx.fillStyle = selected ? '#fef08a' : '#94a3b8';
    ctx.fillText(item.sub, w / 2, by + 45);
  });

  ctx.textAlign = 'center';
  ctx.font = '12px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('USE [W / S] OR ARROWS TO SELECT  •  PRESS [ENTER] OR [SPACE] TO CONFIRM', w / 2, h - 22);
}

function drawCampaignScreen(ctx, w, h, f) {
  ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('ROAD TO MISTRZ — CHOOSE YOUR OPPONENT', w / 2, 48);

  const cols = 3;
  const cardW = 285;
  const cardH = 152;
  const gapX = 24;
  const gapY = 20;
  const startX = (w - (cols * cardW + (cols - 1) * gapX)) / 2;
  const startY = 74;

  MENU_CHALLENGERS.forEach((c, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);
    const sel = menuState.enemyIndex === idx;

    ctx.fillStyle = sel ? 'rgba(30, 41, 59, 0.96)' : 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = sel ? '#facc15' : (c.unlocked ? '#ef4444' : '#334155');
    ctx.lineWidth = sel ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 10);
    ctx.fill();
    ctx.stroke();

    // Rank & Lock Status Pill
    ctx.textAlign = 'left';
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = c.unlocked ? '#4ade80' : '#94a3b8';
    ctx.fillText(c.unlocked ? `● ${c.rank} (READY)` : `🔒 ${c.rank} (LOCKED)`, x + 14, y + 22);

    // Challenger Name & Title
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.fillStyle = c.unlocked ? '#ffffff' : '#64748b';
    ctx.fillText(c.name, x + 14, y + 50);

    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillStyle = c.unlocked ? '#facc15' : '#64748b';
    ctx.fillText(`"${c.title}"`, x + 14, y + 70);

    // Fighting Style
    ctx.font = '11px monospace';
    ctx.fillStyle = c.unlocked ? '#38bdf8' : '#475569';
    ctx.fillText(c.style, x + 14, y + 92);

    // Short Bio (2 lines max)
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = c.unlocked ? '#cbd5e1' : '#64748b';
    const mid = Math.floor(c.bio.length / 2);
    const splitAt = c.bio.indexOf(' ', mid);
    ctx.fillText(c.bio.slice(0, splitAt), x + 14, y + 115);
    ctx.fillText(c.bio.slice(splitAt + 1), x + 14, y + 132);
  });

  // Bottom Status / Locked Notice Banner
  ctx.textAlign = 'center';
  if (menuState.flashTimer > 0) {
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#f87171';
    ctx.fillText(menuState.flashNotice, w / 2, h - 48);
  }
  ctx.font = '12px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('[WASD / ARROWS] BROWSE CHALLENGERS  •  [ENTER] FIGHT  •  [ESC] BACK TO MENU', w / 2, h - 22);
}

function drawSettingsScreen(ctx, w, h) {
  ctx.textAlign = 'center';
  ctx.font = '900 32px system-ui, sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('DOJO SETTINGS', w / 2, 68);

  const diffNames = Array.of('', 'EASY (SPARRING)', 'MEDIUM (ARCADE)', 'HARD (MASTER)');
  const rows = Array.of(
    { name: 'AI DIFFICULTY', val: diffNames[aiDifficulty] },
    { name: 'RIVAL SPEECH BUBBLES', val: menuState.dialogueEnabled ? 'ON' : 'OFF' },
    { name: 'HITBOX X-RAY OVERLAY', val: renderer.showHitboxes ? 'ON' : 'OFF' },
    { name: 'OPPONENT CONTROL', val: aiEnabled ? 'CPU RIVAL' : '2P LOCAL KEYBOARD' },
    { name: 'SAVE & RETURN TO MENU', val: '→' }
  );

  rows.forEach((r, idx) => {
    const sel = menuState.settingIndex === idx;
    const bw = 520;
    const bh = 54;
    const bx = w / 2 - bw / 2;
    const by = 115 + idx * 68;

    ctx.fillStyle = sel ? 'rgba(30, 41, 59, 0.96)' : 'rgba(15, 23, 42, 0.82)';
    ctx.strokeStyle = sel ? '#facc15' : '#334155';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = sel ? '#ffffff' : '#cbd5e1';
    ctx.fillText(r.name, bx + 22, by + 33);

    ctx.textAlign = 'right';
    ctx.fillStyle = sel ? '#facc15' : '#38bdf8';
    ctx.fillText(sel ? `◀  ${r.val}  ▶` : r.val, bx + bw - 22, by + 33);
  });

  // Rename Player 1 to "MISTRZ" on the HUD and Victory Banner
const _origResetName = GameEngine.prototype.reset;
GameEngine.prototype.reset = function () {
  _origResetName.call(this);
  this.state.fighters[0].name = 'MISTRZ';
};
engine.state.fighters[0].name = 'MISTRZ';


  ctx.textAlign = 'center';
  ctx.font = '12px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('[W / S] NAVIGATE  •  [A / D / ENTER] CHANGE SETTING  •  [ESC] BACK TO MENU', w / 2, h - 24);
}

// Night-Dojo Pause Overlay (PLAY / RESTART / RETURN TO MENU)
let pauseIndex = 0;

window.addEventListener('keydown', (e) => {
  if (menuState.screen !== 'PLAYING') return;

  // Esc toggles Pause menu cleanly during gameplay
  if (e.code === 'Escape') {
    e.stopImmediatePropagation();
    paused = !paused;
    pauseIndex = 0;
    return;
  }

  if (e.code === 'KeyP') {
    pauseIndex = 0;
    return;
  }

  if (!paused) return;

  if (e.code === 'KeyW' || e.code === 'ArrowUp') {
    pauseIndex = (pauseIndex + 2) % 3;
  } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
    pauseIndex = (pauseIndex + 1) % 3;
  } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
    e.preventDefault();
    if (pauseIndex === 0) {
      paused = false; // PLAY
    } else if (pauseIndex === 1) {
      engine.reset(); // RESTART
      paused = false;
    } else {
      paused = false; // RETURN TO MENU
      menuState.screen = 'TITLE';
    }
  }
}, true);

// Draw Pause Overlay on top of the frozen match
const _origRenderPause = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderPause.call(this, engine);
  if (menuState.screen !== 'PLAYING' || !paused) return;

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.save();
  ctx.fillStyle = 'rgba(5, 8, 22, 0.78)';
  ctx.fillRect(0, 0, w, h);

  // Center Dojo Panel
  const pw = 380;
  const ph = 290;
  const px = w / 2 - pw / 2;
  const py = h / 2 - ph / 2;

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#facc15';
  ctx.fillText('MATCH PAUSED', w / 2, py + 48);

  const options = Array.of('PLAY', 'RESTART', 'RETURN TO MENU');
  options.forEach((label, idx) => {
    const sel = pauseIndex === idx;
    const bw = 300;
    const bh = 48;
    const bx = w / 2 - bw / 2;
    const by = py + 76 + idx * 62;

    ctx.fillStyle = sel ? '#dc2626' : '#1e293b';
    ctx.strokeStyle = sel ? '#facc15' : '#475569';
    ctx.lineWidth = sel ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillStyle = sel ? '#ffffff' : '#cbd5e1';
    ctx.fillText(sel ? `▶  ${label}  ◀` : label, w / 2, by + 30);
  });

  ctx.restore();
};
