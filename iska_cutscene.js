// Challenger I: ISKA — Sacred Night Dojo Intro Cutscene with Shaky Rage Typography
const ISKA_CUTSCENE = Array.of(
  {
    speaker: 'ISKA',
    shake: 1.6, // Shaky angry letters
    text: 'MISTRZ! I WILL NOT TAKE THIS DISRESPECT ANYMORE!',
  },
  {
    speaker: 'MISTRZ',
    shake: 0,
    text: 'Iska, please relax. You are in the sacred room of the Wielki Mistrz, my father.',
  },
  {
    speaker: 'ISKA',
    shake: 2.8, // Even more shaky, yet crisp & readable!
    text: 'I DON\'T CARE ABOUT YOUR FATHER! FIGHT ME, NOW! I CANNOT STAND BEING JUST A MERE STUDENT OF YOURS! I AM BETTER THAN ANYTHING YOU COULD\'VE IMAGINED!',
  },
  {
    speaker: 'MISTRZ',
    shake: 0,
    text: 'Módl się do Boga, I wish you a better future. But if you wish for a battle, you will be lended one.',
  }
);

const iskaCutsceneState = {
  step: 0,
  charIndex: 0,
};

function startIskaCutscene() {
  activeEnemyId = 'ISKA';
  iskaCutsceneState.step = 0;
  iskaCutsceneState.charIndex = 0;
  menuState.screen = 'ISKA_CUTSCENE';
}

// Intercept Campaign Selection & Cutscene Controls
window.addEventListener('keydown', (e) => {
  if (menuState.screen === 'ISKA_CUTSCENE') {
    if (e.code === 'Escape') {
      e.stopImmediatePropagation();
      engine.reset();
      menuState.screen = 'PLAYING';
      return;
    }
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      e.stopImmediatePropagation();
      const line = ISKA_CUTSCENE.at(iskaCutsceneState.step);
      if (iskaCutsceneState.charIndex < line.text.length) {
        iskaCutsceneState.charIndex = line.text.length;
      } else if (iskaCutsceneState.step < ISKA_CUTSCENE.length - 1) {
        iskaCutsceneState.step++;
        iskaCutsceneState.charIndex = 0;
      } else {
        engine.reset();
        menuState.screen = 'PLAYING';
      }
    }
    return;
  }

  if (menuState.screen === 'CAMPAIGN' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU')) {
    const chosen = MENU_CHALLENGERS.at(menuState.enemyIndex);
    if (chosen && chosen.id === 'ISKA' && chosen.unlocked) {
      e.preventDefault();
      e.stopImmediatePropagation();
      startIskaCutscene();
    }
  }
}, true);

// Redirect Frame-1 Campaign Start on Iska so her Cutscene always plays first
const _origTickIskaCutscene = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  if (
    menuState.screen === 'PLAYING' &&
    this.state.frame === 1 &&
    MENU_CHALLENGERS.at(menuState.enemyIndex) &&
    MENU_CHALLENGERS.at(menuState.enemyIndex).id === 'ISKA' &&
    menuState.titleIndex === 0 // Launched from Choose Enemy (Campaign)
  ) {
    startIskaCutscene();
    return;
  }
  _origTickIskaCutscene.call(this, p1Btns, p2Btns);
};

// Render Shaky Rage Text Character-by-Character (Word-Wrapped Cleanly)
function drawShakyWrappedText(ctx, text, startX, startY, maxWidth, lineHeight, shakeAmt, frame) {
  const words = text.split(' ');
  const lines = Array.of('');
  for (const w of words) {
    const idx = lines.length - 1;
    const test = (lines.at(idx) + ' ' + w).trim();
    if (ctx.measureText(test).width > maxWidth && lines.at(idx).length > 0) {
      lines.push(w);
    } else {
      lines[idx] = test;
    }
  }

  lines.forEach((line, rowIdx) => {
    let cursorX = startX;
    const baseY = startY + rowIdx * lineHeight;
    for (let i = 0; i < line.length; i++) {
      const ch = line.charAt(i);
      const ox = shakeAmt > 0 ? Math.sin(frame * 1.7 + i * 2.3 + rowIdx) * shakeAmt : 0;
      const oy = shakeAmt > 0 ? Math.cos(frame * 2.1 + i * 1.9 + rowIdx) * shakeAmt : 0;
      ctx.fillText(ch, cursorX + ox, baseY + oy);
      cursorX += ctx.measureText(ch).width;
    }
  });
}

// Render the Sacred Night Dojo Cutscene
const _prevRenderIskaCutscene = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  if (menuState.screen !== 'ISKA_CUTSCENE') {
    _prevRenderIskaCutscene.call(this, engine);
    return;
  }

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const f = engine.state.frame;
  const floorY = h - 138;

  const current = ISKA_CUTSCENE.at(iskaCutsceneState.step);
  if (f % 2 === 0 && iskaCutsceneState.charIndex < current.text.length) {
    iskaCutsceneState.charIndex++;
  }

  ctx.save();
  // Sacred Night Dojo Background with the "MISTRZ" Scroll
  this.drawStage(f, w / 2, floorY, w, h, 560);

  // MISTRZ standing calmly before his father's scroll
  const mDummy = Object.assign({}, engine.state.fighters.at(0), {
    name: 'MISTRZ', x: toFixed(-145), y: 0, facing: 1, state: 'IDLE', superMeter: 0,
  });
  this.drawFighter(mDummy, f, w / 2, floorY);

  // ISKA storming in from the right (slides in during first 20 frames!)
  const slideX = Math.max(155, 360 - f * 11);
  const iDummy = Object.assign({}, engine.state.fighters.at(1), {
    name: 'ISKA', x: toFixed(slideX), y: 0, facing: -1, state: 'IDLE', superMeter: 0,
    color: '#dc2626', accent: '#facc15',
  });
  this.drawFighter(iDummy, f, w / 2, floorY);

  // Cinematic Dialogue Box (Slightly taller to fit Iska's 3-line outburst comfortably)
  const boxY = h - 132;
  const boxH = 114;
  ctx.fillStyle = 'rgba(5, 8, 22, 0.93)';
  ctx.fillRect(36, boxY, w - 72, boxH);
  ctx.strokeStyle = current.speaker === 'ISKA' ? '#ef4444' : '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, boxY, w - 72, boxH);

  // Speaker Nameplate
  ctx.fillStyle = current.speaker === 'ISKA' ? '#f87171' : '#facc15';
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(current.speaker, 58, boxY + 26);

  // Typewriter + Shaky Text Rendering
  ctx.fillStyle = current.shake > 0 ? '#fee2e2' : '#f8fafc';
  ctx.font = current.shake > 0 ? 'bold 14px system-ui, sans-serif' : '15px system-ui, sans-serif';
  const shown = current.text.slice(0, iskaCutsceneState.charIndex);
  drawShakyWrappedText(ctx, shown, 58, boxY + 50, w - 120, 20, current.shake, f);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('[SPACE / ENTER] CONTINUE   •   [ESC] SKIP', w - 54, boxY + boxH - 10);

  ctx.restore();
};
