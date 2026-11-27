class Renderer {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
    this.showHitboxes = false;
  }

  render(engine) {
    const { ctx } = this;
    const state = engine.state;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    const [p1, p2] = state.fighters;
    const midX = toPixels((p1.x + p2.x) / 2);
    const shakeX = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * 2.2 : 0;
    const shakeY = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake * 2.2 : 0;
    const camX = w / 2 - midX * 0.65 + shakeX;
    const floorY = h - 88 + shakeY;

    this.drawStage(state.frame, camX, floorY, w, h, toPixels(state.stageWidth));
    this.drawFighter(p1, state.frame, camX, floorY);
    this.drawFighter(p2, state.frame, camX, floorY);
    this.drawProjectiles(state, camX, floorY);
    this.drawHitSparks(state, camX, floorY);

    if (this.showHitboxes) this.drawDebugBoxes(engine, camX, floorY);

    ctx.restore();
    this.drawHUD(state, w, h);
  }

  drawStage(frame, camX, floorY, w, h, stageHalfW) {
    const { ctx } = this;

    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#050816');
    sky.addColorStop(0.55, '#111936');
    sky.addColorStop(1, '#261729');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    const moonX = w * 0.72 + (camX - w / 2) * 0.12;
    const moonY = 125;
    const halo = ctx.createRadialGradient(moonX, moonY, 15, moonX, moonY, 130);
    halo.addColorStop(0, 'rgba(254, 243, 199, 0.45)');
    halo.addColorStop(0.5, 'rgba(251, 191, 36, 0.12)');
    halo.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0b1024';
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    for (let x = -200; x <= w + 200; x += 160) {
      const peak = Math.sin(x * 0.01) * 55 + 140;
      ctx.lineTo(x + (camX - w / 2) * 0.2, floorY - peak);
    }
    ctx.lineTo(w + 200, floorY);
    ctx.closePath();
    ctx.fill();

    const dojoLeft = camX - stageHalfW - 80;
    const dojoWidth = stageHalfW * 2 + 160;

    const shojiGrad = ctx.createLinearGradient(0, floorY - 290, 0, floorY);
    shojiGrad.addColorStop(0, '#451a03');
    shojiGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = shojiGrad;
    ctx.fillRect(dojoLeft, floorY - 290, dojoWidth, 290);

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.14)';
    ctx.lineWidth = 2;
    for (let x = dojoLeft; x <= dojoLeft + dojoWidth; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, floorY - 290);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    for (let y = floorY - 290; y <= floorY; y += 48) {
      ctx.beginPath();
      ctx.moveTo(dojoLeft, y);
      ctx.lineTo(dojoLeft + dojoWidth, y);
      ctx.stroke();
    }

    const scrollX = camX;
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(scrollX - 42, floorY - 255, 84, 155);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 4;
    ctx.strokeRect(scrollX - 42, floorY - 255, 84, 155);
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 18px serif';
    ctx.textAlign = 'center';
    ctx.fillText('MISTRZ', scrollX, floorY - 172);

    for (let x = -stageHalfW; x <= stageHalfW; x += 280) {
      const px = camX + x;
      const pGrad = ctx.createLinearGradient(px - 20, 0, px + 20, 0);
      pGrad.addColorStop(0, '#450a0a');
      pGrad.addColorStop(0.5, '#991b1b');
      pGrad.addColorStop(1, '#2b0606');
      ctx.fillStyle = pGrad;
      ctx.fillRect(px - 20, floorY - 320, 40, 320);

      const sway = Math.sin(frame * 0.04 + x) * 4;
      const lx = px + sway;
      const ly = floorY - 245;
      const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 65);
      lGlow.addColorStop(0, 'rgba(251, 146, 60, 0.65)');
      lGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(lx, ly, 65, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 12, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, '#78350f');
    floorGrad.addColorStop(0.3, '#451a03');
    floorGrad.addColorStop(1, '#1c0a00');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();
  }
  drawFighter(f, frame, camX, floorY) {
    const { ctx } = this;
    const x = camX + toPixels(f.x);
    const y = floorY + toPixels(f.y);
    const dir = f.facing;
    const isKamil = f.name === 'KAMIL';
    const breathe = Math.sin(frame * 0.12 + f.index) * 2.5;
    const walkPhase = (f.state === 'WALK_FORWARD' || f.state === 'WALK_BACK') ? frame * 0.28 : 0;

    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(0, -toPixels(f.y), 40, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.superMeter >= 1000) {
      const aura = ctx.createRadialGradient(0, -72, 10, 0, -72, 88);
      aura.addColorStop(0, isKamil ? 'rgba(56, 189, 248, 0.38)' : 'rgba(250, 204, 21, 0.38)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -72, 88 + Math.sin(frame * 0.3) * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(dir, 1);

    if (f.state === 'KNOCKDOWN') {
      this.drawJointLimb(-48, -14, 0, -18, 48, -12, 16, isKamil ? '#e2e8f0' : '#991b1b', '#0f172a');
      ctx.fillStyle = '#f5d0a9';
      ctx.beginPath();
      ctx.arc(-52, -16, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    let strikeAmt = 0;
    let torsoLean = 6;
    let isKick = false;
    let isActive = false;
    let isUppercut = false;
    let isLow = false;

    if (f.state === 'ATTACK' && f.currentMove) {
      const m = f.currentMove;
      const sf = f.stateFrame;
      isKick = m.id.includes('K');
      isUppercut = m.id.startsWith('DP') || m.id === 'CR_HP';
      isLow = m.id === 'CR_LK' || m.id === 'CR_HK';
      isActive = sf >= m.startup && sf < m.startup + m.active;

      if (sf < m.startup) {
        const t = sf / Math.max(1, m.startup);
        strikeAmt = -0.35 * Math.sin(t * Math.PI * 0.5);
        torsoLean = -10 * t;
      } else if (sf < m.startup + m.active) {
        strikeAmt = 1.0;
        torsoLean = isUppercut ? -6 : 22;
      } else {
        const recT = (sf - (m.startup + m.active)) / Math.max(1, m.recovery);
        strikeAmt = Math.max(0, 1.0 - recT * 1.15);
        torsoLean = 22 * (1 - recT) + 6 * recT;
      }
    } else if (f.state === 'HITSTUN') {
      torsoLean = -22;
    } else if (f.state === 'BLOCKSTUN') {
      torsoLean = -12;
    }

    const crouch = f.state === 'CROUCH' || (f.currentMove && f.currentMove.id.startsWith('CR_'));
    const hipX = crouch ? -4 : 0;
    const hipY = crouch ? -46 : -68 + breathe * 0.3;
    const shoulderX = hipX + torsoLean;
    const shoulderY = (crouch ? -84 : -118) + breathe;
    const headX = shoulderX + 4;
    const headY = shoulderY - 21;

    const giMain = f.state === 'HITSTUN' ? '#fca5a5' : (isKamil ? '#f8fafc' : '#dc2626');
    const pantsCol = isKamil ? '#e2e8f0' : '#1e293b';
    const skinCol = '#f5d0a9';

    const stride = walkPhase ? Math.sin(walkPhase) * 18 : 0;
    const backAnkleX = crouch ? -28 : -22 - stride;
    const backKneeX = (hipX + backAnkleX) * 0.5 - 8;
    const backKneeY = hipY * 0.52;
    this.drawJointLimb(hipX - 4, hipY, backKneeX, backKneeY, backAnkleX, -5, 14, pantsCol, '#0f172a');

    let frontAnkleX = crouch ? 30 : 22 + stride;
    let frontAnkleY = -5;
    let frontKneeX = (hipX + frontAnkleX) * 0.5 + 12;
    let frontKneeY = hipY * 0.48;

    if (isKick && strikeAmt !== 0) {
      const ext = Math.max(0, strikeAmt);
      const targetX = isLow ? 88 : 84;
      const targetY = isLow ? -18 : (f.currentMove.id === 'ST_HK' ? -115 : -78);
      frontAnkleX = 22 + (targetX - 22) * ext;
      frontAnkleY = -5 + (targetY + 5) * ext;
      frontKneeX = hipX + (frontAnkleX - hipX) * 0.52;
      frontKneeY = hipY + (frontAnkleY - hipY) * 0.45 - 10 * ext;
    }
    this.drawJointLimb(hipX + 6, hipY, frontKneeX, frontKneeY, frontAnkleX, frontAnkleY, 15, pantsCol, '#0f172a');

    ctx.fillStyle = giMain;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 18, shoulderY);
    ctx.lineTo(shoulderX + 20, shoulderY);
    ctx.lineTo(hipX + 16, hipY + 4);
    ctx.lineTo(hipX - 16, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = f.accent;
    ctx.fillRect(hipX - 17, hipY - 4, 34, 9);
    ctx.strokeRect(hipX - 17, hipY - 4, 34, 9);
    const tailWave = Math.sin(frame * 0.22) * 7;
    this.drawJointLimb(hipX - 14, hipY + 2, hipX - 24, hipY + 14, hipX - 32, hipY + 26 + tailWave, 6, f.accent, '#0f172a');

    ctx.fillStyle = skinCol;
    ctx.beginPath();
    ctx.arc(headX, headY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isKamil ? '#1e293b' : '#fef08a';
    ctx.beginPath();
    ctx.arc(headX - 2, headY - 4, 15, Math.PI * 0.85, Math.PI * 2.1);
    ctx.fill();

    ctx.fillStyle = f.accent;
    ctx.fillRect(headX - 14, headY - 7, 30, 6);
    const hbWave = Math.sin(frame * 0.25 + f.index) * 8;
    this.drawJointLimb(headX - 14, headY - 4, headX - 26, headY + 2 + hbWave * 0.5, headX - 40, headY + 6 + hbWave, 5, f.accent, '#0f172a');

    let leadFistX = shoulderX + 28;
    let leadFistY = shoulderY + 12 + breathe;
    let rearFistX = shoulderX - 10;
    let rearFistY = shoulderY + 16 - breathe;

    if (!isKick && strikeAmt !== 0) {
      if (strikeAmt < 0) {
        leadFistX = shoulderX + 10;
        leadFistY = shoulderY + 18;
      } else {
        const reachX = isUppercut ? shoulderX + 36 : shoulderX + 86;
        const reachY = isUppercut ? shoulderY - 48 : (crouch ? shoulderY + 14 : shoulderY + 4);
        leadFistX = shoulderX + 28 + (reachX - (shoulderX + 28)) * strikeAmt;
        leadFistY = shoulderY + 12 + (reachY - (shoulderY + 12)) * strikeAmt;
        rearFistX = shoulderX - 18;
      }
    }

    this.drawJointLimb(shoulderX - 12, shoulderY + 4, rearFistX - 8, rearFistY + 12, rearFistX, rearFistY, 10, skinCol, '#0f172a');
    this.drawGlove(rearFistX, rearFistY, f.accent);

    const elbowX = (shoulderX + 12 + leadFistX) * 0.5 - 4;
    const elbowY = Math.max(shoulderY + 16, (shoulderY + leadFistY) * 0.5 + 10);
    this.drawJointLimb(shoulderX + 12, shoulderY + 4, elbowX, elbowY, leadFistX, leadFistY, 11, skinCol, '#0f172a');
    this.drawGlove(leadFistX, leadFistY, f.accent);

    if (isActive && f.currentMove) {
      ctx.save();
      if (f.currentMove.id === 'SUPER_ART') {
        const beam = ctx.createLinearGradient(25, 0, 330, 0);
        beam.addColorStop(0, '#ffffff');
        beam.addColorStop(0.3, isKamil ? '#38bdf8' : '#facc15');
        beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.ellipse(175, -95, 155, 42, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tipX = isKick ? frontAnkleX : leadFistX;
        const tipY = isKick ? frontAnkleY : leadFistY;
        ctx.strokeStyle = isKamil ? 'rgba(56, 189, 248, 0.9)' : 'rgba(250, 204, 21, 0.9)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(tipX - 16, tipY, 24, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (f.state === 'BLOCKSTUN') {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(shoulderX + 14, shoulderY + 15, 48, -Math.PI * 0.4, Math.PI * 0.4);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawJointLimb(x1, y1, mx, my, x2, y2, thickness, fill, stroke) {
    const { ctx } = this;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = thickness + 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = fill;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  drawGlove(x, y, color) {
    const { ctx } = this;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  drawProjectiles(state, camX, floorY) {
    const { ctx } = this;
    for (const p of state.projectiles) {
      const px = camX + toPixels(p.x);
      const py = floorY + toPixels(p.y);
      ctx.save();

      const tail = ctx.createLinearGradient(px, py, px - p.facing * 75, py);
      tail.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
      tail.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.moveTo(px, py - 18);
      ctx.lineTo(px - p.facing * 75, py);
      ctx.lineTo(px, py + 18);
      ctx.closePath();
      ctx.fill();

      const glow = ctx.createRadialGradient(px, py, 4, px, py, 28);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.45, '#38bdf8');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  drawHitSparks(state, camX, floorY) {
    const { ctx } = this;
    for (const sp of state.hitSparks) {
      const age = state.frame - sp.frame;
      const sx = camX + toPixels(sp.x);
      const sy = floorY + toPixels(sp.y);
      ctx.save();
      ctx.translate(sx, sy);

      ctx.strokeStyle = sp.isBlock ? '#38bdf8' : '#facc15';
      ctx.lineWidth = Math.max(1, 4 - age * 0.3);
      ctx.beginPath();
      ctx.arc(0, 0, 10 + age * 4.5, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + age * 0.1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 6, Math.sin(ang) * 6);
        ctx.lineTo(Math.cos(ang) * (18 + age * 4), Math.sin(ang) * (18 + age * 4));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawHUD(state, w, h) {
    const { ctx } = this;
    const [p1, p2] = state.fighters;
    const barW = Math.min(390, w * 0.37);
    const barH = 24;

    this.drawSlantedBar(32, 26, barW, barH, p1.hp / p1.maxHp, '#22c55e', false, 14);
    this.drawSlantedBar(w - 32 - barW, 26, barW, barH, p2.hp / p2.maxHp, '#22c55e', true, 14);

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, 38, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MISTRZ', w / 2, 42);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p1.name, 36, 72);
    ctx.textAlign = 'right';
    ctx.fillText(p2.name, w - 36, 72);

    const superW = Math.min(290, w * 0.29);
    this.drawSlantedBar(32, h - 42, superW, 16, p1.superMeter / 1000, '#38bdf8', false, 10);
    this.drawSlantedBar(w - 32 - superW, h - 42, superW, 16, p2.superMeter / 1000, '#38bdf8', true, 10);

    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = p1.superMeter >= 1000 ? '#facc15' : '#94a3b8';
    ctx.textAlign = 'left';
    ctx.fillText(p1.superMeter >= 1000 ? '★ SUPER MAX (↓↘→↓↘→+P)' : `SUPER ${Math.floor(p1.superMeter / 10)}%`, 36, h - 48);

    ctx.fillStyle = p2.superMeter >= 1000 ? '#facc15' : '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(p2.superMeter >= 1000 ? '★ SUPER MAX (↓↘→↓↘→+P)' : `SUPER ${Math.floor(p2.superMeter / 10)}%`, w - 36, h - 48);

    if (p2.comboCount > 1) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`${p2.comboCount} HITS! (${p2.comboDamage} DMG)`, 36, 125);
    }
    if (p1.comboCount > 1) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`${p1.comboCount} HITS! (${p1.comboDamage} DMG)`, w - 36, 125);
    }

    if (state.roundOver) {
      ctx.fillStyle = 'rgba(5, 8, 22, 0.84)';
      ctx.fillRect(0, h / 2 - 54, w, 108);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, h / 2 - 54, w, 108);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(state.winnerText, w / 2, h / 2 + 12);
    }
  }

  drawSlantedBar(x, y, w, h, ratio, color, alignRight, skew) {
    const { ctx } = this;
    const clamped = Math.max(0, Math.min(1, ratio));
    const s = alignRight ? -skew : skew;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + s, y);
    ctx.lineTo(x + w + s, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = '#090d16';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();

    ctx.clip();
    const fillW = w * clamped;
    const fillX = alignRight ? x + (w - fillW) : x;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    const baseCol = clamped < 0.25 && color === '#22c55e' ? '#ef4444' : color;
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, baseCol);
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(fillX - 20, y, fillW + 40, h);
    ctx.restore();
  }

  drawDebugBoxes(engine, camX, floorY) {
    const { ctx } = this;
    for (const f of engine.state.fighters) {
      this.strokeBox(engine.toWorldBox(f.x, f.y, f.facing, f.pushbox), camX, floorY, '#22c55e');
      for (const hb of engine.getHurtboxes(f)) this.strokeBox(hb, camX, floorY, '#3b82f6');

      if (f.state === 'ATTACK' && f.currentMove) {
        const m = f.currentMove;
        if (f.stateFrame >= m.startup && f.stateFrame < m.startup + m.active) {
          for (const hit of m.hitboxes) {
            this.strokeBox(engine.toWorldBox(f.x, f.y, f.facing, hit), camX, floorY, '#ef4444');
          }
        }
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      const label = f.currentMove ? `${f.currentMove.name} [${f.stateFrame}/${f.currentMove.totalFrames}]` : `${f.state} (${f.stateFrame})`;
      ctx.fillText(label, camX + toPixels(f.x), floorY + toPixels(f.y) - 165);
    }
  }

  strokeBox(box, camX, floorY, color) {
    const { ctx } = this;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(camX + toPixels(box.left), floorY + toPixels(box.top), toPixels(box.right - box.left), toPixels(box.bottom - box.top));
  }
}
