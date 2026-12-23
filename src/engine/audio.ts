import { MusicTrack, SfxName } from '../types';

// Pure Web Audio API retro Sierra AdLib / Roland MT-32 inspired synthesizer
class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private currentTrack: MusicTrack = 'none';
  private loopTimer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (m) {
      this.stopMusicLoop();
    } else if (this.currentTrack !== 'none') {
      const track = this.currentTrack;
      this.currentTrack = 'none';
      this.playMusic(track);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || freq <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo && slideTo > 0) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.09, delay = 0, lowpass = 1200): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(lowpass, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  public playSfx(name: SfxName): void {
    if (this.muted) return;
    switch (name) {
      case 'click':
        this.playTone(680, 0.04, 'square', 0.05);
        break;
      case 'step':
        this.playNoise(0.03, 0.025, 0, 500);
        break;
      case 'pickup':
        this.playTone(440, 0.07, 'triangle', 0.09, 0);
        this.playTone(660, 0.1, 'triangle', 0.09, 0.06);
        break;
      case 'score':
        // Classic Sierra fanfare chime!
        this.playTone(523.25, 0.08, 'square', 0.08, 0);
        this.playTone(659.25, 0.08, 'square', 0.08, 0.08);
        this.playTone(783.99, 0.08, 'square', 0.08, 0.16);
        this.playTone(1046.5, 0.24, 'square', 0.09, 0.24);
        break;
      case 'door':
        this.playNoise(0.22, 0.07, 0, 900);
        this.playTone(180, 0.2, 'sawtooth', 0.04, 0, 320);
        break;
      case 'laser':
        this.playTone(1200, 0.18, 'sawtooth', 0.1, 0, 140);
        break;
      case 'explosion':
        this.playNoise(0.6, 0.16, 0, 420);
        this.playTone(110, 0.45, 'sawtooth', 0.11, 0, 32);
        break;
      case 'acid':
        this.playNoise(0.28, 0.09, 0, 2600);
        this.playTone(400, 0.2, 'sine', 0.04, 0, 180);
        break;
      case 'slot_spin':
        for (let i = 0; i < 6; i++) {
          this.playTone(320 + i * 75, 0.05, 'square', 0.05, i * 0.06);
        }
        break;
      case 'slot_win':
        for (let i = 0; i < 8; i++) {
          this.playTone(523 + (i % 4) * 130, 0.09, 'square', 0.08, i * 0.07);
        }
        break;
      case 'death':
        // Classic retro sad death jingle
        this.playTone(392, 0.22, 'sawtooth', 0.09, 0);
        this.playTone(369.99, 0.22, 'sawtooth', 0.09, 0.22);
        this.playTone(349.23, 0.22, 'sawtooth', 0.09, 0.44);
        this.playTone(329.63, 0.5, 'sawtooth', 0.1, 0.66, 260);
        break;
      case 'talk':
        this.playTone(320 + Math.random() * 140, 0.04, 'triangle', 0.05);
        break;
      case 'beep':
        this.playTone(880, 0.07, 'square', 0.06, 0);
        this.playTone(1174, 0.09, 'square', 0.06, 0.08);
        break;
      case 'jetpack':
        this.playNoise(0.2, 0.07, 0, 1400);
        break;
      case 'alarm':
        this.playTone(620, 0.15, 'sawtooth', 0.07, 0, 880);
        this.playTone(880, 0.15, 'sawtooth', 0.07, 0.15, 620);
        break;
    }
  }

  private stopMusicLoop(): void {
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.loopTimer !== null) return;
    this.currentTrack = track;
    this.stopMusicLoop();
    this.step = 0;
    if (this.muted || track === 'none') return;

    const patterns: Record<Exclude<MusicTrack, 'none'>, { tempoMs: number; melody: number[]; bass: number[]; wave: OscillatorType }> = {
      title: {
        tempoMs: 220,
        wave: 'square',
        melody: [261.6, 0, 329.6, 392, 523.2, 0, 493.9, 392, 349.2, 0, 392, 440, 523.2, 0, 392, 0],
        bass: [130.8, 130.8, 164.8, 164.8, 196, 196, 164.8, 164.8, 174.6, 174.6, 196, 196, 130.8, 130.8, 196, 130.8],
      },
      arcada: {
        tempoMs: 260,
        wave: 'triangle',
        melody: [220, 0, 261.6, 0, 246.9, 220, 0, 196, 220, 0, 329.6, 0, 293.7, 261.6, 246.9, 0],
        bass: [110, 0, 110, 110, 98, 0, 98, 98, 110, 0, 110, 110, 87.3, 0, 98, 0],
      },
      kerona: {
        tempoMs: 310,
        wave: 'triangle',
        melody: [293.7, 0, 311.1, 370, 0, 311.1, 293.7, 0, 220, 0, 293.7, 349.2, 311.1, 0, 293.7, 0],
        bass: [146.8, 0, 146.8, 0, 110, 0, 146.8, 0, 110, 0, 116.5, 0, 110, 0, 146.8, 0],
      },
      cantina: {
        tempoMs: 175,
        wave: 'square',
        melody: [392, 440, 392, 329.6, 293.7, 329.6, 392, 0, 493.9, 440, 392, 329.6, 349.2, 329.6, 293.7, 0],
        bass: [130.8, 196, 146.8, 196, 130.8, 196, 164.8, 196, 174.6, 220, 196, 246.9, 130.8, 164.8, 196, 130.8],
      },
      skimmer: {
        tempoMs: 140,
        wave: 'sawtooth',
        melody: [329.6, 329.6, 392, 440, 493.9, 440, 392, 329.6, 293.7, 293.7, 349.2, 392, 440, 392, 349.2, 293.7],
        bass: [110, 110, 164.8, 110, 110, 110, 164.8, 110, 98, 98, 146.8, 98, 98, 98, 146.8, 98],
      },
      deltaur: {
        tempoMs: 250,
        wave: 'sawtooth',
        melody: [196, 196, 196, 155.6, 233.1, 196, 155.6, 233.1, 196, 0, 293.7, 293.7, 293.7, 311.1, 233.1, 185],
        bass: [98, 0, 98, 0, 77.8, 0, 98, 0, 98, 0, 73.4, 0, 77.8, 0, 98, 0],
      },
      escape: {
        tempoMs: 135,
        wave: 'square',
        melody: [440, 0, 523.2, 0, 440, 587.3, 523.2, 440, 392, 0, 493.9, 0, 523.2, 587.3, 659.2, 0],
        bass: [110, 220, 110, 220, 110, 220, 110, 220, 98, 196, 98, 196, 130.8, 196, 164.8, 196],
      },
      victory: {
        tempoMs: 190,
        wave: 'square',
        melody: [523.2, 523.2, 659.2, 784, 0, 659.2, 784, 1046.5, 987.8, 880, 784, 659.2, 784, 880, 1046.5, 0],
        bass: [130.8, 196, 261.6, 196, 174.6, 220, 261.6, 220, 196, 246.9, 293.7, 246.9, 130.8, 196, 261.6, 130.8],
      },
      station: {
        tempoMs: 215,
        wave: 'triangle',
        melody: [329.6, 0, 392, 440, 0, 392, 329.6, 293.7, 261.6, 0, 329.6, 392, 523.2, 0, 440, 392],
        bass: [130.8, 130.8, 164.8, 0, 146.8, 146.8, 196, 0, 130.8, 130.8, 164.8, 196, 174.6, 0, 196, 0],
      },
      labion: {
        tempoMs: 240,
        wave: 'triangle',
        melody: [246.9, 293.7, 329.6, 0, 369.9, 329.6, 293.7, 0, 220, 246.9, 293.7, 369.9, 329.6, 0, 246.9, 0],
        bass: [123.5, 0, 123.5, 146.8, 110, 0, 110, 123.5, 98, 0, 110, 0, 123.5, 146.8, 123.5, 0],
      },
      vohaul: {
        tempoMs: 225,
        wave: 'sawtooth',
        melody: [185, 0, 196, 185, 146.8, 0, 220, 207.6, 185, 0, 246.9, 220, 196, 185, 146.8, 0],
        bass: [92.5, 92.5, 0, 92.5, 73.4, 73.4, 0, 82.4, 92.5, 0, 110, 0, 98, 92.5, 73.4, 0],
      },
      freighter: {
        tempoMs: 235,
        wave: 'sawtooth',
        melody: [164.8, 0, 196, 185, 164.8, 0, 146.8, 164.8, 220, 0, 196, 164.8, 146.8, 130.8, 146.8, 0],
        bass: [82.4, 82.4, 0, 82.4, 98, 0, 73.4, 82.4, 110, 0, 98, 82.4, 73.4, 0, 82.4, 0],
      },
      monolith: {
        tempoMs: 165,
        wave: 'square',
        melody: [523.2, 659.2, 784, 659.2, 587.3, 659.2, 523.2, 0, 440, 523.2, 659.2, 587.3, 523.2, 392, 523.2, 0],
        bass: [130.8, 196, 130.8, 196, 146.8, 196, 130.8, 196, 174.6, 220, 196, 246.9, 130.8, 196, 130.8, 0],
      },
      phleebhut: {
        tempoMs: 255,
        wave: 'triangle',
        melody: [293.7, 329.6, 349.2, 0, 440, 349.2, 329.6, 293.7, 261.6, 0, 293.7, 349.2, 392, 349.2, 293.7, 0],
        bass: [146.8, 0, 146.8, 110, 116.5, 0, 110, 146.8, 130.8, 0, 146.8, 0, 110, 130.8, 146.8, 0],
      },
      ortega: {
        tempoMs: 210,
        wave: 'sawtooth',
        melody: [220, 233.1, 220, 196, 174.6, 0, 220, 261.6, 293.7, 261.6, 233.1, 220, 196, 174.6, 164.8, 0],
        bass: [110, 110, 0, 98, 87.3, 87.3, 0, 110, 146.8, 0, 116.5, 110, 98, 0, 82.4, 0],
      },
      pestulon: {
        tempoMs: 220,
        wave: 'square',
        melody: [246.9, 0, 293.7, 261.6, 246.9, 220, 196, 0, 246.9, 329.6, 293.7, 246.9, 220, 196, 185, 0],
        bass: [123.5, 0, 123.5, 130.8, 123.5, 110, 98, 0, 123.5, 164.8, 146.8, 123.5, 110, 98, 92.5, 0],
      },
      arena: {
        tempoMs: 130,
        wave: 'sawtooth',
        melody: [329.6, 0, 329.6, 392, 440, 0, 493.9, 440, 392, 329.6, 293.7, 329.6, 392, 440, 523.2, 0],
        bass: [82.4, 164.8, 82.4, 164.8, 110, 220, 110, 220, 98, 196, 98, 196, 130.8, 196, 164.8, 196],
      },
    };

    const pat = patterns[track];
    this.loopTimer = window.setInterval(() => {
      if (this.muted) return;
      const idx = this.step % pat.melody.length;
      const m = pat.melody[idx];
      const b = pat.bass[idx];
      if (m > 0) this.playTone(m, (pat.tempoMs / 1000) * 0.85, pat.wave, 0.032);
      if (b > 0) this.playTone(b, (pat.tempoMs / 1000) * 0.85, 'triangle', 0.04);
      this.step++;
    }, pat.tempoMs);
  }
}

export const audio = new RetroAudioEngine();
