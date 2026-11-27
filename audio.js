// Procedural Web Audio API Sound Effects & 3-Track Arcade Soundtrack
class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.currentTrack = '';
    this.step = 0;
    this.nextNoteTime = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, endFreq, duration, type = 'triangle', vol = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  playNoise(duration, filterFreq = 800, vol = 0.15) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
  }

  // --- SOUND EFFECTS ---
  sfxMenuMove() { this.playTone(520, 620, 0.06, 'square', 0.06); }
  sfxMenuSelect() {
    this.playTone(587, 880, 0.1, 'square', 0.09, 0);
    this.playTone(880, 1174, 0.14, 'square', 0.09, 0.07);
  }
  sfxWhiff(heavy) {
    this.playNoise(heavy ? 0.14 : 0.08, heavy ? 420 : 780, heavy ? 0.12 : 0.07);
  }
  sfxHit(heavy) {
    this.playTone(heavy ? 145 : 210, 38, heavy ? 0.22 : 0.12, 'sawtooth', heavy ? 0.24 : 0.16);
    this.playNoise(heavy ? 0.16 : 0.09, heavy ? 550 : 950, heavy ? 0.2 : 0.12);
  }
  sfxBlock() {
    this.playTone(760, 420, 0.09, 'square', 0.12);
    this.playTone(1140, 880, 0.07, 'triangle', 0.09);
  }
  sfxFireball() {
    this.playTone(680, 190, 0.24, 'sawtooth', 0.14);
  }
  sfxSuper() {
    this.playTone(220, 880, 0.35, 'sawtooth', 0.18, 0);
    this.playTone(330, 1320, 0.4, 'square', 0.14, 0.08);
  }
  sfxKO() {
    this.playTone(180, 42, 0.75, 'sawtooth', 0.26, 0);
    this.playTone(130, 35, 0.85, 'triangle', 0.24, 0.12);
    this.playNoise(0.45, 320, 0.22);
  }
}

const sfx = new ArcadeAudio();

// Unlock Web Audio on first keypress or click + Toggle Mute with [V]
window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (e.code === 'KeyV') {
    sfx.muted = !sfx.muted;
  }
  if (menuState.screen !== 'PLAYING' || paused) {
    if (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'KeyA' || e.code === 'KeyD' || e.code.startsWith('Arrow')) {
      sfx.sfxMenuMove();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      sfx.sfxMenuSelect();
    }
  }
});
window.addEventListener('pointerdown', () => sfx.unlock());
// --- 3 LOOPING ARCADE SOUNDTRACKS (MENU, ISKA, KOWAL) ---
const MUSIC_TRACKS = {
  MENU: {
    stepSec: 0.24,
    bass: Array.of(146.8, 0, 146.8, 174.6, 130.8, 0, 110.0, 130.8), // D minor meditative pulse
    lead: Array.of(587.3, 0, 523.3, 440.0, 392.0, 440.0, 523.3, 0),
    wave: 'triangle',
    vol: 0.055,
  },
  ISKA: {
    stepSec: 0.145, // Fast 142 BPM high-energy rushdown theme
    bass: Array.of(164.8, 164.8, 196.0, 164.8, 220.0, 196.0, 146.8, 164.8), // E minor arcade rock
    lead: Array.of(659.3, 784.0, 987.8, 784.0, 880.0, 784.0, 659.3, 587.3),
    wave: 'square',
    vol: 0.05,
  },
  KOWAL: {
    stepSec: 0.22, // Heavy, stomping 108 BPM forge-boss theme
    bass: Array.of(98.0, 0, 98.0, 98.0, 116.5, 0, 87.3, 82.4), // Low G / F# industrial anvil stomp
    lead: Array.of(293.7, 0, 349.2, 329.6, 261.6, 0, 246.9, 220.0),
    wave: 'sawtooth',
    vol: 0.055,
  },
};

function updateMusicSequencer() {
  if (!sfx.ctx || sfx.muted || paused) return;

  const desired =
    menuState.screen !== 'PLAYING'
      ? 'MENU'
      : activeEnemyId === 'KOWAL'
      ? 'KOWAL'
      : 'ISKA';

  if (sfx.currentTrack !== desired) {
    sfx.currentTrack = desired;
    sfx.step = 0;
    sfx.nextNoteTime = sfx.ctx.currentTime + 0.05;
  }

  const track = MUSIC_TRACKS[desired];
  if (!track) return;

  while (sfx.nextNoteTime < sfx.ctx.currentTime + 0.12) {
    const idx = sfx.step % track.bass.length;
    const bassFreq = track.bass[idx];
    const leadFreq = track.lead[idx];
    const delay = Math.max(0, sfx.nextNoteTime - sfx.ctx.currentTime);

    if (bassFreq > 0) {
      sfx.playTone(bassFreq, bassFreq * 0.98, track.stepSec * 0.85, 'triangle', track.vol * 1.3, delay);
    }
    if (leadFreq > 0) {
      sfx.playTone(leadFreq, leadFreq, track.stepSec * 0.75, track.wave, track.vol * 0.85, delay);
    }
    // Kowal's metallic forge anvil clink on beat 3 & 7
    if (desired === 'KOWAL' && (idx === 2 || idx === 6)) {
      sfx.playTone(1320, 980, 0.08, 'square', 0.03, delay);
    }

    sfx.step++;
    sfx.nextNoteTime += track.stepSec;
  }
}

// --- HOOK COMBAT EVENTS FOR AUTOMATIC SFX ---
const _origStartMoveAudio = GameEngine.prototype.startMove;
GameEngine.prototype.startMove = function (f, move) {
  const prevState = f.state;
  const prevFrame = f.stateFrame;
  _origStartMoveAudio.call(this, f, move);

  if (f.state === 'ATTACK' && (prevState !== 'ATTACK' || prevFrame !== f.stateFrame)) {
    if (move.id === 'SUPER_ART') sfx.sfxSuper();
    else if (move.id.startsWith('QCF') && f.name !== 'KOWAL') sfx.sfxFireball();
    else sfx.sfxWhiff(move.id.includes('H') || move.id.startsWith('DP') || move.id.startsWith('QCB'));
  }
};

const _origApplyHitAudio = GameEngine.prototype.applyHit;
GameEngine.prototype.applyHit = function (atk, def, hb, sx, sy) {
  const prevRoundOver = this.state.roundOver;
  _origApplyHitAudio.call(this, atk, def, hb, sx, sy);

  if (!prevRoundOver && this.state.roundOver) {
    sfx.sfxKO();
  } else if (def.state === 'BLOCKSTUN') {
    sfx.sfxBlock();
  } else {
    sfx.sfxHit(hb.damage >= 70);
  }
};

const _origTickAudio = GameEngine.prototype.tick;
GameEngine.prototype.tick = function (p1Btns, p2Btns) {
  updateMusicSequencer();
  _origTickAudio.call(this, p1Btns, p2Btns);
};

// Show subtle [V] Audio Status indicator in top-left corner
const _origDrawHUDAudio = Renderer.prototype.drawHUD;
Renderer.prototype.drawHUD = function (state, w, h) {
  _origDrawHUDAudio.call(this, state, w, h);
  const { ctx } = this;
  ctx.save();
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = sfx.muted ? '#f87171' : '#94a3b8';
  ctx.fillText(sfx.muted ? '[V] AUDIO: MUTED' : '[V] AUDIO: ON', 148, 92);
  ctx.restore();
};
