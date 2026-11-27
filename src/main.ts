import { Button } from './core/Types';
import { Renderer } from './render/Renderer';
import { GameEngine } from './sim/GameEngine';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const engine = new GameEngine('KAMIL', 'ZOFIA');
const renderer = new Renderer(canvas);

const heldKeys = new Set<string>();
let aiEnabled = true;
let paused = false;
let stepOneFrame = false;

window.addEventListener('keydown', (e) => {
  heldKeys.add(e.code);

  if (e.code === 'F1') {
    e.preventDefault();
    renderer.showHitboxes = !renderer.showHitboxes;
  } else if (e.code === 'F2') {
    e.preventDefault();
    paused = true;
    stepOneFrame = true;
  } else if (e.code === 'F3') {
    e.preventDefault();
    paused = !paused;
  } else if (e.code === 'KeyT') {
    aiEnabled = !aiEnabled;
  } else if (e.code === 'KeyR') {
    engine.reset();
  }
});

window.addEventListener('keyup', (e) => {
  heldKeys.delete(e.code);
});

function readPlayer1Input(): number {
  let mask = 0;
  if (heldKeys.has('KeyW')) mask |= Button.UP;
  if (heldKeys.has('KeyS')) mask |= Button.DOWN;
  if (heldKeys.has('KeyA')) mask |= Button.LEFT;
  if (heldKeys.has('KeyD')) mask |= Button.RIGHT;
  if (heldKeys.has('KeyU')) mask |= Button.LP;
  if (heldKeys.has('KeyI')) mask |= Button.HP;
  if (heldKeys.has('KeyJ')) mask |= Button.LK;
  if (heldKeys.has('KeyK')) mask |= Button.HK;
  return mask;
}

function readPlayer2Input(): number {
  let mask = 0;
  if (heldKeys.has('ArrowUp')) mask |= Button.UP;
  if (heldKeys.has('ArrowDown')) mask |= Button.DOWN;
  if (heldKeys.has('ArrowLeft')) mask |= Button.LEFT;
  if (heldKeys.has('ArrowRight')) mask |= Button.RIGHT;
  if (heldKeys.has('Numpad1') || heldKeys.has('KeyN')) mask |= Button.LP;
  if (heldKeys.has('Numpad2') || heldKeys.has('KeyM')) mask |= Button.HP;
  if (heldKeys.has('Numpad4') || heldKeys.has('Comma')) mask |= Button.LK;
  if (heldKeys.has('Numpad5') || heldKeys.has('Period')) mask |= Button.HK;
  return mask;
}
function getSparringAIInput(): number {
  const [p1, p2] = engine.state.fighters;
  const dist = Math.abs(p1.x - p2.x);
  const backBtn = p2.facing === 1 ? Button.LEFT : Button.RIGHT;
  const fwdBtn = p2.facing === 1 ? Button.RIGHT : Button.LEFT;

  // Block automatically if Player 1 is attacking nearby
  if (p1.state === 'ATTACK' && dist < 170000) {
    const isLow = p1.currentMove?.id === 'CR_LK' || p1.currentMove?.id === 'CR_HK';
    return backBtn | (isLow ? Button.DOWN : 0);
  }

  // Anti-air if Player 1 jumps in close
  if (p1.y < -40000 && dist < 140000 && p2.state === 'IDLE') {
    return Button.DOWN | Button.HP;
  }

  // Periodic spacing & pokes
  const cycle = engine.state.frame % 120;
  if (dist > 260000 && cycle < 45) return fwdBtn;
  if (dist < 110000 && cycle === 60) return Button.DOWN | Button.LK;
  if (dist < 140000 && cycle === 90) return Button.HP;
  return 0;
}

const STEP_MS = 1000 / 60;
let lastTime = performance.now();
let accumulator = 0;

function loop(now: number): void {
  accumulator += Math.min(now - lastTime, 100);
  lastTime = now;

  while (accumulator >= STEP_MS) {
    accumulator -= STEP_MS;
    if (!paused || stepOneFrame) {
      const p1 = readPlayer1Input();
      const p2 = aiEnabled ? getSparringAIInput() : readPlayer2Input();
      engine.tick(p1, p2);
      stepOneFrame = false;
    }
  }

  renderer.render(engine);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
