/**
 * Original Procedural Web Audio API Sound Engine for Proglongo.
 * Zero external audio files, 100% copyright-free real-time synthesis.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.65;

  private ensureContext(): AudioContext | null {
    if (this.muted || this.volume <= 0) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const scaled = Math.max(0.001, gainPeak * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaled, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /** Crisp mechanical keycap click */
  public tap() {
    this.playTone(520, 0.055, 'triangle', 0.14, 0, 180);
    this.playTone(1100, 0.025, 'sine', 0.04, 0, 420);
  }

  /** Soft UI toggle tick */
  public toggle() {
    this.playTone(680, 0.045, 'sine', 0.09, 0, 880);
  }

  /** Rising marimba pop when placing a code token */
  public tokenPlace(index: number) {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.11, 'sine', 0.18, 0, freq * 1.03);
    this.playTone(freq * 2, 0.06, 'triangle', 0.04, 0);
  }

  /** Soft descending pop when removing a placed token */
  public tokenRemove() {
    this.playTone(360, 0.08, 'sine', 0.11, 0, 240);
  }

  /** Ascending major-triad chime scaled up with combo streak */
  public correct(combo = 1) {
    const boost = Math.min(combo - 1, 6) * 22;
    const notes = [523.25 + boost, 659.25 + boost, 783.99 + boost];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.16, i * 0.065);
      this.playTone(n * 2, 0.1, 'sine', 0.05, i * 0.065);
    });
  }

  /** Gentle low muted thud for incorrect answers */
  public wrong() {
    this.playTone(190, 0.16, 'sawtooth', 0.09, 0, 130);
    this.playTone(145, 0.2, 'triangle', 0.13, 0.06, 98);
  }

  /** Warp whoosh for skipping intro/question/level */
  public skip() {
    this.playTone(300, 0.18, 'sine', 0.11, 0, 740);
    this.playTone(540, 0.14, 'triangle', 0.05, 0.04, 980);
  }

  /** Celebratory 8-bit synth fanfare on level completion */
  public levelComplete() {
    const melody = [
      { f: 523.25, t: 0.0, d: 0.14 },
      { f: 659.25, t: 0.1, d: 0.14 },
      { f: 783.99, t: 0.2, d: 0.14 },
      { f: 1046.5, t: 0.32, d: 0.36 },
      { f: 783.99, t: 0.32, d: 0.34 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.d, 'triangle', 0.16, m.t);
      this.playTone(m.f * 0.5, m.d, 'sine', 0.08, m.t);
    });
  }

  /** Quick match pair chime */
  public matchPair(step = 0) {
    const base = 480 + step * 95;
    this.playTone(base, 0.11, 'sine', 0.15, 0);
    this.playTone(base * 1.25, 0.14, 'triangle', 0.1, 0.05);
  }
}

export const soundEngine = new SoundEngine();
