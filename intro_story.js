// Mandatory 5-Panel Storybook Campaign Intro (Crimson-Gold Box Frame + Smooth Fade-In Story Text)
const INTRO_PANELS = Array.of(
  {
    text: 'Once upon a time, around two generations ago, there was a father and a son. This father was the Wielki Mistrz, the most feared individual in all of Poland. His son would grow up to be the Mistrz, the successor to the greatest of all time.',
  },
  {
    text: '45 years had gone by since his Father\'s passing, and his rule was unchallenged. He had grown an empire and sliced fear into enemies\' hearts. Poland was stronger than ever now.',
  },
  {
    text: 'But rumours spread across the land. It was told that the Mistrz was not the descendant of the Wielki Mistrz, but instead just an ordinary man with no bloodline. This led to many students and others breaking ties with him.',
  },
  {
    text: 'Eventually, the Mistrz was challenged in his own dojo. They came to strip the "old man" of his title. Whoever became the next Mistrz was now an act of violence.',
  },
  {
    text: 'Unluckily for them, the Mistrz was above all of them in technique. But the new generation was stronger than ever. If he wanted to keep his title, he must prove it.',
  }
);

const introStoryState = {
  seen: localStorage.getItem('mistrz_intro_seen') === 'true',
  panel: 0,
  fadeAlpha: 0,
};

function startCampaignIntro() {
  introStoryState.panel = 0;
  introStoryState.fadeAlpha = 0;
  menuState.screen = 'INTRO_STORY';
}

function finishCampaignIntro() {
  introStoryState.seen = true;
  localStorage.setItem('mistrz_intro_seen', 'true');
  menuState.screen = 'CAMPAIGN';
}

// Intercept entering Campaign for the first time (Mandatory) + [I] Replay on Campaign screen
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'INTRO_STORY') {
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (introStoryState.panel < INTRO_PANELS.length - 1) {
        introStoryState.panel++;
        introStoryState.fadeAlpha = 0;
        if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();
      } else {
        if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();
        finishCampaignIntro();
      }
    }
    return;
  }

  // Trigger mandatory intro the first time player selects CHOOSE ENEMY (CAMPAIGN)
  if (menuState.screen === 'TITLE' && menuState.titleIndex === 0 && !introStoryState.seen) {
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (typeof sfx !== 'undefined') sfx.sfxMenuSelect();
      startCampaignIntro();
      return;
    }
  }

  // Allow replaying the intro anytime from the Campaign screen with [I]
  if (menuState.screen === 'CAMPAIGN' && e.code === 'KeyI') {
    e.stopImmediatePropagation();
    startCampaignIntro();
  }
}, true);

// Render Centered Crimson-Gold Box Frame + Smooth Fade-In Story Text
const _origRenderIntroStory = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen === 'CAMPAIGN') {
    _origRenderIntroStory.call(this, engine);
    const { ctx } = this;
    ctx.save();
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'right';
    ctx.fillText('[I] REPLAY STORY INTRO', ctx.canvas.width - 42, 46);
    ctx.restore();
    return;
  }

  if (menuState.screen !== 'INTRO_STORY') {
    _origRenderIntroStory.call(this, engine);
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;

  introStoryState.fadeAlpha = Math.min(1, introStoryState.fadeAlpha + 0.045);

  ctx.save();
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, 0, w, h);

  ctx.globalAlpha = introStoryState.fadeAlpha;

  const boxW = 460;
  const boxH = 220;
  const bx = w / 2 - boxW / 2;
  const by = 52;

  const panelGrad = ctx.createLinearGradient(0, by, 0, by + boxH);
  panelGrad.addColorStop(0, '#1e1b4b');
  panelGrad.addColorStop(0.65, '#450a0a');
  panelGrad.addColorStop(1, '#7f1d1d');
  ctx.fillStyle = panelGrad;
  ctx.fillRect(bx, by, boxW, boxH);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(bx, by, boxW, boxH);

  drawIntroPanelArt(ctx, introStoryState.panel, bx, by, boxW, boxH, f);

  const current = INTRO_PANELS.at(introStoryState.panel);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '500 18px Georgia, serif';
  ctx.textAlign = 'center';

  const words = current.text.split(' ');
  const lines = Array.of('');
  for (const word of words) {
    const idx = lines.length - 1;
    const test = (lines.at(idx) + ' ' + word).trim();
    if (ctx.measureText(test).width > 680 && lines.at(idx).length > 0) {
      lines.push(word);
    } else {
      lines[idx] = test;
    }
  }

  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, by + boxH + 46 + i * 28);
  });

  for (let i = 0; i < INTRO_PANELS.length; i++) {
    ctx.fillStyle = i === introStoryState.panel ? '#facc15' : '#334155';
    ctx.beginPath();
    ctx.arc(w / 2 - 40 + i * 20, h - 46, i === introStoryState.panel ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('PRESS [SPACE] OR [ENTER] TO CONTINUE', w / 2, h - 20);

  ctx.restore();
};

function drawIntroPanelArt(ctx, panelIdx, bx, by, bw, bh, f) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.clip();

  const floorY = by + bh - 26;

  if (panelIdx === 0) {
    // PANEL 1: The Wielki Mistrz & Young Mistrz inside the Lantern-Lit Dojo
    const bg = ctx.createLinearGradient(0, by, 0, by + bh);
    bg.addColorStop(0, '#1c0a00');
    bg.addColorStop(0.6, '#451a03');
    bg.addColorStop(1, '#78350f');
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, bw, bh);

    // Shoji lattice & center scroll
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = bx + 30; x < bx + bw; x += 38) {
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, floorY); ctx.stroke();
    }
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(bx + bw * 0.5 - 26, by + 18, 52, 92);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + bw * 0.5 - 26, by + 18, 52, 92);

    // Warm lantern glow
    const glow = ctx.createRadialGradient(bx + bw * 0.5, by + 95, 10, bx + bw * 0.5, by + 95, 150);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bx, by, bw, bh);

    // Wooden floorboards
    ctx.fillStyle = '#290d06';
    ctx.fillRect(bx, floorY, bw, 26);

    // Wielki Mistrz (Tall Grandmaster in White & Gold Gi)
    const fx = bx + bw * 0.38;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(fx - 26, floorY - 122); ctx.lineTo(fx + 26, floorY - 122);
    ctx.lineTo(fx + 32, floorY); ctx.lineTo(fx - 32, floorY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#facc15'; // Gold Grandmaster Sash
    ctx.fillRect(fx - 28, floorY - 68, 56, 9);
    ctx.fillStyle = '#0f172a'; // Head & Long Beard
    ctx.beginPath(); ctx.arc(fx, floorY - 140, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx - 8, floorY - 126); ctx.lineTo(fx + 10, floorY - 126); ctx.lineTo(fx + 2, floorY - 96); ctx.closePath(); ctx.fill();

    // Young Mistrz kneeling/standing before him receiving the crimson headband
    const sx = bx + bw * 0.62;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(sx - 18, floorY - 82); ctx.lineTo(sx + 18, floorY - 82);
    ctx.lineTo(sx + 22, floorY); ctx.lineTo(sx - 22, floorY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(sx, floorY - 96, 14, 0, Math.PI * 2); ctx.fill();
    // Glowing Crimson Headband
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx - 14, floorY - 102, 28, 5);

  } else if (panelIdx === 1) {
    // PANEL 2: 45 Years of Peace — Tatra Mountain Peaks & Full Moon Meditation
    const sky = ctx.createLinearGradient(0, by, 0, by + bh);
    sky.addColorStop(0, '#020617');
    sky.addColorStop(0.65, '#1e1b4b');
    sky.addColorStop(1, '#312e81');
    ctx.fillStyle = sky;
    ctx.fillRect(bx, by, bw, bh);

    // Full Moon Halo
    const mx = bx + bw * 0.72;
    const my = by + 62;
    const mGlow = ctx.createRadialGradient(mx, my, 8, mx, my, 95);
    mGlow.addColorStop(0, 'rgba(254, 249, 195, 0.9)');
    mGlow.addColorStop(0.4, 'rgba(253, 224, 71, 0.25)');
    mGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = mGlow;
    ctx.beginPath(); ctx.arc(mx, my, 95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(mx, my, 28, 0, Math.PI * 2); ctx.fill();

    // Jagged Snow-Capped Tatra Peaks
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(bx, floorY + 26);
    ctx.lineTo(bx + 85, by + 85); ctx.lineTo(bx + 165, by + 145);
    ctx.lineTo(bx + 250, by + 68); ctx.lineTo(bx + 345, by + 135);
    ctx.lineTo(bx + bw, by + 95); ctx.lineTo(bx + bw, floorY + 26);
    ctx.closePath(); ctx.fill();

    // Snow caps
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(bx + 250, by + 68); ctx.lineTo(bx + 226, by + 96); ctx.lineTo(bx + 244, by + 90); ctx.lineTo(bx + 258, by + 100); ctx.lineTo(bx + 272, by + 92);
    ctx.closePath(); ctx.fill();

    // Foreground Cliff Crag & Meditating Mistrz
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(bx + 90, floorY + 26); ctx.lineTo(bx + bw * 0.45, by + 125); ctx.lineTo(bx + bw * 0.78, floorY + 26);
    ctx.closePath(); ctx.fill();

    const px = bx + bw * 0.45;
    const py = by + 125;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(px - 14, py - 32); ctx.lineTo(px + 14, py - 32); ctx.lineTo(px + 20, py); ctx.lineTo(px - 20, py); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.arc(px, py - 42, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(px - 8, py - 44); ctx.lineTo(px - 36, py - 40 + Math.sin(f * 0.15) * 4); ctx.stroke();

  } else if (panelIdx === 2) {
    // PANEL 3: Rumors Spread — Rainy Twilight Village & Challengers Turning Away
    const sky = ctx.createLinearGradient(0, by, 0, by + bh);
    sky.addColorStop(0, '#090d16');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(bx, by, bw, bh);

    // Slanted rain streaks
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 28; i++) {
      const rx = bx + ((i * 37 + f * 3) % bw);
      const ry = by + ((i * 29 + f * 7) % bh);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }

    ctx.fillStyle = '#050811';
    ctx.fillRect(bx, floorY, bw, 26);

    // Distinct Rival Silhouettes walking away into the mist (Kowal, Iska, Jaskółka)
    const rivals = Array.of(
      { x: 0.24, w: 38, h: 112, accent: '#f97316' }, // Broad Kowal
      { x: 0.44, w: 26, h: 96,  accent: '#ef4444' }, // Iska
      { x: 0.62, w: 24, h: 92,  accent: '#c084fc' }, // Jaskółka
      { x: 0.80, w: 30, h: 102, accent: '#38bdf8' }  // Kruk
    );
    for (const r of rivals) {
      const rx = bx + bw * r.x;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(rx - r.w / 2, floorY - r.h, r.w, r.h);
      ctx.beginPath(); ctx.arc(rx, floorY - r.h - 14, 13, 0, Math.PI * 2); ctx.fill();
      // Glowing eyes / sash glint
      ctx.fillStyle = r.accent;
      ctx.fillRect(rx - 7, floorY - r.h - 16, 4, 2.5);
      ctx.fillRect(rx + 3, floorY - r.h - 16, 4, 2.5);
    }

  } else if (panelIdx === 3) {
    // PANEL 4: Sacred Room Violated — Dojo Doors Flung Open in Crimson Light
    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx, by, bw, bh);

    // Blazing crimson doorway light cone
    const doorGlow = ctx.createRadialGradient(bx + bw * 0.5, floorY - 60, 10, bx + bw * 0.5, floorY - 60, 190);
    doorGlow.addColorStop(0, '#fca5a5');
    doorGlow.addColorStop(0.35, '#dc2626');
    doorGlow.addColorStop(1, '#090d16');
    ctx.fillStyle = doorGlow;
    ctx.fillRect(bx + 70, by + 20, bw - 140, floorY - by - 20);

    // Flung-open Shoji Doors angled on left and right
    ctx.fillStyle = '#1c0a00';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.fillRect(bx + 85, by + 24, 48, floorY - by - 24);
    ctx.strokeRect(bx + 85, by + 24, 48, floorY - by - 24);
    ctx.fillRect(bx + bw - 133, by + 24, 48, floorY - by - 24);
    ctx.strokeRect(bx + bw - 133, by + 24, 48, floorY - by - 24);

    // Dark challenger silhouette standing in the doorway
    const cx = bx + bw * 0.5;
    ctx.fillStyle = '#050811';
    ctx.beginPath();
    ctx.moveTo(cx - 22, floorY - 102); ctx.lineTo(cx + 22, floorY - 102);
    ctx.lineTo(cx + 28, floorY); ctx.lineTo(cx - 28, floorY);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, floorY - 118, 15, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#050811';
    ctx.fillRect(bx, floorY, bw, 26);

  } else {
    // PANEL 5: Mistrz Ready for Battle — Dramatic Close-Up & Rising Golden Embers
    const bg = ctx.createRadialGradient(bx + bw * 0.5, by + bh * 0.6, 15, bx + bw * 0.5, by + bh * 0.6, 220);
    bg.addColorStop(0, '#7f1d1d');
    bg.addColorStop(0.6, '#1e1b4b');
    bg.addColorStop(1, '#050811');
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, bw, bh);

    // Rising golden embers
    ctx.fillStyle = '#facc15';
    for (let i = 0; i < 18; i++) {
      const ex = bx + ((i * 53 + Math.sin(f * 0.05 + i) * 20) % bw);
      const ey = by + bh - ((f * 1.4 + i * 31) % bh);
      ctx.beginPath(); ctx.arc(ex, ey, (i % 2) + 1.5, 0, Math.PI * 2); ctx.fill();
    }

    // Heroic Silhouette of Mistrz tightening his crimson headband
    const mx = bx + bw * 0.5;
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(mx - 48, by + bh); ctx.lineTo(mx - 36, by + 115);
    ctx.lineTo(mx + 36, by + 115); ctx.lineTo(mx + 48, by + bh);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(mx, by + 88, 24, 0, Math.PI * 2); ctx.fill();

    // Glowing Determined Eyes + Flowing Crimson Headband
    ctx.fillStyle = '#facc15';
    ctx.fillRect(mx - 11, by + 84, 7, 3);
    ctx.fillRect(mx + 4, by + 84, 7, 3);

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(mx - 24, by + 74, 48, 8);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(mx - 22, by + 78);
    ctx.quadraticCurveTo(mx - 58, by + 72 + Math.sin(f * 0.18) * 10, mx - 92, by + 88 + Math.cos(f * 0.15) * 12);
    ctx.stroke();
  }

  // Ornate Golden Corner Brackets inside the frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.5;
  const c = 14;
  ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(bx + 4, by + 4, c, 4); ctx.fillRect(bx + 4, by + 4, 4, c);
  ctx.fillRect(bx + bw - 4 - c, by + 4, c, 4); ctx.fillRect(bx + bw - 8, by + 4, 4, c);
  ctx.fillRect(bx + 4, by + bh - 8, c, 4); ctx.fillRect(bx + 4, by + bh - 4 - c, 4, c);
  ctx.fillRect(bx + bw - 4 - c, by + bh - 8, c, 4); ctx.fillRect(bx + bw - 8, by + bh - 4 - c, 4, c);

  ctx.restore();
}
