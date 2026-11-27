import { clamp, fixedMul, toFixed } from '../core/FixedMath';
import {
  AABB,
  Fighter,
  GameState,
  HitboxData,
  MoveFrameData,
} from '../core/Types';
import { createFighter } from '../data/Roster';
import { InputBuffer } from '../input/InputBuffer';

export class GameEngine {
  public state: GameState;
  public buffers: [InputBuffer, InputBuffer];

  constructor(p1Char: 'KAMIL' | 'ZOFIA' = 'KAMIL', p2Char: 'KAMIL' | 'ZOFIA' = 'ZOFIA') {
    this.buffers = [new InputBuffer(), new InputBuffer()];
    this.state = this.createInitialState(p1Char, p2Char);
  }

  public createInitialState(
    p1Char: 'KAMIL' | 'ZOFIA' = 'KAMIL',
    p2Char: 'KAMIL' | 'ZOFIA' = 'ZOFIA'
  ): GameState {
    this.buffers = [new InputBuffer(), new InputBuffer()];
    return {
      frame: 0,
      stageWidth: toFixed(560),
      fighters: [
        createFighter(0, p1Char, toFixed(-180), 1),
        createFighter(1, p2Char, toFixed(180), -1),
      ],
      projectiles: [],
      nextProjectileId: 1,
      hitSparks: [],
      screenShake: 0,
      roundOver: false,
      winnerText: '',
    };
  }

  public reset(p1Char?: 'KAMIL' | 'ZOFIA', p2Char?: 'KAMIL' | 'ZOFIA'): void {
    const c1 = p1Char ?? (this.state.fighters[0].name as 'KAMIL' | 'ZOFIA');
    const c2 = p2Char ?? (this.state.fighters[1].name as 'KAMIL' | 'ZOFIA');
    this.state = this.createInitialState(c1, c2);
  }

  public tick(p1Buttons: number, p2Buttons: number): void {
    const s = this.state;
    s.frame++;
    if (s.screenShake > 0) s.screenShake--;
    s.hitSparks = s.hitSparks.filter((sp) => s.frame - sp.frame < 12);

    const rawInputs = [p1Buttons, p2Buttons];

    for (let i = 0; i < 2; i++) {
      const f = s.fighters[i];
      this.buffers[i].push(s.frame, rawInputs[i], f.facing);
    }

    if (!s.roundOver) {
      for (let i = 0; i < 2; i++) {
        this.updateFighter(s.fighters[i], s.fighters[1 - i], this.buffers[i]);
      }
      this.resolvePushboxes();
      this.updateFacing();
      this.updateProjectiles();
      this.resolveCombatHits();
    }

    for (let i = 0; i < 2; i++) {
      this.buffers[i].commitFrame(rawInputs[i]);
    }
  }
  private updateFighter(f: Fighter, _opp: Fighter, buf: InputBuffer): void {
    if (f.hitstopRemaining > 0) {
      f.hitstopRemaining--;
      return;
    }

    f.stateFrame++;
    const input = buf.getLatest(this.state.frame);

    // Airborne gravity & landing
    if (f.y < 0 || f.vy !== 0) {
      f.x += f.vx;
      f.y += f.vy;
      f.vy += f.stats.gravity;

      if (f.y >= 0) {
        f.y = 0;
        f.vy = 0;
        f.vx = 0;
        if (f.state === 'AIRBORNE' || (f.state === 'ATTACK' && f.currentMove?.airborne)) {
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

    // Hitstun / Blockstun / Knockdown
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

    // Active Attack State & Special Cancels
    if (f.state === 'ATTACK' && f.currentMove) {
      const m = f.currentMove;
      const canCancel =
        f.hasHitCurrentMove &&
        m.cancelWindow &&
        f.stateFrame >= m.cancelWindow &&
        f.stateFrame <= m.cancelWindow;

      if (canCancel) {
        const nextId = buf.resolveAttackCommand(this.state.frame, f.y < 0, f.superMeter);
        if (nextId && (nextId.startsWith('QCF') || nextId.startsWith('DP') || nextId.startsWith('QCB') || nextId === 'SUPER_ART')) {
          buf.flushButtons(this.state.frame);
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

    // Check for new attack input
    const moveId = buf.resolveAttackCommand(this.state.frame, f.y < 0, f.superMeter);
    if (moveId && f.moves[moveId]) {
      buf.flushButtons(this.state.frame);
      this.startMove(f, f.moves[moveId]);
      return;
    }

    // Grounded Movement
    if (f.y === 0) {
      if (input.dir === 7 || input.dir === 8 || input.dir === 9) {
        f.state = 'AIRBORNE';
        f.stateFrame = 0;
        f.vy = f.stats.jumpForceY;
        const dirSign = input.dir === 9 ? 1 : input.dir === 7 ? -1 : 0;
        f.vx = dirSign * f.facing * f.stats.jumpForwardX;
      } else if (input.dir === 1 || input.dir === 2 || input.dir === 3) {
        f.state = 'CROUCH';
      } else if (input.dir === 6) {
        f.state = 'WALK_FORWARD';
        f.x += f.facing * f.stats.walkForwardSpeed;
      } else if (input.dir === 4) {
        f.state = 'WALK_BACK';
        f.x -= f.facing * f.stats.walkBackwardSpeed;
      } else {
        f.state = 'IDLE';
      }
      f.x = clamp(f.x, -this.state.stageWidth, this.state.stageWidth);
    }
  }
  private startMove(f: Fighter, move: MoveFrameData): void {
    if (move.superCost) {
      if (f.superMeter < move.superCost) return;
      f.superMeter -= move.superCost;
    }
    f.state = 'ATTACK';
    f.stateFrame = 1;
    f.currentMove = move;
    f.hasHitCurrentMove = false;
    if (move.velocityX !== undefined) f.vx = f.facing * move.velocityX;
    if (move.velocityY !== undefined) f.vy = move.velocityY;

    const projSpec = move.hitboxes?.spawnsProjectile;
    if (projSpec) {
      this.state.projectiles.push({
        id: this.state.nextProjectileId++,
        ownerIndex: f.index,
        x: f.x + f.facing * toFixed(55),
        y: f.y + projSpec.offsetY,
        vx: f.facing * projSpec.speedX,
        facing: f.facing,
        active: true,
        hitbox: {
          offsetX: -projSpec.width / 2,
          offsetY: -projSpec.height / 2,
          width: projSpec.width,
          height: projSpec.height,
          damage: projSpec.damage,
          chipDamage: 12,
          hitstun: projSpec.hitstun,
          blockstun: projSpec.blockstun,
          hitstop: 8,
          pushbackX: toFixed(4.0),
          launchY: 0,
          heightType: 'MID',
          superGain: 40,
        },
      });
    }
  }

  private resolvePushboxes(): void {
    const [p1, p2] = this.state.fighters;
    const b1 = this.toWorldBox(p1.x, p1.y, p1.facing, p1.pushbox);
    const b2 = this.toWorldBox(p2.x, p2.y, p2.facing, p2.pushbox);

    if (this.boxesOverlap(b1, b2)) {
      const overlapX = Math.min(b1.right - b2.left, b2.right - b1.left);
      const half = Math.ceil(overlapX / 2);
      if (p1.x <= p2.x) {
        p1.x -= half;
        p2.x += half;
      } else {
        p1.x += half;
        p2.x -= half;
      }
      p1.x = clamp(p1.x, -this.state.stageWidth, this.state.stageWidth);
      p2.x = clamp(p2.x, -this.state.stageWidth, this.state.stageWidth);
    }
  }

  private updateFacing(): void {
    const [p1, p2] = this.state.fighters;
    if (p1.y === 0 && p1.state !== 'ATTACK') p1.facing = p1.x <= p2.x ? 1 : -1;
    if (p2.y === 0 && p2.state !== 'ATTACK') p2.facing = p2.x <= p1.x ? 1 : -1;
  }

  private updateProjectiles(): void {
    for (const proj of this.state.projectiles) {
      if (!proj.active) continue;
      proj.x += proj.vx;
      if (Math.abs(proj.x) > this.state.stageWidth + toFixed(120)) {
        proj.active = false;
      }
    }
    this.state.projectiles = this.state.projectiles.filter((p) => p.active);
  }

  private resolveCombatHits(): void {
    const [p1, p2] = this.state.fighters;
    this.checkFighterAttack(p1, p2);
    this.checkFighterAttack(p2, p1);

    for (const proj of this.state.projectiles) {
      if (!proj.active) continue;
      const attacker = this.state.fighters[proj.ownerIndex];
      const defender = this.state.fighters[1 - proj.ownerIndex];
      const pBox = this.toWorldBox(proj.x, proj.y, proj.facing, proj.hitbox);
      const hurtboxes = this.getActiveHurtboxes(defender);

      if (hurtboxes.some((hb) => this.boxesOverlap(pBox, hb))) {
        proj.active = false;
        this.applyHit(attacker, defender, proj.hitbox, proj.x, proj.y);
      }
    }
  }

  private checkFighterAttack(attacker: Fighter, defender: Fighter): void {
    if (attacker.state !== 'ATTACK' || !attacker.currentMove || attacker.hasHitCurrentMove) return;
    const m = attacker.currentMove;
    if (m.hitboxes?.spawnsProjectile) return;

    const activeEnd = m.startup + m.active - 1;
    if (attacker.stateFrame < m.startup || attacker.stateFrame > activeEnd) return;

    const hurtboxes = this.getActiveHurtboxes(defender);
    if (hurtboxes.length === 0) return;

    for (const hb of m.hitboxes) {
      const worldHit = this.toWorldBox(attacker.x, attacker.y, attacker.facing, hb);
      if (hurtboxes.some((hurt) => this.boxesOverlap(worldHit, hurt))) {
        attacker.hasHitCurrentMove = true;
        const sparkX = (worldHit.left + worldHit.right) / 2;
        const sparkY = (worldHit.top + worldHit.bottom) / 2;
        this.applyHit(attacker, defender, hb, sparkX, sparkY);
        break;
      }
    }
  }

  private applyHit(
    attacker: Fighter,
    defender: Fighter,
    hb: HitboxData,
    sparkX: number,
    sparkY: number
  ): void {
    const defInput = this.buffers[defender.index].getLatest(this.state.frame);
    const holdingBack = defInput.dir === 4 || defInput.dir === 1;
    const isCrouching = defInput.dir === 1 || defInput.dir === 2 || defInput.dir === 3;
    const canBlockState =
      defender.y === 0 &&
      (defender.state === 'IDLE' ||
        defender.state === 'WALK_BACK' ||
        defender.state === 'CROUCH' ||
        defender.state === 'BLOCKSTUN');

    let blocked = false;
    if (canBlockState && holdingBack) {
      if (hb.heightType === 'LOW' && isCrouching) blocked = true;
      else if (hb.heightType === 'OVERHEAD' && !isCrouching) blocked = true;
      else if (hb.heightType === 'MID' || hb.heightType === 'HIGH') blocked = true;
    }

    attacker.hitstopRemaining = hb.hitstop;
    defender.hitstopRemaining = hb.hitstop;
    attacker.superMeter = clamp(attacker.superMeter + hb.superGain, 0, 1000);
    defender.superMeter = clamp(defender.superMeter + Math.floor(hb.superGain / 2), 0, 1000);

    const pushDir = attacker.facing;
    const atCorner = Math.abs(defender.x + pushDir * hb.pushbackX) >= this.state.stageWidth;
    if (atCorner) {
      attacker.vx = -pushDir * hb.pushbackX;
    } else {
      defender.vx = pushDir * hb.pushbackX;
    }

    if (blocked) {
      defender.hp = Math.max(1, defender.hp - hb.chipDamage);
      defender.state = 'BLOCKSTUN';
      defender.stateFrame = 0;
      defender.stunRemaining = hb.blockstun;
      this.state.hitSparks.push({ x: sparkX, y: sparkY, frame: this.state.frame, isBlock: true });
    } else {
      const scale = Math.max(0.3, 1 - defender.comboCount * 0.1);
      const finalDamage = Math.round(hb.damage * scale);
      defender.hp = Math.max(0, defender.hp - finalDamage);
      defender.comboCount++;
      defender.comboDamage += finalDamage;
      defender.currentMove = null;
      this.state.screenShake = Math.min(14, Math.floor(hb.hitstop * 0.8));
      this.state.hitSparks.push({ x: sparkX, y: sparkY, frame: this.state.frame, isBlock: false });

      if (hb.launchY < 0) {
        defender.state = 'KNOCKDOWN';
        defender.vy = hb.launchY;
        defender.stunRemaining = 28;
      } else {
        defender.state = 'HITSTUN';
        defender.stunRemaining = hb.hitstun;
      }

      if (defender.hp <= 0) {
        this.state.roundOver = true;
        this.state.winnerText = `${attacker.name} WINS! (Press R to Rematch)`;
      }
    }
  }

  public getActiveHurtboxes(f: Fighter): Array<{ left: number; right: number; top: number; bottom: number }> {
    if (f.state === 'KNOCKDOWN' || f.state === 'WAKEUP') return [];
    if (f.state === 'ATTACK' && f.currentMove?.invincibleFrames) {
      const [start, end] = f.currentMove.invincibleFrames;
      if (f.stateFrame >= start && f.stateFrame <= end) return [];
    }
    const boxes: AABB[] =
      f.state === 'ATTACK' && f.currentMove
        ? f.currentMove.hurtboxes
        : f.state === 'CROUCH'
        ? [{ offsetX: toFixed(-30), offsetY: toFixed(-95), width: toFixed(60), height: toFixed(95) }]
        : [{ offsetX: toFixed(-28), offsetY: toFixed(-145), width: toFixed(56), height: toFixed(145) }];

    return boxes.map((b) => this.toWorldBox(f.x, f.y, f.facing, b));
  }

  public toWorldBox(
    rootX: number,
    rootY: number,
    facing: 1 | -1,
    box: AABB
  ): { left: number; right: number; top: number; bottom: number } {
    const x1 = rootX + facing * box.offsetX;
    const x2 = rootX + facing * (box.offsetX + box.width);
    return {
      left: Math.min(x1, x2),
      right: Math.max(x1, x2),
      top: rootY + box.offsetY,
      bottom: rootY + box.offsetY + box.height,
    };
  }

  private boxesOverlap(
    a: { left: number; right: number; top: number; bottom: number },
    b: { left: number; right: number; top: number; bottom: number }
  ): boolean {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
}
