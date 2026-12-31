// =========================================================================
// SWALLOW • Slime Battle — Adaptive Web Audio BGM & Foley Synth Engine
// =========================================================================
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// 4-bar (64 16th-note step) procedural stage themes, zero external audio assets.
const STAGE_TRACKS = {
  plaza: {
    // Gummy Park — Bouncy Toy-Pop (C Major, 118 BPM)
    bpm: 118,
    root: 60,
    scaleIntervals: [0, 2, 4, 7, 9],
    leadWave: 'triangle',
    chordWave: 'sine',
    bassWave: 'triangle',
    chords: [
      [60, 64, 67], // C
      [57, 60, 64], // Am
      [53, 57, 60], // F
      [55, 59, 62]  // G
    ],
    bass: [
      48, 0, 0, 48,  0, 0, 55, 0,  48, 0, 52, 0,  55, 0, 52, 0,
      45, 0, 0, 45,  0, 0, 52, 0,  45, 0, 48, 0,  52, 0, 48, 0,
      41, 0, 0, 41,  0, 0, 48, 0,  41, 0, 45, 0,  48, 0, 45, 0,
      43, 0, 0, 43,  0, 0, 50, 0,  43, 0, 47, 0,  50, 0, 55, 0
    ],
    melody: [
      72, 0, 76, 0,  79, 0, 76, 72,  74, 0, 76, 0,  72, 0, 0, 0,
      76, 0, 79, 0,  81, 0, 79, 76,  72, 0, 74, 0,  76, 0, 0, 0,
      77, 0, 76, 0,  72, 0, 69, 0,   72, 0, 74, 0,  76, 0, 79, 0,
      74, 0, 79, 0,  81, 0, 79, 74,  76, 0, 74, 0,  72, 0, 0, 0
    ],
    sparkle: [84, 0, 79, 0, 88, 0, 79, 0, 84, 0, 81, 0, 88, 0, 86, 0],
    drums: 'pop'
  },
  canal: {
    // Swiss Soda — Breezy City-Pop / Bossa (F Major, 114 BPM)
    bpm: 114,
    root: 65,
    scaleIntervals: [0, 2, 4, 7, 9],
    leadWave: 'sine',
    chordWave: 'triangle',
    bassWave: 'sine',
    chords: [
      [65, 69, 72, 76], // Fmaj7
      [62, 65, 69, 72], // Dm7
      [67, 70, 74, 77], // Gm7
      [60, 64, 67, 70]  // C7
    ],
    bass: [
      41, 0, 0, 41,  0, 0, 48, 0,  0, 41, 0, 0,  48, 0, 45, 0,
      50, 0, 0, 50,  0, 0, 45, 0,  0, 50, 0, 0,  45, 0, 48, 0,
      43, 0, 0, 43,  0, 0, 50, 0,  0, 43, 0, 0,  50, 0, 46, 0,
      48, 0, 0, 48,  0, 0, 43, 0,  0, 48, 0, 52, 55, 0, 52, 0
    ],
    melody: [
      77, 0, 0, 81,  0, 79, 0, 77,  76, 0, 72, 0,  0, 0, 74, 0,
      77, 0, 0, 74,  0, 72, 0, 69,  72, 0, 74, 0,  77, 0, 0, 0,
      79, 0, 0, 81,  0, 84, 0, 81,  79, 0, 77, 0,  74, 0, 0, 0,
      76, 0, 79, 0,  81, 0, 79, 0,  76, 0, 72, 0,  74, 0, 0, 0
    ],
    sparkle: [89, 0, 84, 0, 86, 0, 81, 0, 89, 0, 88, 0, 84, 0, 81, 0],
    drums: 'bossa'
  },
  ring: {
    // Night Festival — Taiko & Yo-Pentatonic Groove (D Minor, 124 BPM)
    bpm: 124,
    root: 62,
    scaleIntervals: [0, 3, 5, 7, 10],
    leadWave: 'triangle',
    chordWave: 'sine',
    bassWave: 'triangle',
    chords: [
      [62, 65, 69], // Dm
      [58, 62, 65], // Bb
      [60, 64, 67], // C
      [62, 65, 69]  // Dm
    ],
    bass: [
      50, 0, 50, 0,  0, 50, 57, 0,  50, 0, 55, 0,  57, 0, 55, 0,
      46, 0, 46, 0,  0, 46, 53, 0,  46, 0, 50, 0,  53, 0, 50, 0,
      48, 0, 48, 0,  0, 48, 55, 0,  48, 0, 52, 0,  55, 0, 52, 0,
      50, 0, 50, 53, 55, 0, 57, 0,  50, 0, 57, 0,  55, 0, 53, 0
    ],
    melody: [
      74, 0, 77, 0,  79, 0, 81, 79,  77, 0, 74, 0,  72, 0, 74, 0,
      79, 0, 81, 0,  84, 0, 81, 79,  77, 0, 79, 0,  74, 0, 0, 0,
      79, 0, 77, 0,  74, 0, 72, 0,   74, 0, 77, 0,  79, 0, 81, 0,
      86, 0, 84, 0,  81, 0, 79, 77,  79, 0, 77, 0,  74, 0, 0, 0
    ],
    sparkle: [86, 0, 81, 0, 84, 0, 79, 0, 86, 0, 89, 0, 86, 0, 81, 0],
    drums: 'taiko'
  },
  hill: {
    // Parfait Hill — Uplifting Step-Pop & Bell Arpeggios (G Major, 126 BPM)
    bpm: 126,
    root: 67,
    scaleIntervals: [0, 2, 4, 7, 9],
    leadWave: 'sine',
    chordWave: 'triangle',
    bassWave: 'triangle',
    chords: [
      [67, 71, 74], // G
      [64, 67, 71], // Em
      [60, 64, 67], // C
      [62, 66, 69]  // D
    ],
    bass: [
      43, 0, 55, 0,  43, 0, 50, 0,  43, 0, 55, 0,  47, 0, 50, 0,
      40, 0, 52, 0,  40, 0, 47, 0,  40, 0, 52, 0,  43, 0, 47, 0,
      48, 0, 60, 0,  48, 0, 55, 0,  48, 0, 52, 0,  55, 0, 52, 0,
      50, 0, 62, 0,  50, 0, 57, 0,  50, 0, 54, 0,  57, 0, 55, 0
    ],
    melody: [
      79, 0, 83, 0,  86, 0, 83, 0,  81, 0, 79, 0,  74, 0, 76, 0,
      79, 0, 81, 0,  83, 0, 86, 0,  88, 0, 86, 0,  83, 0, 0, 0,
      84, 0, 83, 0,  79, 0, 76, 0,  79, 0, 81, 0,  83, 0, 79, 0,
      81, 0, 86, 0,  88, 0, 86, 83, 81, 0, 79, 0,  79, 0, 0, 0
    ],
    sparkle: [91, 0, 86, 0, 83, 0, 86, 0, 91, 0, 93, 0, 91, 0, 86, 0],
    drums: 'step'
  },
  pinball: {
    // Pop Pinball — Arcade Chip-Funk Pop (Eb Major, 132 BPM)
    bpm: 132,
    root: 63,
    scaleIntervals: [0, 2, 4, 7, 9],
    leadWave: 'square',
    chordWave: 'triangle',
    bassWave: 'sawtooth',
    chords: [
      [63, 67, 70], // Eb
      [60, 63, 67], // Cm
      [56, 60, 63], // Ab
      [58, 62, 65]  // Bb
    ],
    bass: [
      51, 0, 51, 0,  0, 51, 58, 0,  51, 0, 55, 0,  58, 0, 63, 0,
      48, 0, 48, 0,  0, 48, 55, 0,  48, 0, 51, 0,  55, 0, 60, 0,
      44, 0, 44, 0,  0, 44, 51, 0,  44, 0, 48, 0,  51, 0, 56, 0,
      46, 0, 46, 0,  53, 0, 58, 0,  46, 0, 50, 0,  53, 0, 58, 0
    ],
    melody: [
      75, 0, 79, 82,  0, 79, 75, 0,  77, 0, 79, 0,  82, 0, 0, 0,
      84, 0, 82, 79,  0, 75, 77, 0,  79, 0, 75, 0,  72, 0, 0, 0,
      80, 0, 79, 0,   75, 0, 72, 0,  75, 0, 79, 0,  82, 0, 84, 0,
      82, 0, 84, 87,  0, 84, 82, 0,  79, 0, 77, 0,  75, 0, 0, 0
    ],
    sparkle: [87, 0, 82, 0, 91, 0, 87, 0, 94, 0, 91, 0, 87, 0, 82, 0],
    drums: 'arcade'
  },
  maze: {
    // Wonder Maze — Royal Baroque-Pop Harpsichord & Celesta Groove (A Minor / C Major Royal Garden, 122 BPM)
    bpm: 122,
    root: 60,
    scaleIntervals: [0, 2, 4, 7, 9],
    leadWave: 'triangle',
    chordWave: 'triangle',
    bassWave: 'sine',
    chords: [
      [57, 60, 64], // Am
      [53, 57, 60], // F
      [60, 64, 67], // C
      [55, 59, 62]  // G
    ],
    bass: [
      45, 0, 52, 0,  45, 0, 48, 0,  45, 0, 52, 0,  57, 0, 52, 0,
      41, 0, 48, 0,  41, 0, 45, 0,  41, 0, 48, 0,  53, 0, 48, 0,
      48, 0, 55, 0,  48, 0, 52, 0,  48, 0, 55, 0,  60, 0, 55, 0,
      43, 0, 50, 0,  43, 0, 47, 0,  43, 0, 50, 55, 52, 0, 50, 0
    ],
    melody: [
      81, 0, 79, 76,  72, 0, 76, 0,  79, 0, 81, 0,  84, 0, 81, 0,
      77, 0, 76, 72,  69, 0, 72, 0,  76, 0, 77, 0,  81, 0, 79, 0,
      76, 0, 79, 84,  83, 0, 79, 0,  76, 0, 79, 0,  84, 0, 86, 0,
      83, 0, 79, 74,  76, 0, 79, 0,  83, 0, 81, 79, 76, 0, 0, 0
    ],
    sparkle: [88, 0, 84, 0, 81, 0, 84, 0, 91, 0, 88, 0, 84, 0, 83, 0],
    drums: 'baroque'
  }
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmMuted = false;
    this.sfxMuted = false;

    this.master = null;
    this.sfxBus = null;
    this.bgmBus = null;
    this.bgmDuck = null;
    this.bgmFilter = null;
    this.delayIn = null;
    this.delayWet = null;
    this.noiseBuf = null;

    this.lastKnockAt = 0;
    this.lastHeartAt = 0;
    this.lastRumbleAt = 0;
    this.lastBumperAt = 0;
    this.lastBoostAt = 0;
    this.lastLandAt = 0;

    // Adaptive BGM state
    this.currentStage = 'plaza';
    this.bgmPlaying = false;
    this.bgmPaused = false;
    this.fever = false;
    this.goldenTime = false;
    this.threatLevel = 0;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.schedulerId = null;

    this.scale = [];
    this.rebuildScale();
  }

  rebuildScale() {
    const tr = STAGE_TRACKS[this.currentStage] || STAGE_TRACKS.plaza;
    const shift = this.goldenTime ? 2 : 0;
    const root = tr.root + shift;
    const notes = [];
    for (let oct = 0; oct < 3; oct++) {
      for (const iv of tr.scaleIntervals) {
        notes.push(mtof(root + oct * 12 + iv));
      }
    }
    this.scale = notes;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try { this.ctx = new AudioCtx(); } catch { return; }

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.92;
      this.master.connect(this.ctx.destination);

      // Dedicated SFX bus
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxMuted ? 0 : 1.0;
      this.sfxBus.connect(this.master);

      // Dedicated BGM chain: notes -> bgmFilter (threat lowpass) -> bgmDuck -> bgmBus -> master
      this.bgmBus = this.ctx.createGain();
      this.bgmBus.gain.value = this.bgmMuted ? 0 : 0.42;
      this.bgmBus.connect(this.master);

      this.bgmDuck = this.ctx.createGain();
      this.bgmDuck.gain.value = 1.0;
      this.bgmDuck.connect(this.bgmBus);

      this.bgmFilter = this.ctx.createBiquadFilter();
      this.bgmFilter.type = 'lowpass';
      this.bgmFilter.frequency.value = 16000;
      this.bgmFilter.Q.value = 0.7;
      this.bgmFilter.connect(this.bgmDuck);

      // Lightweight Fever Shimmer Delay Bus (SFX)
      this.delayIn = this.ctx.createGain();
      this.delayIn.gain.value = 0.0;
      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.145;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.28;
      this.delayWet = this.ctx.createGain();
      this.delayWet.gain.value = 0.34;

      this.delayIn.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(this.delayWet);
      this.delayWet.connect(this.sfxBus);

      // Pre-build 0.35s white noise buffer once (zero GC during play)
      const len = Math.floor(this.ctx.sampleRate * 0.35);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.bgmPlaying && !this.bgmPaused && !this.schedulerId) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.startScheduler();
    }
  }

  // -----------------------------------------------------------------------
  // MUTE & BUS CONTROLS
  // -----------------------------------------------------------------------
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.92;
    return this.muted;
  }

  setBgmMuted(flag) {
    this.bgmMuted = !!flag;
    if (this.bgmBus && this.ctx) {
      this.bgmBus.gain.setTargetAtTime(this.bgmMuted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  setSfxMuted(flag) {
    this.sfxMuted = !!flag;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(this.sfxMuted ? 0 : 1.0, this.ctx.currentTime, 0.03);
    }
  }

  canPlaySfx() {
    return !this.muted && !this.sfxMuted && !!this.ctx && !!this.sfxBus;
  }

  setFeverMix(active) {
    if (this.fever === active) return;
    this.fever = !!active;
    if (!this.ctx || !this.delayIn) return;
    const now = this.ctx.currentTime;
    this.delayIn.gain.setTargetAtTime(this.fever ? 0.55 : 0.06, now, 0.12);
  }

  setGoldenTime(active) {
    const next = !!active;
    if (this.goldenTime === next) return;
    this.goldenTime = next;
    this.rebuildScale();
  }

  setThreatIntensity(intensity = 0) {
    const clamped = Math.max(0, Math.min(1, intensity));
    if (Math.abs(clamped - this.threatLevel) < 0.03) return;
    this.threatLevel = clamped;
    if (!this.ctx || !this.bgmFilter) return;
    // Gently muffle BGM when a predator is closing in so heartbeat cuts through
    const cutoff = clamped > 0.05 ? 12000 * Math.pow(0.11, clamped) : 16000;
    this.bgmFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.12);
  }

  duckBGM(level = 0.42, hold = 0.28) {
    if (!this.ctx || !this.bgmDuck || this.muted || this.bgmMuted) return;
    const now = this.ctx.currentTime;
    this.bgmDuck.gain.cancelScheduledValues(now);
    this.bgmDuck.gain.setValueAtTime(this.bgmDuck.gain.value, now);
    this.bgmDuck.gain.linearRampToValueAtTime(level, now + 0.025);
    this.bgmDuck.gain.exponentialRampToValueAtTime(1.0, now + hold);
  }

  // -----------------------------------------------------------------------
  // PROCEDURAL ADAPTIVE BGM SEQUENCER
  // -----------------------------------------------------------------------
  startBGM(stageId = 'plaza') {
    this.currentStage = STAGE_TRACKS[stageId] ? stageId : 'plaza';
    this.goldenTime = false;
    this.threatLevel = 0;
    this.rebuildScale();
    this.bgmPlaying = true;
    this.bgmPaused = false;
    this.stepIndex = 0;

    if (this.ctx) {
      if (this.bgmFilter) {
        this.bgmFilter.frequency.setTargetAtTime(16000, this.ctx.currentTime, 0.05);
      }
      if (this.bgmDuck) {
        this.bgmDuck.gain.cancelScheduledValues(this.ctx.currentTime);
        this.bgmDuck.gain.setValueAtTime(1.0, this.ctx.currentTime);
      }
      this.nextStepTime = this.ctx.currentTime + 0.06;
      this.startScheduler();
    }
  }

  stopBGM() {
    this.bgmPlaying = false;
    this.bgmPaused = false;
    this.goldenTime = false;
    this.threatLevel = 0;
    this.rebuildScale();
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  pauseBGM() {
    this.bgmPaused = true;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  resumeBGM() {
    if (!this.bgmPlaying) return;
    this.bgmPaused = false;
    if (this.ctx) {
      this.nextStepTime = this.ctx.currentTime + 0.05;
      this.startScheduler();
    }
  }

  startScheduler() {
    if (this.schedulerId) clearInterval(this.schedulerId);
    this.schedulerId = setInterval(() => this.pumpBGM(), 35);
  }

  pumpBGM() {
    if (!this.bgmPlaying || this.bgmPaused || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    if (this.nextStepTime < now - 0.2) {
      this.nextStepTime = now + 0.04;
    }
    const tr = STAGE_TRACKS[this.currentStage] || STAGE_TRACKS.plaza;
    const bpm = tr.bpm * (this.goldenTime ? 1.08 : 1.0);
    const stepDur = 60 / bpm / 4; // 16th-note duration

    while (this.nextStepTime < now + 0.14) {
      if (!this.muted && !this.bgmMuted) {
        this.scheduleStep(tr, this.stepIndex, this.nextStepTime, stepDur);
      }
      this.nextStepTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  scheduleStep(tr, step, t, stepDur) {
    const transpose = this.goldenTime ? 2 : 0;
    const bar = Math.floor(step / 16);
    const inBar = step % 16;

    // 1. Drums (tailored per stage groove + boosted in Golden Time)
    this.scheduleDrum(tr.drums, inBar, t, this.fever || this.goldenTime);

    // 2. Bassline
    const bassMidi = tr.bass[step];
    if (bassMidi) {
      this.scheduleBgmNote(
        mtof(bassMidi + transpose),
        t,
        stepDur * 1.65,
        tr.bassWave,
        tr.bassWave === 'sawtooth' ? 0.13 : 0.20,
        tr.bassWave === 'sawtooth' ? 780 : 1200
      );
    }

    // 3. Chord Comping (syncopated on beats 0, 6, 12 for breezy bounce)
    if (inBar === 0 || inBar === 6 || (tr.drums === 'bossa' && inBar === 12) || (this.goldenTime && inBar === 10)) {
      const chord = tr.chords[bar];
      const dur = inBar === 0 ? stepDur * 3.4 : stepDur * 2.0;
      const vol = 0.055 / Math.sqrt(chord.length);
      for (let i = 0; i < chord.length; i++) {
        this.scheduleBgmNote(mtof(chord[i] + transpose), t, dur, tr.chordWave, vol, 2600);
      }
    }

    // 4. Stage Lead Melody
    const melMidi = tr.melody[step];
    if (melMidi) {
      const leadVol = tr.leadWave === 'square' ? 0.075 : 0.125;
      const leadCut = tr.leadWave === 'square' ? 1900 : 4200;
      this.scheduleBgmNote(mtof(melMidi + transpose), t, stepDur * 1.85, tr.leadWave, leadVol, leadCut);
    }

    // 5. Fever / Golden Time Sparkle Arpeggio Layer
    if (this.fever || this.goldenTime) {
      const spMidi = tr.sparkle[inBar];
      if (spMidi) {
        this.scheduleBgmNote(mtof(spMidi + transpose), t, stepDur * 0.9, 'sine', this.goldenTime ? 0.075 : 0.055, 6500);
      }
    }
  }

  scheduleBgmNote(freq, t, dur, wave, vol, cutoff = 3600) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    if (wave === 'square' || wave === 'sawtooth') {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(cutoff, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(240, cutoff * 0.35), t + dur);
      osc.connect(f);
      f.connect(g);
    } else {
      osc.connect(g);
    }
    g.connect(this.bgmFilter);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  scheduleDrum(style, inBar, t, intense) {
    const playKick = (vol = 0.28, startF = 128, endF = 42, dur = 0.12) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(startF, t);
      o.frequency.exponentialRampToValueAtTime(endF, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.bgmFilter);
      o.start(t);
      o.stop(t + dur + 0.02);
    };

    const playHat = (vol = 0.045, hpFreq = 7200, dur = 0.032) => {
      if (!this.noiseBuf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(hpFreq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.bgmFilter);
      src.start(t);
      src.stop(t + dur + 0.01);
    };

    const playClap = (vol = 0.095) => {
      if (!this.noiseBuf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, t);
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.bgmFilter);
      src.start(t);
      src.stop(t + 0.1);
    };

    if (style === 'taiko') {
      if (inBar === 0 || inBar === 6 || inBar === 8 || inBar === 14) playKick(0.30, 145, 52, 0.15);
      if (inBar === 4 || inBar === 12) playKick(0.22, 230, 120, 0.09); // Taiko rim hit
      if (intense && inBar % 2 === 1) playHat(0.04, 5800, 0.028);
    } else if (style === 'bossa') {
      if (inBar === 0 || inBar === 6 || inBar === 8 || inBar === 14) playKick(0.22, 110, 44, 0.11);
      if (inBar === 0 || inBar === 3 || inBar === 6 || inBar === 10 || inBar === 12) playHat(0.038, 4600, 0.026);
      if (intense && inBar % 2 === 0) playHat(0.042, 7800, 0.03);
    } else if (style === 'arcade') {
      if (inBar === 0 || inBar === 4 || inBar === 8 || inBar === 12) playKick(0.29, 140, 40, 0.11);
      if (inBar === 4 || inBar === 12) playClap(0.11);
      if (inBar % 2 === 0 || intense) playHat(inBar % 4 === 2 ? 0.06 : 0.035, 7600, 0.03);
    } else if (style === 'baroque') {
      // Crisp royal harpsichord-pop groove: bouncy timpani kick + brisk off-beat tick
      if (inBar === 0 || inBar === 6 || inBar === 10) playKick(0.24, 138, 52, 0.12);
      if (inBar === 4 || inBar === 12) playClap(0.072);
      if (inBar % 2 === 1 || (intense && inBar % 4 === 0)) playHat(inBar % 4 === 2 ? 0.052 : 0.032, 8200, 0.025);
    } else {
      // 'pop' & 'step'
      if (inBar === 0 || inBar === 8 || (style === 'step' && inBar === 10)) playKick(0.26, 125, 42, 0.11);
      if (inBar === 4 || inBar === 12) playClap(0.08);
      if (inBar % 4 === 2 || (intense && inBar % 2 === 1)) playHat(0.045, 7400, 0.03);
    }
  }

  // -----------------------------------------------------------------------
  // SFX OUTPUT ROUTING
  // -----------------------------------------------------------------------
  connectOut(node, pan = 0, sendDelay = false) {
    const dest = this.sfxBus || this.master;
    if (this.ctx.createStereoPanner && Math.abs(pan) > 0.02) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      p.connect(dest);
      if (sendDelay && this.delayIn) p.connect(this.delayIn);
      node.connect(p);
      return;
    }
    node.connect(dest);
    if (sendDelay && this.delayIn) node.connect(this.delayIn);
  }

  playClick() {
    if (!this.canPlaySfx() || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);
    src.connect(bp); bp.connect(g);
    this.connectOut(g, 0, false);
    src.start(now);
    src.stop(now + 0.022);
  }

  // Multi-layer size & material differentiated swallow foley (harmonically synced to stage key!)
  playSwallow(combo = 1, size = 0.6, isLandmark = false, isDrop = false, tierLevel = 1) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const idx = Math.min(Math.max(combo - 1, 0), this.scale.length - 1);
    const isLarge = size >= 1.95 || tierLevel >= 4;
    const isMedium = (size >= 1.05 && size < 1.95) || tierLevel === 3;
    const pitchScale = isLandmark ? 0.65 : isLarge ? 0.74 : isMedium ? 0.88 : 1.0;
    const f = this.scale[idx] * pitchScale;

    // 1. Marimba / tactile melodic core
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isDrop ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f * 0.78, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(f, now + 0.13);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isDrop ? 0.18 : 0.145, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isLarge ? 0.22 : 0.145));

    osc.connect(gain);
    this.connectOut(gain, (Math.random() - 0.5) * 0.18, true);
    osc.start(now);
    osc.stop(now + 0.24);

    // A short resonant bubble follows the bite, deeper for larger objects.
    if (now - (this.lastBubble ?? -1) > 0.038) {
      this.lastBubble = now;
      const bubble = this.ctx.createOscillator(), envelope = this.ctx.createGain();
      const pitch = Math.max(105, 305 - size * 63);
      bubble.frequency.setValueAtTime(pitch, now);
      bubble.frequency.exponentialRampToValueAtTime(pitch * 2.5, now + 0.065);
      bubble.frequency.exponentialRampToValueAtTime(pitch * 0.81, now + 0.145);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(0.13, now + 0.013);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.155);
      bubble.connect(envelope); this.connectOut(envelope, 0, false);
      bubble.start(now); bubble.stop(now + 0.16);
    }

    // Crisp transient for smaller props
    if (!isLarge && this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isMedium ? 1100 : 1900, now);
      bp.Q.value = 2.0;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.055, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      n.connect(bp); bp.connect(ng);
      this.connectOut(ng, 0, false);
      n.start(now); n.stop(now + 0.03);
    }

    // Fever shimmer 5th overtone when combo >= 5 or on bonus monolith drops
    if (combo >= 5 || isDrop) {
      const ov = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      ov.type = 'sine';
      ov.frequency.setValueAtTime(f * 1.5, now + 0.015);
      og.gain.setValueAtTime(0.0001, now + 0.015);
      og.gain.linearRampToValueAtTime(0.06, now + 0.03);
      og.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      ov.connect(og);
      this.connectOut(og, 0, true);
      ov.start(now + 0.015);
      ov.stop(now + 0.2);
    }

    // Medium falling air swoosh
    if (isMedium && this.noiseBuf) {
      const sw = this.ctx.createBufferSource();
      sw.buffer = this.noiseBuf;
      const fsw = this.ctx.createBiquadFilter();
      fsw.type = 'bandpass';
      fsw.frequency.setValueAtTime(920, now);
      fsw.frequency.exponentialRampToValueAtTime(280, now + 0.13);
      fsw.Q.value = 1.6;
      const swg = this.ctx.createGain();
      swg.gain.setValueAtTime(0.0001, now);
      swg.gain.linearRampToValueAtTime(0.075, now + 0.015);
      swg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      sw.connect(fsw); fsw.connect(swg);
      this.connectOut(swg, 0, false);
      sw.start(now); sw.stop(now + 0.16);
    }

    // Large building / landmark sub-bass & soft crumble
    if (isLarge || isLandmark) {
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(isLandmark ? 96 : 112, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + (isLandmark ? 0.34 : 0.22));
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(isLandmark ? 0.28 : 0.2, now + 0.014);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + (isLandmark ? 0.38 : 0.24));
      sub.connect(sg);
      this.connectOut(sg, 0, false);
      sub.start(now); sub.stop(now + 0.4);

      if (this.noiseBuf) {
        const cr = this.ctx.createBufferSource();
        cr.buffer = this.noiseBuf;
        const lpf = this.ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(520, now);
        lpf.frequency.exponentialRampToValueAtTime(140, now + 0.22);
        const crg = this.ctx.createGain();
        crg.gain.setValueAtTime(0.0001, now);
        crg.gain.linearRampToValueAtTime(0.11, now + 0.02);
        crg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        cr.connect(lpf); lpf.connect(crg);
        this.connectOut(crg, 0, false);
        cr.start(now); cr.stop(now + 0.26);
      }

      if (isLandmark) {
        this.duckBGM(0.42, 0.36);
        this.playChord([this.scale[0], this.scale[2], this.scale[3], this.scale[5]], 0.14);
      }
    }
  }

  playKnock(size = 1.6) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastKnockAt < 0.12) return;
    this.lastKnockAt = now;

    const base = Math.max(95, 250 - size * 36);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.52, now + 0.065);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    osc.connect(g);
    this.connectOut(g, 0, false);
    osc.start(now); osc.stop(now + 0.08);
  }

  // Elevation & Pinball stage new SFX
  playJumpPad() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.24);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g);
    this.connectOut(g, 0, true);
    osc.start(now); osc.stop(now + 0.3);

    // Bouncy jelly shimmer overtone
    const sh = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sh.type = 'triangle';
    sh.frequency.setValueAtTime(520, now + 0.03);
    sh.frequency.exponentialRampToValueAtTime(1240, now + 0.2);
    sg.gain.setValueAtTime(0.0001, now + 0.03);
    sg.gain.linearRampToValueAtTime(0.08, now + 0.05);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    sh.connect(sg);
    this.connectOut(sg, 0, true);
    sh.start(now + 0.03); sh.stop(now + 0.24);
  }

  playLand(dropHeight = 2.0) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastLandAt < 0.14) return;
    this.lastLandAt = now;
    const strength = Math.min(1, Math.max(0.3, dropHeight / 4.5));

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(215, now + 0.17);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.16 * strength, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(g);
    this.connectOut(g, 0, false);
    osc.start(now); osc.stop(now + 0.22);
  }

  playBumper(streak = 1) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBumperAt < 0.06) return;
    this.lastBumperAt = now;
    const idx = Math.min(Math.max(streak - 1, 0), this.scale.length - 1);
    const f = this.scale[idx] * 1.25;

    // Arcade pinball bell ping
    const bell = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(f * 1.5, now);
    bell.frequency.exponentialRampToValueAtTime(f, now + 0.045);
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(0.19, now + 0.006);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    bell.connect(bg);
    this.connectOut(bg, 0, true);
    bell.start(now); bell.stop(now + 0.26);

    // Snappy solenoid thump
    const kick = this.ctx.createOscillator();
    const kg = this.ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(220, now);
    kick.frequency.exponentialRampToValueAtTime(64, now + 0.09);
    kg.gain.setValueAtTime(0.0001, now);
    kg.gain.linearRampToValueAtTime(0.20, now + 0.005);
    kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    kick.connect(kg);
    this.connectOut(kg, 0, false);
    kick.start(now); kick.stop(now + 0.12);
  }

  playBoostPad() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBoostAt < 0.32) return;
    this.lastBoostAt = now;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(750, now);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 0.16);
    bp.Q.value = 1.8;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(bp); bp.connect(g);
    this.connectOut(g, 0, true);
    osc.start(now); osc.stop(now + 0.2);
  }

  // Off-screen threat proximity heartbeat (55Hz stereo-panned lub-dub)
  playHeartbeat(intensity = 0.5, pan = 0) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const interval = 0.72 - intensity * 0.36;
    if (now - this.lastHeartAt < interval) return;
    this.lastHeartAt = now;

    [0, 0.13].forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, t);
      osc.frequency.exponentialRampToValueAtTime(34, t + 0.11);
      const vol = (0.04 + intensity * 0.13) * (idx === 0 ? 1.0 : 0.72);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g);
      this.connectOut(g, pan, false);
      osc.start(t); osc.stop(t + 0.14);
    });
  }

  // Distant stereo-panned rumble when off-screen rival devours a building
  playDistantRumble(attenuation = 0.5, pan = 0) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastRumbleAt < 0.35) return;
    this.lastRumbleAt = now;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(82, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.28);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11 * attenuation, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.connect(g);
    this.connectOut(g, pan, false);
    osc.start(now); osc.stop(now + 0.32);
  }

  playItem(kind) {
    if (!this.canPlaySfx()) return;
    const s = this.scale;
    const seq =
      kind === 'giant'  ? [s[0] * 0.5, s[0], s[2], s[4], s[7]] :
      kind === 'vortex' ? [s[1], s[3], s[5], s[7], s[9]] :
      kind === 'surge'  ? [s[0] * 0.75, s[0], s[2], s[5]] :
      kind === 'magnet' ? [s[1], s[3], s[6]] :
                          [s[2], s[4], s[7]];
    this.playChord(seq, 0.12);
  }

  playDropImpact() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.5, 0.34);
    const now = this.ctx.currentTime;
    const w = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    w.type = 'sine';
    w.frequency.setValueAtTime(1180, now);
    w.frequency.exponentialRampToValueAtTime(220, now + 0.32);
    wg.gain.setValueAtTime(0.0001, now);
    wg.gain.linearRampToValueAtTime(0.09, now + 0.03);
    wg.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    w.connect(wg);
    this.connectOut(wg, 0, true);
    w.start(now); w.stop(now + 0.36);

    const t = now + 0.28;
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(110, t);
    sub.frequency.exponentialRampToValueAtTime(38, t + 0.35);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.linearRampToValueAtTime(0.22, t + 0.015);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    sub.connect(sg);
    this.connectOut(sg, 0, false);
    sub.start(t); sub.stop(t + 0.4);
  }

  playBombPop() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.36, 0.35);
    const now = this.ctx.currentTime;

    const boom = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    boom.type = 'sawtooth';
    boom.frequency.setValueAtTime(165, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.36);
    const bFilter = this.ctx.createBiquadFilter();
    bFilter.type = 'lowpass';
    bFilter.frequency.setValueAtTime(620, now);
    bFilter.frequency.exponentialRampToValueAtTime(110, now + 0.36);
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(0.24, now + 0.012);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    boom.connect(bFilter); bFilter.connect(bg);
    this.connectOut(bg, 0, false);
    boom.start(now); boom.stop(now + 0.4);

    if (this.noiseBuf) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuf;
      const nFilter = this.ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(1100, now);
      nFilter.frequency.exponentialRampToValueAtTime(280, now + 0.24);
      nFilter.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.18, now + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      noise.connect(nFilter); nFilter.connect(ng);
      this.connectOut(ng, 0, true);
      noise.start(now); noise.stop(now + 0.26);
    }

    const pop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(480, now + 0.03);
    pop.frequency.exponentialRampToValueAtTime(140, now + 0.22);
    pg.gain.setValueAtTime(0.0001, now + 0.03);
    pg.gain.linearRampToValueAtTime(0.11, now + 0.045);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    pop.connect(pg);
    this.connectOut(pg, 0, true);
    pop.start(now + 0.03); pop.stop(now + 0.26);
  }

  playGoldenTime() {
    this.setGoldenTime(true);
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.45, 0.36);
    const s = this.scale;
    this.playChord([s[0], s[2], s[3], s[5], s[7]], 0.13);
  }

  playChord(freqs, vol = 0.11) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    freqs.forEach((f, i) => {
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      osc.connect(g);
      this.connectOut(g, 0, true);
      osc.start(t); osc.stop(t + 0.26);
    });
  }

  playLevelUp() {
    const s = this.scale;
    this.playChord([s[0], s[3], s[5]], 0.11);
  }

  playRivalEat(isBounty = false) {
    if (isBounty) this.duckBGM(0.38, 0.36);
    const s = this.scale;
    this.playChord(isBounty ? [s[0], s[2], s[3], s[5], s[8]] : [s[0], s[2], s[5], s[7]], 0.13);
  }

  playEaten() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.32, 0.44);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.38);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(840, now);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.38);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(filter); filter.connect(g);
    this.connectOut(g, 0, false);
    osc.start(now); osc.stop(now + 0.44);
  }

  playTick(secLeft = 10) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const freq = secLeft <= 5 ? 980 + (5 - secLeft) * 65 : 880;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(secLeft <= 3 ? 0.1 : 0.07, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    this.connectOut(g, 0, false);
    osc.start(now); osc.stop(now + 0.055);
  }

  playFinish(isWin) {
    this.stopBGM();
    const s = this.scale;
    this.playChord(isWin ? [s[0], s[2], s[3], s[5], s[7]] : [s[3] * 0.75, s[2] * 0.75, s[0] * 0.75], 0.12);
  }

  playBurst(isGiant = false) {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isGiant ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isGiant ? 135 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(isGiant ? 68 : 760, now + 0.18);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(isGiant ? 520 : 2200, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isGiant ? 0.22 : 0.15, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(f); f.connect(g);
    this.connectOut(g, 0, true);
    osc.start(now); osc.stop(now + 0.24);

    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isGiant ? 620 : 1400, now);
      bp.frequency.exponentialRampToValueAtTime(isGiant ? 180 : 3200, now + 0.16);
      bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.11, now + 0.015);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      n.connect(bp); bp.connect(ng);
      this.connectOut(ng, 0, true);
      n.start(now); n.stop(now + 0.2);
    }
  }

  playDiveSlam(size = 2.0) {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.45, 0.34);
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(Math.max(85, 160 - size * 10), now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.32);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.32, now + 0.01);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    sub.connect(sg);
    this.connectOut(sg, 0, false);
    sub.start(now); sub.stop(now + 0.38);

    const ring = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(this.scale[2] || 520, now + 0.02);
    ring.frequency.exponentialRampToValueAtTime((this.scale[0] || 390) * 0.5, now + 0.26);
    rg.gain.setValueAtTime(0.0001, now + 0.02);
    rg.gain.linearRampToValueAtTime(0.12, now + 0.04);
    rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    ring.connect(rg);
    this.connectOut(rg, 0, true);
    ring.start(now + 0.02); ring.stop(now + 0.3);
  }

  playLeaderChip() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.42, 0.32);
    const s = this.scale;
    this.playChord([s[2], s[4], s[6], s[8]], 0.14);
  }

  playPhaseSpawn() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.55, 0.30);
    const now = this.ctx.currentTime;
    const rum = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    rum.type = 'triangle';
    rum.frequency.setValueAtTime(62, now);
    rum.frequency.exponentialRampToValueAtTime(118, now + 0.34);
    rg.gain.setValueAtTime(0.0001, now);
    rg.gain.linearRampToValueAtTime(0.18, now + 0.06);
    rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    rum.connect(rg);
    this.connectOut(rg, 0, false);
    rum.start(now); rum.stop(now + 0.4);
    const s = this.scale;
    this.playChord([s[0], s[2], s[4]], 0.10);
  }

  playHomingLaunch() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.32);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1800;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    osc.connect(f); f.connect(g);
    this.connectOut(g, 0, true);
    osc.start(now); osc.stop(now + 0.36);
  }

  playClimaxHit(hitsLeft = 2) {
    if (!this.canPlaySfx()) return;
    const s = this.scale;
    if (hitsLeft <= 0) {
      this.playBombPop();
      this.playChord([s[0], s[2], s[4], s[7], s[9]], 0.15);
    } else {
      const idx = Math.min(s.length - 1, (3 - hitsLeft) * 2);
      this.playChord([s[idx], s[Math.min(s.length - 1, idx + 2)]], 0.14);
    }
  }

  playWarp() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const notes = [this.scale[0] || 392, this.scale[2] || 494, this.scale[4] || 587, (this.scale[0] || 392) * 2];
    for (let i = 0; i < notes.length; i++) {
      const t = now + i * 0.038;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(notes[i], t);
      osc.frequency.exponentialRampToValueAtTime(notes[i] * 1.18, t + 0.14);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g);
      this.connectOut(g, (i - 1.5) * 0.25, true);
      osc.start(t); osc.stop(t + 0.24);
    }
  }

  playHedgeStep() {
    if (!this.canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - (this.lastHedgeAt || 0) < 0.19) return;
    this.lastHedgeAt = now;
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2100, now);
      bp.frequency.exponentialRampToValueAtTime(950, now + 0.08);
      bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      src.connect(bp); bp.connect(g);
      this.connectOut(g, (Math.random() - 0.5) * 0.2, false);
      src.start(now); src.stop(now + 0.1);
    }
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = 'sine';
    const base = this.scale[1] || 440;
    osc.frequency.setValueAtTime(base * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.065);
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.055, now + 0.01);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(og);
    this.connectOut(og, 0, false);
    osc.start(now); osc.stop(now + 0.09);
  }

  playWallSink() {
    if (!this.canPlaySfx()) return;
    this.duckBGM(0.45, 0.42);
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.52);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.24, now + 0.04);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
    sub.connect(sg);
    this.connectOut(sg, 0, false);
    sub.start(now); sub.stop(now + 0.58);
    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + 0.48);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.13, now + 0.05);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
      n.connect(lp); lp.connect(ng);
      this.connectOut(ng, 0, false);
      n.start(now); n.stop(now + 0.52);
    }
    const s = this.scale;
    this.playChord([s[0], s[2], s[4], s[7]], 0.13);
  }
}

export const sound = new SoundEngine();
