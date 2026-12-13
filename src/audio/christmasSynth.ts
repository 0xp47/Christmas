import {
  getChristmasSong,
  noteToFreq,
  type ChristmasInstrumentId,
  type ChristmasSong,
  type ChristmasSongId,
  type NoteEvent,
} from './christmasSongs';

/**
 * Pure instrumental Christmas Web Audio synthesizer.
 * Generates warm celesta/music-box, tubular church bells, holiday strings/harp,
 * and subtle rhythmic sleigh bells with a shimmer feedback reverb — strictly
 * instrumental with zero external audio files.
 */
export class ChristmasInstrumentalEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbInput: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private song: ChristmasSong = getChristmasSong('jingle-bells');
  private instrument: ChristmasInstrumentId = 'ensemble';
  private volume = 0.65;

  private timerId: number | null = null;
  private nextBeat = 0;
  private nextBeatTime = 0;
  private lastScheduledBeat = -1;
  private stateListeners = new Set<(state: AudioContextState) => void>();

  private notifyState(state: AudioContextState): void {
    for (const listener of this.stateListeners) {
      listener(state);
    }
  }

  public onAudioStateChange(listener: (state: AudioContextState) => void): () => void {
    this.stateListeners.add(listener);
    if (this.ctx) {
      listener(this.ctx.state);
    }
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  public getAudioState(): AudioContextState | 'uninitialized' {
    return this.ctx ? this.ctx.state : 'uninitialized';
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.ctx.addEventListener('statechange', () => {
        if (!this.ctx) return;
        const state = this.ctx.state;
        if (state === 'running' && this.isPlaying) {
          this.nextBeatTime = this.ctx.currentTime + 0.05;
          this.scheduler();
        }
        this.notifyState(state);
      });

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      // Gentle master lowpass to keep high bell harmonics silky and warm
      const masterFilter = this.ctx.createBiquadFilter();
      masterFilter.type = 'lowpass';
      masterFilter.frequency.value = 6800;

      // Subtle stereo-feel delay shimmer reverb for cathedral / music-box space
      const delayL = this.ctx.createDelay(0.5);
      const delayR = this.ctx.createDelay(0.5);
      delayL.delayTime.value = 0.21;
      delayR.delayTime.value = 0.31;

      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.26;
      fbR.gain.value = 0.24;

      const reverbFilter = this.ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 3400;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.28;

      this.reverbInput = this.ctx.createGain();
      this.reverbInput.gain.value = 1;

      this.reverbInput.connect(masterFilter);
      this.reverbInput.connect(delayL);
      this.reverbInput.connect(delayR);

      delayL.connect(fbL);
      fbL.connect(reverbFilter);
      delayR.connect(fbR);
      fbR.connect(reverbFilter);
      reverbFilter.connect(delayR);
      reverbFilter.connect(wetGain);
      wetGain.connect(masterFilter);

      masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Pre-build short white-noise buffer for soft sleigh-bell jingles
      const sampleRate = this.ctx.sampleRate;
      const len = Math.floor(sampleRate * 0.16);
      const buf = this.ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.045));
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay policy may hold context suspended until first gesture
      });
    }
    return this.ctx;
  }

  public async resumeIfNeeded(): Promise<AudioContextState> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore if autoplay policy still requires a user gesture
      }
    }
    if (ctx.state === 'running' && this.isPlaying) {
      this.nextBeatTime = Math.max(this.nextBeatTime, ctx.currentTime + 0.04);
      this.scheduler();
    }
    this.notifyState(ctx.state);
    return ctx.state;
  }

  public start(songId?: ChristmasSongId, instrumentId?: ChristmasInstrumentId): void {
    if (songId) this.song = getChristmasSong(songId);
    if (instrumentId) this.instrument = instrumentId;

    const ctx = this.ensureContext();
    if (this.isPlaying) {
      if (ctx.state === 'suspended') {
        void this.resumeIfNeeded();
      }
      return;
    }

    this.isPlaying = true;
    this.nextBeat = 0;
    this.lastScheduledBeat = -1;
    this.nextBeatTime = ctx.currentTime + 0.06;

    this.timerId = window.setInterval(() => this.scheduler(), 45);
    this.scheduler();
    this.notifyState(ctx.state);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public setSong(songId: ChristmasSongId): void {
    const next = getChristmasSong(songId);
    if (next.id === this.song.id) return;
    this.song = next;
    if (this.isPlaying && this.ctx) {
      this.nextBeat = 0;
      this.lastScheduledBeat = -1;
      this.nextBeatTime = this.ctx.currentTime + 0.08;
    }
  }

  public setInstrument(instrumentId: ChristmasInstrumentId): void {
    this.instrument = instrumentId;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  public dispose(): void {
    this.stop();
    this.stateListeners.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.reverbInput = null;
      this.noiseBuffer = null;
    }
  }

  private scheduler(): void {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;

    const lookaheadSec = 0.18;
    const stepBeats = 0.25; // 16th-note resolution for dotted rhythms
    const secPerBeat = 60 / this.song.bpm;

    while (this.nextBeatTime < this.ctx.currentTime + lookaheadSec) {
      const beatStart = this.nextBeat;
      const beatEnd = beatStart + stepBeats;

      // Trigger any song events falling inside [beatStart, beatEnd)
      for (const ev of this.song.events) {
        if (ev.beat >= beatStart - 1e-4 && ev.beat < beatEnd - 1e-4) {
          const offsetSec = Math.max(0, (ev.beat - beatStart) * secPerBeat);
          this.playEvent(ev, this.nextBeatTime + offsetSec, ev.duration * secPerBeat);
        }
      }

      // Soft rhythmic sleigh bells on quarter beats (in Ensemble & Bells modes, skip on Silent Night lullaby except gentle downbeat)
      const intBeat = Math.floor(beatStart + 1e-4);
      if (
        Math.abs(beatStart - intBeat) < 1e-4 &&
        intBeat !== this.lastScheduledBeat &&
        (this.instrument === 'ensemble' || this.instrument === 'bells')
      ) {
        this.lastScheduledBeat = intBeat;
        const isDownbeat = intBeat % this.song.beatsPerBar === 0;
        if (this.song.id !== 'silent-night' || isDownbeat) {
          this.playSleighBell(this.nextBeatTime, isDownbeat ? 0.14 : 0.065);
        }
      }

      this.nextBeat += stepBeats;
      this.nextBeatTime += stepBeats * secPerBeat;

      if (this.nextBeat >= this.song.totalBeats - 1e-4) {
        this.nextBeat = 0;
        this.lastScheduledBeat = -1;
      }
    }
  }

  private playEvent(ev: NoteEvent, time: number, durSec: number): void {
    const freq = noteToFreq(ev.note);
    const vel = ev.velocity ?? 0.8;

    if (this.instrument === 'music-box') {
      this.playMusicBox(freq, time, durSec, vel * (ev.voice === 'melody' ? 0.26 : 0.13));
    } else if (this.instrument === 'bells') {
      this.playTubularBell(freq, time, durSec, vel * (ev.voice === 'melody' ? 0.24 : 0.11));
    } else if (this.instrument === 'strings') {
      this.playWarmString(freq, time, durSec, vel * (ev.voice === 'melody' ? 0.18 : 0.11));
    } else {
      // Full Christmas Ensemble: Celesta/Music-Box melody + Harp/Strings accompaniment + subtle bell glow
      if (ev.voice === 'melody') {
        this.playMusicBox(freq, time, durSec, vel * 0.23);
        this.playTubularBell(freq, time, durSec * 0.85, vel * 0.075);
      } else if (ev.voice === 'harmony') {
        this.playHarpPluck(freq, time, durSec, vel * 0.14);
      } else {
        this.playWarmString(freq, time, durSec, vel * 0.13);
      }
    }
  }

  /** Crystalline Celesta / Music Box voice */
  private playMusicBox(freq: number, time: number, durSec: number, gainPeak: number): void {
    if (!this.ctx || !this.reverbInput) return;
    const decay = Math.min(Math.max(durSec * 1.4, 0.45), 1.9);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 2, time);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    g1.gain.setValueAtTime(0.0001, time);
    g1.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    g2.gain.setValueAtTime(0.0001, time);
    g2.gain.linearRampToValueAtTime(gainPeak * 0.28, time + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, time + decay * 0.48);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(this.reverbInput);
    g2.connect(this.reverbInput);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + decay + 0.05);
    osc2.stop(time + decay * 0.55 + 0.05);
  }

  /** Cathedral / Christmas Tubular Bell chime voice */
  private playTubularBell(freq: number, time: number, durSec: number, gainPeak: number): void {
    if (!this.ctx || !this.reverbInput) return;
    const decay = Math.min(Math.max(durSec * 1.8, 0.8), 2.6);
    const partials: [number, number, number][] = [
      [1.0, 1.0, 1.0],
      [2.0, 0.42, 0.68],
      [2.76, 0.22, 0.42], // classic metallic bell overtone
    ];

    for (const [ratio, amp, decayScale] of partials) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, time);

      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(gainPeak * amp, time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, time + decay * decayScale);

      osc.connect(g);
      g.connect(this.reverbInput);
      osc.start(time);
      osc.stop(time + decay * decayScale + 0.05);
    }
  }

  /** Plucked acoustic holiday Harp accompaniment */
  private playHarpPluck(freq: number, time: number, durSec: number, gainPeak: number): void {
    if (!this.ctx || !this.reverbInput) return;
    const decay = Math.min(Math.max(durSec * 1.15, 0.5), 1.6);

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 4.5, 4200), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 380), time + decay);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + decay);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.reverbInput);

    osc.start(time);
    osc.stop(time + decay + 0.05);
  }

  /** Warm Holiday String Ensemble pad */
  private playWarmString(freq: number, time: number, durSec: number, gainPeak: number): void {
    if (!this.ctx || !this.reverbInput) return;
    const total = Math.max(durSec, 0.35);
    const attack = Math.min(0.14, total * 0.32);
    const release = 0.24;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    oscA.type = 'sawtooth';
    oscB.type = 'triangle';
    oscA.frequency.setValueAtTime(freq * 0.9985, time);
    oscB.frequency.setValueAtTime(freq * 1.0015, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, time);
    filter.Q.value = 0.7;

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + attack);
    g.gain.setValueAtTime(gainPeak * 0.88, time + Math.max(attack, total - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, time + total + release);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(g);
    g.connect(this.reverbInput);

    oscA.start(time);
    oscB.start(time);
    oscA.stop(time + total + release + 0.05);
    oscB.stop(time + total + release + 0.05);
  }

  /** Soft rhythmic Christmas Sleigh Bells shake */
  private playSleighBell(time: number, gainPeak: number): void {
    if (!this.ctx || !this.reverbInput || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(6400, time);
    bp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.reverbInput);

    src.start(time);
    src.stop(time + 0.16);
  }
}
