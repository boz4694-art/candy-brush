/**
 * Gentle Web Audio API sound synthesizer — zero external audio downloads,
 * ultra lightweight on all mobile devices.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(on: boolean) {
    this.enabled = on;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public swap() {
    this.playTone(360, 0.09, 'sine', 0.045, 480);
  }

  public invalid() {
    this.playTone(230, 0.14, 'triangle', 0.05, 175);
  }

  public match(combo = 1) {
    const pentatonic = [392, 440, 493.88, 587.33, 659.25, 783.99, 880];
    const base = pentatonic[Math.min(combo - 1, pentatonic.length - 1)];
    this.playTone(base, 0.18, 'sine', 0.075, base * 1.04);
    if (combo >= 2) {
      this.playTone(base * 1.25, 0.2, 'triangle', 0.045, undefined, 0.04);
    }
  }

  public iceBreak() {
    this.playTone(1040, 0.11, 'triangle', 0.045, 620);
  }

  public special() {
    this.playTone(523.25, 0.18, 'sine', 0.08, 783.99);
    this.playTone(659.25, 0.22, 'sine', 0.06, 1046.5, 0.05);
  }

  public brushSweep() {
    this.playTone(280, 0.28, 'sine', 0.08, 920);
    this.playTone(560, 0.24, 'triangle', 0.05, 1180, 0.04);
  }

  public victory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.34, 'sine', 0.08, undefined, idx * 0.09);
    });
  }

  public defeat() {
    const notes = [392, 349.23, 311.13];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.28, 'triangle', 0.06, n * 0.94, idx * 0.12);
    });
  }

  public click() {
    this.playTone(620, 0.055, 'sine', 0.035);
  }
}

export const soundEngine = new SoundEngine();
