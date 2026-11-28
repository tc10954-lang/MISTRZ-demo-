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

  const floorY = by + bh - 24;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(bx, floorY, bw, 24);

  if (panelIdx === 0) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(bx + bw * 0.5, by + 65, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx + bw * 0.36 - 22, floorY - 125, 44, 125);
    ctx.beginPath();
    ctx.arc(bx + bw * 0.36, floorY - 142, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillRect(bx + bw * 0.62 - 16, floorY - 88, 32, 88);
    ctx.beginPath();
    ctx.arc(bx + bw * 0.62, floorY - 102, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (panelIdx === 1) {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(bx + bw * 0.72, by + 58, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(bx + 60, floorY);
    ctx.lineTo(bx + bw * 0.5, by + 115);
    ctx.lineTo(bx + bw - 60, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx + bw * 0.5, by + 95, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(bx + bw * 0.5 - 14, by + 105, 28, 14);
  } else if (panelIdx === 2) {
    const xs = Array.of(0.24, 0.42, 0.58, 0.76);
    ctx.fillStyle = '#090d16';
    for (const rx of xs) {
      ctx.fillRect(bx + bw * rx - 14, floorY - 95, 28, 95);
      ctx.beginPath();
      ctx.arc(bx + bw * rx, floorY - 110, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (panelIdx === 3) {
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(bx + bw * 0.35, by + 35, bw * 0.3, floorY - (by + 35));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx + bw * 0.5 - 18, floorY - 105, 36, 105);
    ctx.beginPath();
    ctx.arc(bx + bw * 0.5, floorY - 120, 15, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const mx = bx + bw * 0.5;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(mx - 20, floorY - 110, 40, 110);
    ctx.beginPath();
    ctx.arc(mx, floorY - 128, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mx - 14, floorY - 132);
    ctx.lineTo(mx - 54, floorY - 124 + Math.sin(f * 0.2) * 6);
    ctx.stroke();
  }

  ctx.restore();
}
