// Acoustic Polish-Dojo Web Audio Synthesizer (Taiko Drums, Plucked Cymbały/Lute, Bamboo Flute & Polish Folk Scales)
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

  // Warm Plucked String (Polish Cymbały / Lute) with Low-Pass Filter Envelope
  playPluck(freq, duration = 0.6, vol = 0.12, delay = 0) {
    if (this.muted || !this.ctx || freq <= 0) return;
    const t = this.ctx.currentTime + delay;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t); // Warm octave harmonic

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5.5, t);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.1, t + duration * 0.85);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + duration);
    osc2.stop(t + duration);
  }

  // Airy Bamboo / Highland Shepherd Flute (Soft Attack + Gentle Vibrato)
  playFlute(freq, duration = 0.7, vol = 0.08, delay = 0) {
    if (this.muted || !this.ctx || freq <= 0) return;
    const t = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(5.2, t);
    vibGain.gain.setValueAtTime(3.5, t);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    vibrato.start(t);
    osc.stop(t + duration);
    vibrato.stop(t + duration);
  }

  // Deep Booming Taiko War Drum
  playTaiko(pitch = 95, vol = 0.22, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.45, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(32, pitch * 0.48), t + 0.32);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.38);
  }

  // Crisp Wooden Dojo Clapper (Hyoshigi) / Forge Anvil Clink
  playWoodClack(freq = 920, vol = 0.06, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.06);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  playNoise(duration, filterFreq = 650, vol = 0.14) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
  }

  // --- ORGANIC MARTIAL-ARTS SOUND EFFECTS ---
  sfxMenuMove() { this.playWoodClack(780, 0.06); }
  sfxMenuSelect() {
    this.playPluck(440, 0.45, 0.11, 0);
    this.playPluck(659.25, 0.65, 0.12, 0.06);
  }
  sfxWhiff(heavy) {
    this.playNoise(heavy ? 0.15 : 0.09, heavy ? 420 : 720, heavy ? 0.13 : 0.08);
  }
  sfxHit(heavy) {
    this.playTaiko(heavy ? 115 : 155, heavy ? 0.28 : 0.18, 0);
    this.playNoise(heavy ? 0.14 : 0.08, heavy ? 680 : 950, heavy ? 0.18 : 0.11);
  }
  sfxBlock() {
    this.playWoodClack(620, 0.14, 0);
    this.playWoodClack(940, 0.10, 0.02);
  }
  sfxFireball() {
    this.playFlute(520, 0.28, 0.12, 0);
    this.playNoise(0.22, 900, 0.12);
  }
  sfxSuper() {
    this.playTaiko(75, 0.30, 0);
    this.playPluck(329.6, 0.7, 0.14, 0.02);
    this.playPluck(493.9, 0.8, 0.14, 0.08);
    this.playFlute(659.3, 0.9, 0.12, 0.12);
  }
  sfxKO() {
    this.playTaiko(62, 0.36, 0);
    this.playPluck(220, 1.3, 0.16, 0.05);
    this.playPluck(329.6, 1.4, 0.14, 0.12);
  }
}

const sfx = new ArcadeAudio();

window.addEventListener('keydown', (e) => {
  sfx.unlock();
  if (e.code === 'KeyV') sfx.muted = !sfx.muted;
  if (menuState.screen !== 'PLAYING' || paused) {
    if (e.code === 'KeyW' || e.code === 'KeyS' || e.code === 'KeyA' || e.code === 'KeyD' || e.code.startsWith('Arrow')) {
      sfx.sfxMenuMove();
    } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyU') {
      sfx.sfxMenuSelect();
    }
  }
});
window.addEventListener('pointerdown', () => sfx.unlock());
// --- 4 ACOUSTIC POLISH-DOJO SOUNDTRACKS ---
const MUSIC_TRACKS = {
  // 1. Menu & Cutscenes: "Wiatr nad Tatrami" (Polish Highland Dorian scale on Plucked Lute + Shepherd Flute)
  MENU: {
    stepSec: 0.34,
    taiko: Array.of(85, 0, 0, 0, 72, 0, 0, 0),
    pluck: Array.of(146.83, 220.0, 293.66, 329.63, 349.23, 329.63, 293.66, 220.0), // D Dorian (D A D E F E D A)
    flute: Array.of(587.33, 0, 0, 659.25, 698.46, 0, 587.33, 523.25),
    wood:  Array.of(0, 0, 0, 0, 0, 0, 880, 0),
  },
  // 2. Iska: "Krakowski Polonez Ognia" (Driving 3/4 Polish Polonaise Rhythm + Plucked Cymbały)
  ISKA: {
    stepSec: 0.19,
    taiko: Array.of(105, 0, 92, 92, 105, 0, 92, 0, 82, 0, 92, 92), // Classic Polonaise DUM - da-da - DUM cadence
    pluck: Array.of(164.81, 246.94, 329.63, 392.0, 369.99, 329.63, 293.66, 329.63, 246.94, 293.66, 329.63, 246.94),
    flute: Array.of(659.25, 0, 0, 783.99, 739.99, 0, 659.25, 0, 587.33, 0, 659.25, 0),
    wood:  Array.of(980, 0, 1180, 1180, 980, 0, 1180, 0, 980, 0, 1180, 1180),
  },
  // 3. Kowal: "Kuźnia w Górach" (Heavy Taiko War Drums + Iron Anvil Chimes + Low Drone)
  KOWAL: {
    stepSec: 0.28,
    taiko: Array.of(68, 0, 68, 82, 62, 0, 68, 0),
    pluck: Array.of(110.0, 164.81, 220.0, 261.63, 246.94, 196.0, 164.81, 146.83), // Deep A minor highland drone
    flute: Array.of(329.63, 0, 392.0, 0, 369.99, 0, 293.66, 0),
    wood:  Array.of(0, 0, 1480, 0, 0, 0, 1320, 1480), // Forged iron anvil strikes
  },
  // 4. Jaskółka: "Cień nad Wawelem" (Fast Nocturnal Cymbały Arpeggios + Bamboo Night Flute)
  JASKOLKA: {
    stepSec: 0.16,
    taiko: Array.of(98, 0, 0, 88, 0, 98, 0, 0),
    pluck: Array.of(196.0, 293.66, 392.0, 466.16, 587.33, 466.16, 392.0, 293.66), // G minor nocturnal cymbały
    flute: Array.of(783.99, 0, 932.33, 880.0, 783.99, 0, 698.46, 783.99),
    wood:  Array.of(1120, 0, 0, 1340, 0, 1120, 0, 1340),
  },
};

function updateMusicSequencer() {
  if (!sfx.ctx || sfx.muted || paused) return;

  const desired =
    menuState.screen !== 'PLAYING'
      ? 'MENU'
      : activeEnemyId === 'KOWAL'
      ? 'KOWAL'
      : activeEnemyId === 'JASKOLKA'
      ? 'JASKOLKA'
      : 'ISKA';

  if (sfx.currentTrack !== desired) {
    sfx.currentTrack = desired;
    sfx.step = 0;
    sfx.nextNoteTime = sfx.ctx.currentTime + 0.05;
  }

  const track = MUSIC_TRACKS[desired];
  if (!track) return;

  while (sfx.nextNoteTime < sfx.ctx.currentTime + 0.14) {
    const len = track.pluck.length;
    const idx = sfx.step % len;
    const delay = Math.max(0, sfx.nextNoteTime - sfx.ctx.currentTime);

    const tPitch = track.taiko.at(idx);
    const pFreq = track.pluck.at(idx);
    const fFreq = track.flute.at(idx);
    const wFreq = track.wood.at(idx);

    if (tPitch > 0) sfx.playTaiko(tPitch, 0.16, delay);
    if (pFreq > 0) sfx.playPluck(pFreq, track.stepSec * 2.4, 0.09, delay);
    if (fFreq > 0) sfx.playFlute(fFreq, track.stepSec * 2.8, 0.065, delay);
    if (wFreq > 0) sfx.playWoodClack(wFreq, 0.04, delay);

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
