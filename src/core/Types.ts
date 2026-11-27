export type Facing = 1 | -1; // 1 = Facing Right, -1 = Facing Left

export enum Button {
  NONE = 0,
  UP = 1 << 0,
  DOWN = 1 << 1,
  LEFT = 1 << 2,
  RIGHT = 1 << 3,
  LP = 1 << 4, // Light Punch
  HP = 1 << 5, // Heavy Punch
  LK = 1 << 6, // Light Kick
  HK = 1 << 7, // Heavy Kick
}

export type NumpadDir = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface InputFrame {
  frame: number;
  buttons: number; // Bitmask of Button
  dir: NumpadDir;  // Relative to facing direction (6 = forward, 4 = back)
}

export interface AABB {
  offsetX: number; // Fixed-point offset from character root (relative to facing)
  offsetY: number; // Fixed-point offset from ground (negative = up)
  width: number;   // Fixed-point width
  height: number;  // Fixed-point height
}

export type AttackHeight = 'HIGH' | 'MID' | 'LOW' | 'OVERHEAD';

export interface HitboxData extends AABB {
  damage: number;
  chipDamage: number;
  hitstun: number;
  blockstun: number;
  hitstop: number;
  pushbackX: number; // Fixed-point velocity applied on hit/block
  launchY: number;   // Fixed-point vertical velocity (0 = grounded hit)
  heightType: AttackHeight;
  superGain: number;
  spawnsProjectile?: {
    speedX: number;
    damage: number;
    hitstun: number;
    blockstun: number;
    width: number;
    height: number;
    offsetY: number;
  };
}

export interface MoveFrameData {
  id: string;
  name: string;
  totalFrames: number;
  startup: number;
  active: number;
  recovery: number;
  velocityX?: number;      // Optional forward momentum during move
  velocityY?: number;      // Optional airborne leap
  airborne?: boolean;
  invincibleFrames?: [number, number]; // [start, end] inclusive
  cancelWindow?: [number, number];     // Frames where specials can cancel recovery on hit/block
  superCost?: number;      // 0 to 1000 (1000 = full meter)
  hurtboxes: AABB[];
  hitboxes: HitboxData[];
}

export type FighterState =
  | 'IDLE'
  | 'WALK_FORWARD'
  | 'WALK_BACK'
  | 'CROUCH'
  | 'JUMP_START'
  | 'AIRBORNE'
  | 'ATTACK'
  | 'HITSTUN'
  | 'BLOCKSTUN'
  | 'KNOCKDOWN'
  | 'WAKEUP';

export interface Projectile {
  id: number;
  ownerIndex: 0 | 1;
  x: number;
  y: number;
  vx: number;
  facing: Facing;
  hitbox: HitboxData;
  active: boolean;
}

export interface Fighter {
  index: 0 | 1;
  name: string;
  color: string;
  accentColor: string;
  x: number;          // Fixed-point world X
  y: number;          // Fixed-point world Y (0 = floor, negative = air)
  vx: number;         // Fixed-point velocity X
  vy: number;         // Fixed-point velocity Y
  facing: Facing;
  hp: number;
  maxHp: number;
  superMeter: number; // 0 to 1000
  state: FighterState;
  stateFrame: number;
  stunRemaining: number;
  hitstopRemaining: number;
  currentMove: MoveFrameData | null;
  hasHitCurrentMove: boolean;
  comboCount: number;
  comboDamage: number;
  pushbox: AABB;
  moves: Record<string, MoveFrameData>;
  stats: {
    walkForwardSpeed: number;
    walkBackwardSpeed: number;
    jumpForceY: number;
    jumpForwardX: number;
    gravity: number;
  };
}

export interface GameState {
  frame: number;
  stageWidth: number; // Fixed-point half-width from center (-stageWidth to +stageWidth)
  fighters: [Fighter, Fighter];
  projectiles: Projectile[];
  nextProjectileId: number;
  hitSparks: Array<{ x: number; y: number; frame: number; isBlock: boolean }>;
  screenShake: number;
  roundOver: boolean;
  winnerText: string;
}
