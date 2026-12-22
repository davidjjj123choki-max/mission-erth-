/**
 * Procedural Web Audio API sound engine — zero external audio files.
 * Includes gentle ambient breeze/ocean bed, thruster pitch scaling,
 * beacon chimes, thunder cracks, quiz cues, meteor whoosh, and firework bursts.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private muted = false;
  private initialized = false;

  unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.36;
      master.connect(ctx.destination);

      // Gentle ocean/wind ambient noise loop
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const out = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        out[i] = (last + 0.02 * white) / 1.02;
        last = out[i];
        out[i] *= 2.4;
      }
      const windSource = ctx.createBufferSource();
      windSource.buffer = noiseBuf;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 340;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.08;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSource.start();

      // Subtle explorer drone hum
      const droneOsc = ctx.createOscillator();
      droneOsc.type = 'triangle';
      droneOsc.frequency.value = 78;

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 220;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.02;

      droneOsc.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(master);
      droneOsc.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.droneOsc = droneOsc;
      this.droneGain = droneGain;
      this.windGain = windGain;
      this.initialized = true;
    } catch {
      // Ignore audio failures in restricted environments
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.36,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setPaused(paused: boolean): void {
    if (!this.masterGain || !this.ctx) return;
    const target = this.muted || paused ? 0 : 0.36;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  updateAmbience(speed: number, stormFactor: number): void {
    if (!this.ctx || !this.droneOsc || !this.droneGain || !this.windGain) return;
    const now = this.ctx.currentTime;
    const clampedSpeed = Math.min(1, speed / 24);
    this.droneOsc.frequency.setTargetAtTime(76 + clampedSpeed * 64, now, 0.12);
    this.droneGain.gain.setTargetAtTime(0.018 + clampedSpeed * 0.045, now, 0.12);
    this.windGain.gain.setTargetAtTime(
      0.065 + stormFactor * 0.14 + clampedSpeed * 0.04,
      now,
      0.25
    );
  }

  playBeaconChime(): void {
    this.playToneSequence([523.25, 659.25, 783.99, 1046.5], 0.12, 'sine', 0.22);
  }

  playCorrect(): void {
    this.playToneSequence([440, 554.37, 659.25], 0.09, 'triangle', 0.2);
  }

  playWrong(): void {
    this.playToneSequence([240, 196], 0.13, 'sawtooth', 0.12);
  }

  playMissionComplete(): void {
    this.playToneSequence([392, 493.88, 587.33, 783.99, 987.77], 0.12, 'triangle', 0.24);
  }

  playThunder(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = 1.6;
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.pow(1 - i / bufSize, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.value = 0.28;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  playFireworkBurst(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const pitch = 1 + (Math.random() - 0.5) * 0.25;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.35);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  private playToneSequence(
    freqs: number[],
    stepSec: number,
    type: OscillatorType,
    volume: number
  ): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const start = this.ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, start + idx * stepSec);
      gain.gain.setValueAtTime(0.001, start + idx * stepSec);
      gain.gain.exponentialRampToValueAtTime(volume, start + idx * stepSec + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + idx * stepSec + stepSec * 1.4
      );
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start + idx * stepSec);
      osc.stop(start + idx * stepSec + stepSec * 1.5);
    });
  }

  dispose(): void {
    try {
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.initialized = false;
  }
}
