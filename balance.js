// Clean Arcade Combat Tuning: Hold-Forever Omni-Block & Fair Easy/Medium/Hard AI

// 1. True Hold-Forever Block: Holding [Space] blocks ALL grounded attacks (High, Mid, AND Low) continuously!
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const defIn = this.buffers[def.index].getLatest(this.state.frame);
  const holdingSpace = (defIn.buttons & BTN.BLOCK) !== 0;
  const holdingBack = defIn.dir === 4 || defIn.dir === 1;
  const crouch = defIn.dir === 1 || defIn.dir === 2 || defIn.dir === 3;

  const canGuardState =
    def.y === 0 &&
    (def.state === 'IDLE' ||
      def.state === 'WALK_BACK' ||
      def.state === 'WALK_FORWARD' ||
      def.state === 'CROUCH' ||
      def.state === 'BLOCKSTUN');

  let blocked = false;
  if (canGuardState) {
    if (holdingSpace) {
      // Holding Space blocks High, Mid, and Low forever as long as you hold it!
      blocked = true;
    } else if (holdingBack) {
      if (hb.heightType === 'LOW' && crouch) blocked = true;
      else if (hb.heightType === 'OVERHEAD' && !crouch) blocked = true;
      else if (hb.heightType === 'MID' || hb.heightType === 'HIGH') blocked = true;
    }
  }

  atk.hitstopRemaining = hb.hitstop;
  def.hitstopRemaining = hb.hitstop;
  atk.superMeter = clamp(atk.superMeter + hb.superGain, 0, 1000);
  def.superMeter = clamp(def.superMeter + Math.floor(hb.superGain / 2), 0, 1000);

  const dir = atk.facing;
  if (Math.abs(def.x + dir * hb.pushbackX) >= this.state.stageWidth) {
    atk.vx = -dir * hb.pushbackX;
  } else {
    def.vx = dir * hb.pushbackX;
  }

  if (blocked) {
    def.hp = Math.max(1, def.hp - Math.floor(hb.chip * 0.5));
    def.state = 'BLOCKSTUN';
    def.stateFrame = 0;
    def.stunRemaining = Math.max(6, hb.blockstun - 3);
    this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: true });
  } else {
    const scale = Math.max(0.4, 1 - def.comboCount * 0.08);
    const dmg = Math.round(hb.damage * scale);
    def.hp = Math.max(0, def.hp - dmg);
    def.comboCount++;
    def.comboDamage += dmg;
    def.currentMove = null;
    this.state.screenShake = Math.min(14, Math.floor(hb.hitstop * 0.8));
    this.state.hitSparks.push({ x: sx, y: sy, frame: this.state.frame, isBlock: false });

    if (hb.launchY < 0) {
      def.state = 'KNOCKDOWN';
      def.vy = hb.launchY;
      def.stunRemaining = 26;
    } else {
      def.state = 'HITSTUN';
      def.stunRemaining = hb.hitstun;
    }

    if (def.hp <= 0) {
      this.state.roundOver = true;
      this.state.winnerText = `${atk.name} WINS! (Press R to Rematch)`;
    }
  }
};

// 2. Make Easy Mode Truly Relaxed & Fair (No Input-Reading Punishes!)
const _baseGetAI = getAIInput;
getAIInput = function () {
  if (aiDifficulty === 1 && activeEnemyId !== 'KOWAL') {
    const p1 = engine.state.fighters.at(0);
    const p2 = engine.state.fighters.at(1);
    const dist = Math.abs(p1.x - p2.x);
    const fwd = p2.facing === 1 ? BTN.RIGHT : BTN.LEFT;
    const cycle = engine.state.frame % 95;

    if (dist > 220000) return fwd;
    if (dist < 120000 && cycle === 25) return BTN.LP;
    if (dist < 135000 && cycle === 65) return BTN.LK;
    return 0;
  }
  return _baseGetAI();
};

// 3. Draw a Clear Visual Guard Shield Whenever You Hold [Space]
const _origRenderGuard = Renderer.prototype.render;
Renderer.prototype.render = function (engine) {
  _origRenderGuard.call(this, engine);
  if (menuState.screen !== 'PLAYING') return;

  const p1 = engine.state.fighters.at(0);
  const p1In = engine.buffers.at(0).getLatest(engine.state.frame);
  if ((p1In.buttons & BTN.BLOCK) !== 0 && p1.y === 0 && p1.state !== 'ATTACK' && p1.state !== 'HITSTUN') {
    const { ctx } = this;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const p2 = engine.state.fighters.at(1);
    const camX = w / 2 - toPixels((p1.x + p2.x) / 2) * 0.65;
    const px = camX + toPixels(p1.x);
    const py = h - 88 + toPixels(p1.y) - 70;

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px + p1.facing * 18, py, 52, p1.facing === 1 ? -1.1 : Math.PI - 1.1, p1.facing === 1 ? 1.1 : Math.PI + 1.1);
    ctx.stroke();
    ctx.restore();
  }
};
