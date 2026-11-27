import { toPixels } from '../core/FixedMath';
import { Fighter, GameState } from '../core/Types';
import { GameEngine } from '../sim/GameEngine';

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  public showHitboxes: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize 2D context');
    this.ctx = context;
  }

  public render(engine: GameEngine): void {
    const { ctx } = this;
    const state = engine.state;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Camera tracking & screen shake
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

    if (this.showHitboxes) {
      this.drawDebugBoxes(engine, camX, floorY);
    }

    ctx.restore();
    this.drawHUD(state, w, h);
  }

  private drawStage(camX: number, floorY: number, w: number, h: number, stageHalfW: number): void {
    const { ctx } = this;
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#1e293b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Dojo pillars in background
    ctx.fillStyle = '#334155';
    for (let x = -stageHalfW; x <= stageHalfW; x += 280) {
      ctx.fillRect(camX + x - 18, floorY - 340, 36, 340);
    }

    // Wooden dojo floor
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    // Stage corner walls
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.fillRect(camX - stageHalfW - 8, floorY - 220, 8, 220);
    ctx.fillRect(camX + stageHalfW, floorY - 220, 8, 220);
  }
  private drawFighter(f: Fighter, camX: number, floorY: number): void {
    const { ctx } = this;
    const x = camX + toPixels(f.x);
    const y = floorY + toPixels(f.y);
    const dir = f.facing;

    ctx.save();
    ctx.translate(x, y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, -toPixels(f.y), 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Knockdown pose
    if (f.state === 'KNOCKDOWN') {
      ctx.fillStyle = f.color;
      ctx.fillRect(-55, -26, 110, 26);
      ctx.fillStyle = f.accentColor;
      ctx.fillRect(dir * 25, -24, 22, 22);
      ctx.restore();
      return;
    }

    const crouch = f.state === 'CROUCH' || f.currentMove?.id.startsWith('CR_');
    const bodyH = crouch ? 82 : 122;
    const headY = -bodyH - 18;

    // Flash white on hitstop / hitstun
    ctx.fillStyle = f.state === 'HITSTUN' ? '#fca5a5' : f.color;
    ctx.fillRect(-22, -bodyH, 44, bodyH);

    // Belt / Sash
    ctx.fillStyle = f.accentColor;
    ctx.fillRect(-23, -bodyH * 0.45, 46, 10);

    // Head & Headband
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, headY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.accentColor;
    ctx.fillRect(-16, headY - 6, 32, 6);

    // Active attack limb / energy blast visual
    if (f.state === 'ATTACK' && f.currentMove) {
      const m = f.currentMove;
      const isActive = f.stateFrame >= m.startup && f.stateFrame < m.startup + m.active;
      ctx.fillStyle = isActive ? '#facc15' : '#94a3b8';

      if (m.id === 'SUPER_ART' && isActive) {
        const grad = ctx.createLinearGradient(0, 0, dir * 320, 0);
        grad.addColorStop(0, f.accentColor);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(dir * 25, -130, dir * 300, 75);
      } else if (m.hitboxes.length > 0) {
        const hb = m.hitboxes[0];
        ctx.fillRect(
          dir * toPixels(hb.offsetX),
          toPixels(hb.offsetY),
          dir * toPixels(hb.width),
          toPixels(hb.height)
        );
      }
    }

    // Block shield indicator
    if (f.state === 'BLOCKSTUN') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.strokeRect(-28, -bodyH - 6, 56, bodyH + 6);
    }

    ctx.restore();
  }

  private drawProjectiles(state: GameState, camX: number, floorY: number): void {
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

  private drawHitSparks(state: GameState, camX: number, floorY: number): void {
    const { ctx } = this;
    for (const sp of state.hitSparks) {
      const age = state.frame - sp.frame;
      const radius = 12 + age * 4;
      ctx.save();
      ctx.strokeStyle = sp.isBlock ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 4 - age * 0.25;
      ctx.beginPath();
      ctx.arc(camX + toPixels(sp.x), floorY + toPixels(sp.y), radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  private drawHUD(state: GameState, w: number, h: number): void {
    const { ctx } = this;
    const [p1, p2] = state.fighters;
    const barW = Math.min(380, w * 0.36);
    const barH = 24;

    // Health Bars
    this.drawMeter(32, 28, barW, barH, p1.hp / p1.maxHp, '#22c55e', false);
    this.drawMeter(w - 32 - barW, 28, barW, barH, p2.hp / p2.maxHp, '#22c55e', true);

    // Fighter Names & Move Callouts
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p1.name, 32, 74);
    ctx.textAlign = 'right';
    ctx.fillText(p2.name, w - 32, 74);

    // Super Gauges (Bottom Corners)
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

    // Combo Counters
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

    // Round Over Banner
    if (state.roundOver) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(0, h / 2 - 50, w, 100);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.winnerText, w / 2, h / 2 + 12);
    }
  }

  private drawMeter(x: number, y: number, w: number, h: number, ratio: number, color: string, alignRight: boolean): void {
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

  private drawDebugBoxes(engine: GameEngine, camX: number, floorY: number): void {
    const { ctx } = this;
    for (const f of engine.state.fighters) {
      // Green Pushbox
      const pb = engine.toWorldBox(f.x, f.y, f.facing, f.pushbox);
      this.strokeBox(pb, camX, floorY, '#22c55e');

      // Blue Hurtboxes
      for (const hb of engine.getActiveHurtboxes(f)) {
        this.strokeBox(hb, camX, floorY, '#3b82f6');
      }

      // Red Active Hitboxes
      if (f.state === 'ATTACK' && f.currentMove) {
        const m = f.currentMove;
        if (f.stateFrame >= m.startup && f.stateFrame < m.startup + m.active) {
          for (const hit of m.hitboxes) {
            const wb = engine.toWorldBox(f.x, f.y, f.facing, hit);
            this.strokeBox(wb, camX, floorY, '#ef4444');
          }
        }
      }

      // Frame Data Readout above fighter
      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      const label = f.currentMove ? `${f.currentMove.name} [${f.stateFrame}/${f.currentMove.totalFrames}]` : `${f.state} (${f.stateFrame})`;
      ctx.fillText(label, camX + toPixels(f.x), floorY + toPixels(f.y) - 165);
    }
  }

  private strokeBox(box: { left: number; right: number; top: number; bottom: number }, camX: number, floorY: number, color: string): void {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(
      camX + toPixels(box.left),
      floorY + toPixels(box.top),
      toPixels(box.right - box.left),
      toPixels(box.bottom - box.top)
    );
  }
}
