export type LightChannel = 'R' | 'G' | 'Y';
export type FormulaColor = 'W' | LightChannel;

export type AnimationPhase = 'finale-tail' | 'wave' | 'blackout' | 'flash1' | 'flash2' | 'finale';

export interface LightingState {
  /** Normalized 0..1 intensity for red neon characters */
  red: number;
  /** Normalized 0..1 intensity for green neon characters */
  green: number;
  /** Normalized 0..1 intensity for yellow/gold neon characters */
  yellow: number;
  /** Normalized 0..1 breathing intensity for the top star */
  star: number;
  /** Current choreography phase */
  phase: AnimationPhase;
  /** Normalized time within the loop [0, CYCLE_DURATION) */
  cycleTime: number;
}

/** Exact loop duration measured from reference video (194 frames @ 24fps) */
export const CYCLE_DURATION = 194 / 24; // 8.083333... seconds

/** Measured RGB color pairs (OFF unlit state -> ON peak neon state) */
export const CHANNEL_COLORS: Record<
  LightChannel,
  {
    off: [number, number, number];
    on: [number, number, number];
    glow: [number, number, number];
  }
> = {
  R: {
    off: [98, 35, 26],      // #62231A
    on: [255, 96, 74],      // #FF604A
    glow: [255, 58, 38],    // #FF3A26
  },
  G: {
    off: [20, 74, 35],      // #144A23
    on: [82, 224, 108],     // #52E06C
    glow: [48, 212, 82],    // #30D452
  },
  Y: {
    off: [86, 73, 12],      // #56490C
    on: [255, 228, 84],     // #FFE454
    glow: [255, 204, 36],   // #FFCC24
  },
};

export const STATIC_COLORS = {
  background: '#000000',
  white: '#F8F8F8',
  tealGarland: '#356761',
  starCore: '#FFF67E',
  starMid: '#FFE65C',
  starGlow: '#FFC832',
} as const;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Smooth raised-cosine bell centered at `center` with half-width `radius` */
export function raisedCosinePulse(t: number, center: number, radius: number): number {
  const dist = Math.abs(t - center);
  if (dist >= radius) return 0;
  return 0.5 * (1 + Math.cos((Math.PI * dist) / radius));
}

/** Smooth cubic ease-in-out between edge0 and edge1 */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes exact lighting intensities for Red, Green, Yellow channels and Star
 * matching the 194-frame (8.083s @ 24fps) reference video choreography:
 *
 * - Star: continuous smooth 2.00s sine wave pulsing (peaks at 0.08, 2.08, 4.08, 6.08, 8.04s)
 * - 0.00s–0.32s: brief wrap-over from finale hold fading smoothly into wave chase
 * - 0.32s–5.88s: rhythmic 1.50s 3-channel color chase (Red -> Green -> Yellow)
 *     Red peaks:    0.56s, 2.06s, 3.56s, 5.06s
 *     Green peaks:  1.04s, 2.54s, 4.04s, 5.54s
 *     Yellow peaks: 1.56s, 3.06s, 4.56s (and fading early at 5.75s into blackout)
 * - 5.88s–6.16s: blackout pause (all channels dimmed)
 * - 6.16s–6.44s: Flash 1 (all three channels flash bright together, peak 6.29s)
 * - 6.44s–6.75s: blackout pause
 * - 6.75s–7.04s: Flash 2 (all three channels flash bright together, peak 6.90s)
 * - 7.04s–7.48s: blackout pause
 * - 7.48s–7.72s: smooth all-channel ramp up to full brightness
 * - 7.72s–8.08s: full brightness finale hold (loops seamlessly back to 0.00s)
 */
export function getLightingState(timeSeconds: number): LightingState {
  const rawMod = timeSeconds % CYCLE_DURATION;
  const t = rawMod < 0 ? rawMod + CYCLE_DURATION : rawMod;

  // Star breathes continuously with a 2.00s cosine wave peaking at t = 0.08s + 2k
  const star = 0.5 + 0.5 * Math.cos(Math.PI * (t - 0.08));

  // Wave chase component (active 0.00s .. 5.90s, envelopes cleanly to 0 before blackout)
  const waveFadeOut = 1 - smoothstep(5.62, 5.92, t);
  const wavePeriod = 1.5;
  const halfWidth = 0.42;

  const periodicPulse = (time: number, firstPeak: number): number => {
    // Distance to nearest peak in the 1.5s periodic train
    const shifted = time - firstPeak;
    const nearest = Math.round(shifted / wavePeriod) * wavePeriod;
    const dist = Math.abs(shifted - nearest);
    if (dist >= halfWidth) return 0;
    return 0.5 * (1 + Math.cos((Math.PI * dist) / halfWidth));
  };

  // Early wrap-over from finale hold at t=0.00..0.28s
  const finaleTail = 1 - smoothstep(0.08, 0.28, t);

  let red = 0;
  let green = 0;
  let yellow = 0;
  let phase: AnimationPhase = 'wave';

  if (t < 5.92) {
    // Rhythmic Red -> Green -> Yellow chasing wave
    const rWave = periodicPulse(t, 0.56) * waveFadeOut;
    const gWave = periodicPulse(t, 1.04) * waveFadeOut;
    // Yellow peaks at 0.06, 1.56, 3.06, 4.56; fades out early around 5.75s before blackout
    const yFadeOut = 1 - smoothstep(5.45, 5.88, t);
    const yWave = periodicPulse(t, 1.56) * yFadeOut;

    red = clamp01(Math.max(rWave, finaleTail * 0.95));
    green = clamp01(Math.max(gWave, finaleTail * 0.95));
    yellow = clamp01(Math.max(yWave, finaleTail * 0.95));
    phase = t < 0.16 ? 'finale-tail' : 'wave';
  } else if (t < 6.16) {
    phase = 'blackout';
  } else if (t < 6.44) {
    const p = raisedCosinePulse(t, 6.29, 0.14);
    red = p;
    green = p;
    yellow = p;
    phase = 'flash1';
  } else if (t < 6.75) {
    phase = 'blackout';
  } else if (t < 7.04) {
    const p = raisedCosinePulse(t, 6.90, 0.145);
    red = p;
    green = p;
    yellow = p;
    phase = 'flash2';
  } else if (t < 7.48) {
    phase = 'blackout';
  } else {
    const ramp = smoothstep(7.48, 7.72, t);
    red = ramp;
    green = ramp;
    yellow = ramp;
    phase = 'finale';
  }

  return {
    red: clamp01(red),
    green: clamp01(green),
    yellow: clamp01(yellow),
    star: clamp01(star),
    phase,
    cycleTime: t,
  };
}

/** Linearly interpolates between off and on RGB triplets, returning an rgb(...) string */
export function getChannelRgb(channel: LightChannel, intensity: number): string {
  const t = clamp01(intensity);
  const { off, on } = CHANNEL_COLORS[channel];
  const r = Math.round(off[0] + (on[0] - off[0]) * t);
  const g = Math.round(off[1] + (on[1] - off[1]) * t);
  const b = Math.round(off[2] + (on[2] - off[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

/** Returns the CSS drop-shadow string for a neon channel at a given intensity */
export function getChannelGlowStyle(channel: LightChannel, intensity: number): string {
  const t = clamp01(intensity);
  if (t < 0.03) return 'none';
  const [r, g, b] = CHANNEL_COLORS[channel].glow;
  const innerAlpha = (0.95 * t).toFixed(3);
  const midAlpha = (0.74 * t).toFixed(3);
  const outerAlpha = (0.44 * t).toFixed(3);
  const r1 = (3.5 + 4.0 * t).toFixed(1);
  const r2 = (9 + 9 * t).toFixed(1);
  const r3 = (17 + 15 * t).toFixed(1);
  return `drop-shadow(0 0 ${r1}px rgba(${r},${g},${b},${innerAlpha})) drop-shadow(0 0 ${r2}px rgba(${r},${g},${b},${midAlpha})) drop-shadow(0 0 ${r3}px rgba(${r},${g},${b},${outerAlpha}))`;
}
