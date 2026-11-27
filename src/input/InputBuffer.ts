import { Button, Facing, InputFrame, NumpadDir } from '../core/Types';

const BUFFER_SIZE = 60; // 1 full second at 60 FPS

export class InputBuffer {
  private buffer: InputFrame[] = [];
  private prevButtons: number = 0;

  constructor() {
    for (let i = 0; i < BUFFER_SIZE; i++) {
      this.buffer.push({ frame: -1, buttons: 0, dir: 5 });
    }
  }

  /**
   * Records a new frame of input into the ring buffer.
   * Normalizes Left/Right relative to the fighter's facing direction.
   */
  public push(frame: number, rawButtons: number, facing: Facing): void {
    const dir = this.computeNumpadDir(rawButtons, facing);
    const index = frame % BUFFER_SIZE;
    this.buffer[index] = {
      frame,
      buttons: rawButtons,
      dir,
    };
  }

  /**
   * Call at the end of a simulation tick to track newly pressed edges.
   */
  public commitFrame(rawButtons: number): void {
    this.prevButtons = rawButtons;
  }

  public getLatest(currentFrame: number): InputFrame {
    if (currentFrame < 0) return { frame: 0, buttons: 0, dir: 5 };
    return this.buffer[currentFrame % BUFFER_SIZE];
  }

  /**
   * Converts raw directional bitmasks into relative numpad notation:
   * 7 8 9
   * 4 5 6  (6 = Forward, 4 = Back, 2 = Down, 8 = Up)
   * 1 2 3
   */
  private computeNumpadDir(buttons: number, facing: Facing): NumpadDir {
    const up = (buttons & Button.UP) !== 0;
    const down = (buttons & Button.DOWN) !== 0;
    const left = (buttons & Button.LEFT) !== 0;
    const right = (buttons & Button.RIGHT) !== 0;

    // Resolve SOCD (Simultaneous Opposite Cardinal Directions) cleanly
    const vertical = up && !down ? 1 : down && !up ? -1 : 0;
    const rawHorizontal = right && !left ? 1 : left && !right ? -1 : 0;
    const forward = rawHorizontal * facing; // +1 = forward, -1 = back

    if (vertical === 1) {
      if (forward === 1) return 9;
      if (forward === -1) return 7;
      return 8;
    }
    if (vertical === -1) {
      if (forward === 1) return 3;
      if (forward === -1) return 1;
      return 2;
    }
    if (forward === 1) return 6;
    if (forward === -1) return 4;
    return 5;
  }

  /**
   * Checks if any of the target buttons was freshly pressed within the last `windowFrames`
   * (including the current frame). Enables responsive 5-frame reversal/link buffering.
   */
  public wasButtonJustPressed(
    currentFrame: number,
    targetMask: number,
    windowFrames: number = 5
  ): boolean {
    for (let offset = 0; offset < windowFrames; offset++) {
      const f = currentFrame - offset;
      if (f < 0) break;

      const curr = this.buffer[f % BUFFER_SIZE].buttons;
      const prev = f > 0 ? this.buffer[(f - 1) % BUFFER_SIZE].buttons : 0;
      const newlyPressed = curr & ~prev;

      if ((newlyPressed & targetMask) !== 0) {
        return true;
      }
    }
    return false;
  }

  /**
   * Scans backwards through the buffer to match a directional motion sequence
   * (e.g. [2, 3, 6] for QCF) within `maxWindowFrames`.
   * Tolerates extra held frames and minor diagonal skips.
   */
  public checkMotion(
    currentFrame: number,
    sequence: NumpadDir[],
    maxWindowFrames: number = 15
  ): boolean {
    let seqIdx = sequence.length - 1;
    let lastMatchedFrame = currentFrame;

    for (let offset = 0; offset < maxWindowFrames; offset++) {
      const f = currentFrame - offset;
      if (f < 0) break;

      const entry = this.buffer[f % BUFFER_SIZE];
      const targetDir = sequence[seqIdx];

      // Allow slight diagonal leniency on cardinal inputs (e.g., 3 counts toward 6 on final frame)
      const isMatch =
        entry.dir === targetDir ||
        (seqIdx === sequence.length - 1 && targetDir === 6 && entry.dir === 3) ||
        (seqIdx === sequence.length - 1 && targetDir === 4 && entry.dir === 1);

      if (isMatch) {
        // Ensure steps don't happen too far apart (max 7 frames between steps)
        if (lastMatchedFrame - f > 7) {
          return false;
        }
        lastMatchedFrame = f;
        seqIdx--;

        if (seqIdx < 0) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Evaluates buffered inputs in strict fighting-game priority order and returns
   * the Move ID to execute, or null if no attack was triggered.
   */
  public resolveAttackCommand(
    currentFrame: number,
    isAirborne: boolean,
    superMeter: number
  ): string | null {
    const latest = this.getLatest(currentFrame);
    const isCrouching = !isAirborne && (latest.dir === 1 || latest.dir === 2 || latest.dir === 3);

    const punchMask = Button.LP | Button.HP;
    const kickMask = Button.LK | Button.HK;
    const anyAttackMask = punchMask | kickMask;

    // 1. Check buffered button press (5-frame leniency window)
    if (!this.wasButtonJustPressed(currentFrame, anyAttackMask, 5)) {
      return null;
    }

    const pressedLP = this.wasButtonJustPressed(currentFrame, Button.LP, 5);
    const pressedHP = this.wasButtonJustPressed(currentFrame, Button.HP, 5);
    const pressedLK = this.wasButtonJustPressed(currentFrame, Button.LK, 5);
    const pressedHK = this.wasButtonJustPressed(currentFrame, Button.HK, 5);

    // 2. Airborne Normals
    if (isAirborne) {
      if (pressedHP) return 'J_HP';
      if (pressedLP) return 'J_LP';
      if (pressedHK) return 'J_HK';
      if (pressedLK) return 'J_LK';
      return null;
    }

    // 3. Super Art (Double Quarter-Circle Forward: 236236 + Punch, requires 1000 meter)
    if (
      superMeter >= 1000 &&
      (pressedLP || pressedHP) &&
      this.checkMotion(currentFrame, [2, 3, 6, 2, 3, 6], 24)
    ) {
      return 'SUPER_ART';
    }

    // 4. Dragon Uppercut Motion (623 + Punch) - Priority over 236 when walking forward!
    if ((pressedLP || pressedHP) && this.checkMotion(currentFrame, [6, 2, 3], 14)) {
      return pressedHP ? 'DP_HP' : 'DP_LP';
    }

    // 5. Quarter-Circle Forward Motion (236 + Punch) -> Projectile / Rush Special
    if ((pressedLP || pressedHP) && this.checkMotion(currentFrame, [2, 3, 6], 15)) {
      return pressedHP ? 'QCF_HP' : 'QCF_LP';
    }

    // 6. Quarter-Circle Back Motion (214 + Kick) -> Spinning Kick Special
    if ((pressedLK || pressedHK) && this.checkMotion(currentFrame, [2, 1, 4], 15)) {
      return pressedHK ? 'QCB_HK' : 'QCB_LK';
    }

    // 7. Command Normals (Forward + Heavy Punch = Overhead)
    if (latest.dir === 6 && pressedHP) {
      return 'F_HP';
    }

    // 8. Crouching Normals
    if (isCrouching) {
      if (pressedHP) return 'CR_HP';
      if (pressedLP) return 'CR_LP';
      if (pressedHK) return 'CR_HK'; // Sweep (knockdown)
      if (pressedLK) return 'CR_LK'; // Fast low check
    }

    // 9. Standing Normals
    if (pressedHP) return 'ST_HP';
    if (pressedLP) return 'ST_LP';
    if (pressedHK) return 'ST_HK';
    if (pressedLK) return 'ST_LK';

    return null;
  }

  /**
   * Consumes the buffer after a move executes so the same button press doesn't double-trigger.
   */
  public flushButtons(currentFrame: number): void {
    for (let offset = 0; offset < 6; offset++) {
      const f = currentFrame - offset;
      if (f < 0) break;
      const idx = f % BUFFER_SIZE;
      this.buffer[idx].buttons &= ~(Button.LP | Button.HP | Button.LK | Button.HK);
    }
  }
}
