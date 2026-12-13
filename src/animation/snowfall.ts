export type SnowTokenKind = 'binary' | 'syntax';

export interface SnowParticle {
  id: number;
  text: string;
  kind: SnowTokenKind;
  /** X position in CSS pixels */
  x: number;
  /** Y position in CSS pixels */
  y: number;
  /** Base downward speed in px/s */
  vy: number;
  /** Horizontal sway amplitude in px */
  swayAmp: number;
  /** Horizontal sway angular speed in rad/s */
  swayFreq: number;
  /** Initial phase offset in radians */
  phase: number;
  /** Current elapsed time for sway */
  age: number;
  /** Depth layer 0 (far) .. 1 (near) */
  depth: number;
  /** Font size in px */
  fontSize: number;
  /** Base alpha opacity */
  opacity: number;
  /** Current rotation angle in radians */
  rotation: number;
  /** Rotation velocity in rad/s */
  rotSpeed: number;
  /** RGB tint string e.g. "226, 238, 255" */
  colorRgb: string;
}

export const BINARY_TOKENS = ['0', '1', '0', '1', '01', '10'] as const;

export const SYNTAX_TOKENS = [
  '{ }',
  '=>',
  ';',
  '()',
  '[]',
  '//',
  '&&',
  '||',
  '!=',
  '<>',
  '::',
  '++',
  '/*',
  '*/',
] as const;

/** Predominantly cool snow-white with subtle festive Christmas code accents */
const PARTICLE_TINTS: readonly string[] = [
  '226, 238, 255', // crisp snow white
  '226, 238, 255',
  '226, 238, 255',
  '226, 238, 255',
  '226, 238, 255',
  '200, 224, 240', // icy blue-white
  '105, 190, 180', // subtle garland teal
  '255, 228, 120', // soft star gold
  '110, 224, 134', // soft emerald green
  '255, 126, 108', // soft festive coral
];

/** Deterministic Mulberry32 PRNG for reproducible snowfall layouts and tests */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a balanced field of falling binary digits (~60%) and floating
 * programming syntax tokens (~40%) across 3 parallax depth strata.
 */
export function createSnowParticles(
  count: number,
  width: number,
  height: number,
  seed = 20261225
): SnowParticle[] {
  const rng = createSeededRng(seed);
  const particles: SnowParticle[] = [];
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 320);

  for (let i = 0; i < count; i++) {
    const isBinary = rng() < 0.6;
    const kind: SnowTokenKind = isBinary ? 'binary' : 'syntax';
    const pool = isBinary ? BINARY_TOKENS : SYNTAX_TOKENS;
    const text = pool[Math.floor(rng() * pool.length)];

    const depth = rng(); // 0 = far/small/slow, 1 = near/larger/faster
    const fontSize = isBinary
      ? 11 + depth * 9 // 11..20px
      : 10 + depth * 8; // 10..18px
    const vy = 18 + depth * 38; // 18..56 px/s gentle snowfall
    const opacity = 0.14 + depth * 0.30; // 0.14..0.44 restrained background presence
    const swayAmp = 10 + (1 - depth * 0.4) * 24 * rng();
    const swayFreq = 0.45 + rng() * 0.75;
    const phase = rng() * Math.PI * 2;
    const rotation = isBinary ? 0 : (rng() - 0.5) * 0.45;
    const rotSpeed = isBinary ? 0 : (rng() - 0.5) * 0.35;
    const colorRgb = PARTICLE_TINTS[Math.floor(rng() * PARTICLE_TINTS.length)];

    particles.push({
      id: i,
      text,
      kind,
      x: rng() * safeW,
      y: rng() * safeH,
      vy,
      swayAmp,
      swayFreq,
      phase,
      age: rng() * 20,
      depth,
      fontSize,
      opacity,
      rotation,
      rotSpeed,
      colorRgb,
    });
  }

  return particles;
}

/**
 * Advances snowfall particles in place by `dt` seconds, wrapping particles
 * smoothly back to the top when they drift below the viewport.
 */
export function stepSnowParticles(
  particles: SnowParticle[],
  dt: number,
  width: number,
  height: number
): void {
  const clampedDt = Math.max(0, Math.min(dt, 0.1));
  if (clampedDt === 0) return;

  const safeW = Math.max(width, 1);
  const safeH = Math.max(height, 1);
  const margin = 36;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.age += clampedDt;
    p.y += p.vy * clampedDt;
    p.rotation += p.rotSpeed * clampedDt;

    if (p.y > safeH + margin) {
      p.y = -margin;
      // Deterministically vary horizontal re-entry while staying inside width
      p.x = (p.x + p.id * 97.3 + safeW * 0.27) % safeW;
    }
  }
}

/** Computes rendered X coordinate including smooth sinusoidal drift sway */
export function getParticleRenderX(p: SnowParticle): number {
  return p.x + Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp;
}
