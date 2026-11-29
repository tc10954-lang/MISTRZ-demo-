// Secret Passcode ("0456") Developer Warp & Cutscene Selector
const WARP_CODE = '0456';
const warpState = {
  open: false,
  prompting: false,
  typed: '',
  buffer: '',
  selectedIndex: 0,
  errorShake: 0,
};

function getWarpDestinations() {
  return Array.of(
    { label: 'FIGHT: Challenger I — ISKA', tag: 'BATTLE', action: () => warpToBattle('ISKA') },
    { label: 'FIGHT: Challenger II — KOWAL', tag: 'BATTLE', action: () => warpToBattle('KOWAL') },
    { label: 'FIGHT: Challenger III — JASKÓŁKA', tag: 'BATTLE', action: () => warpToBattle('JASKOLKA') },
    { label: 'FIGHT: Challenger IV — KRUK', tag: 'BATTLE', action: () => warpToBattle('KRUK') },
    { label: 'CUTSCENE: Opening Story Intro', tag: 'SCENE', action: () => warpToOpeningScene() },
    { label: 'CUTSCENE: Iska Pre-Fight Intro', tag: 'SCENE', action: () => warpToIskaScene() },
    { label: 'CUTSCENE: Kowal Sunset Cliffside', tag: 'SCENE', action: () => warpToKowalScene() },
    { label: 'CUTSCENE: Kruk Ulica Diabła Intro', tag: 'SCENE', action: () => warpToKrukIntro() },
    { label: 'CUTSCENE: Kruk Ulica Diabła Kill Outro', tag: 'SCENE', action: () => warpToKrukOutro() },
    { label: 'DEV: Set Enemy to 1 HP (One-Hit KO)', tag: 'CHEAT', action: () => warpEnemyOneHP() }
  );
}

function warpToBattle(id) {
  warpState.open = false;
  activeEnemyId = id;
  if (typeof MENU_CHALLENGERS !== 'undefined') {
    const idx = MENU_CHALLENGERS.findIndex((c) => c.id === id);
    if (idx >= 0) {
      MENU_CHALLENGERS[idx].unlocked = true;
      menuState.enemyIndex = idx;
    }
  }
  if (typeof krukScene !== 'undefined') {
    krukScene.mode = 'NONE';
    krukScene.outroTriggered = true;
  }
  if (typeof krukNeedsIntro !== 'undefined') krukNeedsIntro = false;
  engine.reset();
  menuState.screen = 'PLAYING';
}

function warpToOpeningScene() {
  warpState.open = false;
  if (typeof startIntroStory === 'function') startIntroStory();
  else if (typeof introStoryState !== 'undefined') { introStoryState.step = 0; introStoryState.charIndex = 0; menuState.screen = 'INTRO_STORY'; }
  else warpToBattle('ISKA');
}

function warpToIskaScene() {
  warpState.open = false;
  activeEnemyId = 'ISKA';
  if (typeof startIskaCutscene === 'function') startIskaCutscene();
  else if (typeof iskaCutscene !== 'undefined') { iskaCutscene.step = 0; iskaCutscene.charIndex = 0; menuState.screen = 'ISKA_CUTSCENE'; }
  else warpToBattle('ISKA');
}

function warpToKowalScene() {
  warpState.open = false;
  activeEnemyId = 'KOWAL';
  if (typeof startKowalCutscene === 'function') {
    startKowalCutscene();
  } else if (typeof kowalCutscene !== 'undefined') {
    kowalCutscene.step = 0;
    kowalCutscene.charIndex = 0;
    menuState.screen = 'KOWAL_CUTSCENE';
  } else {
    warpToBattle('KOWAL');
  }
}

function warpToKrukIntro() {
  warpState.open = false;
  if (typeof startKrukIntro === 'function') {
    startKrukIntro();
  } else {
    warpToBattle('KRUK');
  }
}

function warpToKrukOutro() {
  warpState.open = false;
  activeEnemyId = 'KRUK';
  if (typeof triggerKrukKillOutro === 'function') {
    triggerKrukKillOutro();
  } else {
    warpToBattle('KRUK');
  }
}

function warpEnemyOneHP() {
  warpState.open = false;
  const p2 = engine.state.fighters.at(1);
  if (p2) p2.hp = 1;
  menuState.screen = 'PLAYING';
}

// Listen for "0456" typed directly on the Menu, or [F9] / [`] anytime
window.addEventListener('keydown', (e) => {
  if (warpState.errorShake > 0) warpState.errorShake--;

  // If Warp Menu is currently open
  if (warpState.open) {
    e.stopImmediatePropagation();
    const list = getWarpDestinations();
    if (e.code === 'Escape' || e.code === 'Backquote' || e.code === 'F9') {
      warpState.open = false;
    } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
      warpState.selectedIndex = (warpState.selectedIndex - 1 + list.length) % list.length;
    } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
      warpState.selectedIndex = (warpState.selectedIndex + 1) % list.length;
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      list[warpState.selectedIndex].action();
    }
    return;
  }

  // If Passcode Prompt is open
  if (warpState.prompting) {
    e.stopImmediatePropagation();
    if (e.code === 'Escape') {
      warpState.prompting = false;
      warpState.typed = '';
    } else if (e.code === 'Backspace') {
      warpState.typed = warpState.typed.slice(0, -1);
    } else if (e.key >= '0' && e.key <= '9' && warpState.typed.length < 4) {
      warpState.typed += e.key;
      if (warpState.typed.length === 4) {
        if (warpState.typed === WARP_CODE) {
          warpState.prompting = false;
          warpState.typed = '';
          warpState.open = true;
          warpState.selectedIndex = 0;
        } else {
          warpState.errorShake = 18;
          warpState.typed = '';
        }
      }
    }
    return;
  }

  // Open Passcode Prompt with [`] or [F9], OR auto-unlock when typing "0456" on any menu screen
  if (e.code === 'Backquote' || e.code === 'F9') {
    e.stopImmediatePropagation();
    warpState.prompting = true;
    warpState.typed = '';
    return;
  }

  if (menuState.screen !== 'PLAYING' && e.key >= '0' && e.key <= '9') {
    warpState.buffer = (warpState.buffer + e.key).slice(-4);
    if (warpState.buffer === WARP_CODE) {
      warpState.buffer = '';
      warpState.open = true;
      warpState.selectedIndex = 0;
    }
  }
}, true);

// Draw Passcode Box & Warp Selector Overlay on Top of Canvas
const _origRenderWarp = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderWarp.call(this, engine);

  const { ctx } = this;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  // Subtle corner hint on Title Screen
  if (menuState.screen === 'TITLE' && !warpState.open && !warpState.prompting) {
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = '11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('[0456 / `] WARP', w - 20, h - 14);
    ctx.restore();
  }

  // Passcode Entry Modal
  if (warpState.prompting) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
    ctx.fillRect(0, 0, w, h);

    const shakeX = warpState.errorShake > 0 ? Math.sin(warpState.errorShake * 1.8) * 10 : 0;
    if (warpState.errorShake > 0) warpState.errorShake--;

    const bw = 340;
    const bh = 160;
    const bx = w / 2 - bw / 2 + shakeX;
    const by = h / 2 - bh / 2;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = warpState.errorShake > 0 ? '#ef4444' : '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#facc15';
    ctx.font = '900 16px monospace';
    ctx.fillText('ENTER WARP PASSCODE', w / 2 + shakeX, by + 38);

    const masked = warpState.typed.padEnd(4, '_').split('').join('  ');
    ctx.fillStyle = warpState.errorShake > 0 ? '#f87171' : '#f8fafc';
    ctx.font = '900 28px monospace';
    ctx.fillText(masked, w / 2 + shakeX, by + 92);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText('TYPE 4-DIGIT CODE  •  [ESC] CANCEL', w / 2 + shakeX, by + 134);
    ctx.restore();
    return;
  }

  // Full Warp & Cutscene Selector Overlay
  if (warpState.open) {
    const list = getWarpDestinations();
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
    ctx.fillRect(0, 0, w, h);

    const mw = Math.min(580, w - 60);
    const mh = 430;
    const mx = w / 2 - mw / 2;
    const my = h / 2 - mh / 2;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.strokeRect(mx, my, mw, mh);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#10b981';
    ctx.font = '900 18px monospace';
    ctx.fillText('MISTRZ // CHAPTER & CUTSCENE WARP', mx + 24, my + 36);

    list.forEach((item, idx) => {
      const ry = my + 62 + idx * 32;
      const active = idx === warpState.selectedIndex;
      if (active) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.fillRect(mx + 16, ry - 18, mw - 32, 26);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(mx + 16, ry - 18, mw - 32, 26);
      }

      ctx.fillStyle = item.tag === 'BATTLE' ? '#38bdf8' : item.tag === 'SCENE' ? '#facc15' : '#f87171';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`[${item.tag}]`, mx + 26, ry);

      ctx.fillStyle = active ? '#ffffff' : '#cbd5e1';
      ctx.font = active ? 'bold 14px system-ui, sans-serif' : '14px system-ui, sans-serif';
      ctx.fillText(item.label, mx + 92, ry);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[W/S] SELECT   •   [ENTER / SPACE] WARP NOW   •   [ESC] CLOSE', w / 2, my + mh - 14);
    ctx.restore();
  }
};
// Remove the spoiler corner text and make "0456" work reliably anywhere on the menu!
Renderer.prototype.render = function (engine) {
  _origRenderWarp.call(this, engine);

  // Paint over the old corner hint cleanly with the menu background edge
  if (menuState.screen === 'TITLE' && !warpState.open && !warpState.prompting) {
    const { ctx } = this;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.save();
    ctx.fillStyle = '#090d16';
    ctx.fillRect(w - 175, h - 30, 165, 24);
    ctx.restore();
  }
};

// Reliable Digit0-9 / Numpad0-9 listener so typing "0456" on the menu always triggers
window.addEventListener('keydown', (e) => {
  if (warpState.open || warpState.prompting) return;
  let digit = '';
  if (e.code && e.code.startsWith('Digit')) digit = e.code.replace('Digit', '');
  else if (e.code && e.code.startsWith('Numpad')) digit = e.code.replace('Numpad', '');
  if (digit.length === 1 && menuState.screen !== 'PLAYING') {
    warpState.buffer = (warpState.buffer + digit).slice(-4);
    if (warpState.buffer === WARP_CODE) {
      warpState.buffer = '';
      warpState.open = true;
      warpState.selectedIndex = 0;
    }
  }
}, true);

// Secret bottom-right corner click opens the Passcode Prompt box without revealing the code
window.addEventListener('pointerdown', (e) => {
  if (menuState.screen === 'TITLE' && !warpState.open && !warpState.prompting) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x > rect.width - 90 && y > rect.height - 60) {
      warpState.prompting = true;
      warpState.typed = '';
    }
  }
});

