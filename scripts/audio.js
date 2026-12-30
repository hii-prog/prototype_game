class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.delayIn = null;
    this.delayWet = null;
    this.noiseBuf = null;
    this.lastKnockAt = 0;
    this.lastHeartAt = 0;
    this.lastRumbleAt = 0;
    // C5 pentatonic upward
    this.scale = [
      523.25, 587.33, 659.25, 783.99, 880.0,
      1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
      2093.0, 2349.32, 2637.02
    ];
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try { this.ctx = new AudioCtx(); } catch { return; }

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : .9;
      this.master.connect(this.ctx.destination);

      // Lightweight Fever Shimmer Delay Bus
      this.delayIn = this.ctx.createGain();
      this.delayIn.gain.value = 0.0; // modulated during fever / buffs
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
      this.delayWet.connect(this.master);

      // Pre-build 0.35s white noise buffer once (zero GC during play)
      const len = Math.floor(this.ctx.sampleRate * 0.35);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setFeverMix(active) {
    if (!this.ctx || !this.delayIn || this.fever===active) return;
    this.fever=active;
    const now = this.ctx.currentTime;
    this.delayIn.gain.setTargetAtTime(active ? 0.55 : 0.06, now, 0.12);
  }

  toggleMute() {
    this.muted = !this.muted;
    if(this.master) this.master.gain.value=this.muted?0:.9;
    return this.muted;
  }

  connectOut(node, pan = 0, sendDelay = false) {
    let dest = this.master;
    if (this.ctx.createStereoPanner && Math.abs(pan) > 0.02) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      p.connect(this.master);
      if (sendDelay && this.delayIn) p.connect(this.delayIn);
      node.connect(p);
      return;
    }
    node.connect(dest);
    if (sendDelay && this.delayIn) node.connect(this.delayIn);
  }

  playClick() {
    if (this.muted || !this.ctx || !this.noiseBuf) return;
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

  // Multi-layer size & material differentiated swallow foley
  playSwallow(combo = 1, size = 0.6, isLandmark = false, isDrop = false) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const idx = Math.min(Math.max(combo - 1, 0), this.scale.length - 1);
    const isLarge = size >= 1.95;
    const isMedium = size >= 1.05 && size < 1.95;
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
    if(now-(this.lastBubble ?? -1)>.038){
      this.lastBubble=now;
      const bubble=this.ctx.createOscillator(), envelope=this.ctx.createGain();
      const pitch=Math.max(105,305-size*63);
      bubble.frequency.setValueAtTime(pitch,now);
      bubble.frequency.exponentialRampToValueAtTime(pitch*2.5,now+.065);
      bubble.frequency.exponentialRampToValueAtTime(pitch*.81,now+.145);
      envelope.gain.setValueAtTime(.0001,now);
      envelope.gain.exponentialRampToValueAtTime(.13,now+.013);
      envelope.gain.exponentialRampToValueAtTime(.0001,now+.155);
      bubble.connect(envelope);this.connectOut(envelope,0,false);
      bubble.start(now);bubble.stop(now+.16);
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
        this.playChord([523.25, 659.25, 783.99, 1046.5], 0.14);
      }
    }
  }

  playKnock(size = 1.6) {
    if (this.muted || !this.ctx) return;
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

  // Off-screen threat proximity heartbeat (55Hz stereo-panned lub-dub)
  playHeartbeat(intensity = 0.5, pan = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const interval = 0.72 - intensity * 0.36; // faster as predator nears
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
    if (this.muted || !this.ctx) return;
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
    if (this.muted || !this.ctx) return;
    const seq =
      kind === 'surge'  ? [392, 523.25, 783.99, 1046.5] :
      kind === 'magnet' ? [587.33, 783.99, 1174.66] :
                          [659.25, 880.0, 1318.51];
    this.playChord(seq, 0.12);
  }

  playDropImpact() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Falling shimmer + resonant landing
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
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Punchy low-end burst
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

    // Crisp noise crackle burst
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

    // Playful pop scatter scatter overtone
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
    if (this.muted || !this.ctx) return;
    this.playChord([523.25, 659.25, 783.99, 1046.5, 1318.51], 0.13);
  }

  playChord(freqs, vol = 0.11) {
    if (this.muted || !this.ctx) return;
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
    this.playChord([523.25, 783.99, 1046.5], 0.11);
  }

  playRivalEat(isBounty = false) {
    this.playChord(isBounty ? [523.25, 659.25, 783.99, 1046.5, 1567.98] : [523.25, 659.25, 1046.5, 1318.5], 0.13);
  }

  playEaten() {
    if (this.muted || !this.ctx) return;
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
    if (this.muted || !this.ctx) return;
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
    this.playChord(isWin ? [523.25, 659.25, 783.99, 1046.5] : [440, 392, 329.63], 0.12);
  }
}

export const sound = new SoundEngine();
