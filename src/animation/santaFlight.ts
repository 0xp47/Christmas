import { CYCLE_DURATION } from './timeline';

export interface SantaFlightPose {
  /** Sleigh group X coordinate in SVG space (0..1080) */
  x: number;
  /** Sleigh group Y coordinate in upper sky SVG space */
  y: number;
  /** Gentle banking/pitch angle in degrees following the flight arc */
  tiltDeg: number;
  /** Subtle reindeer gallop bob offset in px */
  gallopOffset: number;
  /** Santa throwing-arm raise factor (0..1) peaking right as a gift is tossed */
  throwArmProgress: number;
  /** Normalized cycle progress 0..1 */
  progress: number;
}

export interface ThrownGiftPose {
  id: number;
  visible: boolean;
  x: number;
  y: number;
  rotationDeg: number;
  scale: number;
  opacity: number;
  color: string;
  ribbonColor: string;
  codeText: string;
}

const GIFT_STYLES = [
  { color: '#FF4548', ribbonColor: '#FFE945', codeText: '{ }' },
  { color: '#4BFF4E', ribbonColor: '#FF4548', codeText: '01' },
  { color: '#FFE945', ribbonColor: '#44B8A8', codeText: 'fn()' },
  { color: '#44B8A8', ribbonColor: '#FFE945', codeText: '=>' },
];

// Normalized cycle points where Santa tosses a code gift from his sleigh
export const GIFT_DROP_POINTS = [0.16, 0.36, 0.56, 0.76] as const;

// Phase offset so Santa is already visibly flying across the sky at t = 0
const FLIGHT_PHASE_OFFSET = 0.24;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function wrap01(v: number): number {
  return ((v % 1) + 1) % 1;
}

/**
 * Computes Santa's sleigh position at a normalized flight progress u in [0, 1).
 * Sweeps smoothly from left offscreen (-360) across the sky above the golden star
 * to right offscreen (+1140) with a gentle parabolic night-sky arc.
 */
export function getSantaPoseAtProgress(u: number): SantaFlightPose {
  const progress = wrap01(u);
  const startX = -340;
  const endX = 1140;
  const x = startX + (endX - startX) * progress;

  // High sweeping arc clearing the star tip (y=94) while gliding smoothly in sky (-88..-18)
  const arcLift = Math.sin(progress * Math.PI) * 34;
  const gentleWave = Math.sin(progress * Math.PI * 6) * 6;
  const y = -10 - arcLift + gentleWave;

  // Subtle nose-up pitch climbing left, level over star, slight nose-down descending right
  const slopeTilt = -Math.cos(progress * Math.PI) * 5.5;
  const waveTilt = Math.cos(progress * Math.PI * 6) * 1.8;
  const tiltDeg = slopeTilt + waveTilt;

  const gallopOffset = Math.sin(progress * Math.PI * 16) * 3.8;

  // Raise Santa's arm briefly right around each gift toss moment
  let throwArmProgress = 0;
  for (const dropU of GIFT_DROP_POINTS) {
    const dist = Math.abs(progress - dropU);
    if (dist < 0.045) {
      throwArmProgress = Math.max(throwArmProgress, 1 - dist / 0.045);
    }
  }

  return {
    x,
    y,
    tiltDeg,
    gallopOffset,
    throwArmProgress,
    progress,
  };
}

/**
 * Returns Santa Claus & reindeer flight pose at animation time `t` (seconds).
 */
export function getSantaFlightPose(t: number): SantaFlightPose {
  const rawU = (t / CYCLE_DURATION) + FLIGHT_PHASE_OFFSET;
  return getSantaPoseAtProgress(rawU);
}

/**
 * Computes deterministic parabolic trajectories for all code-gifts thrown
 * by Santa's sleigh as he flies across the sky, falling gracefully toward
 * the tree base gift pile.
 */
export function getThrownGifts(t: number): ThrownGiftPose[] {
  const currentU = wrap01(t / CYCLE_DURATION + FLIGHT_PHASE_OFFSET);
  const fallDurationSec = 3.2;

  return GIFT_DROP_POINTS.map((dropU, index) => {
    const style = GIFT_STYLES[index % GIFT_STYLES.length];
    const deltaU = wrap01(currentU - dropU);
    const elapsedSec = deltaU * CYCLE_DURATION;

    if (elapsedSec > fallDurationSec) {
      return {
        id: index,
        visible: false,
        x: -200,
        y: -200,
        rotationDeg: 0,
        scale: 0.7,
        opacity: 0,
        ...style,
      };
    }

    // Origin point: right behind Santa's gift sack on his sleigh at dropU
    const launchPose = getSantaPoseAtProgress(dropU);
    const startX = launchPose.x + 56;
    const startY = launchPose.y + 18;

    // Gentle toss upward & slightly forward, then drifting down under gravity
    const vx = 26 + (index % 2 === 0 ? 12 : -14);
    const vy0 = -78;
    const gravity = 285;

    const swayX = Math.sin(elapsedSec * 2.8 + index * 1.4) * 14;
    const x = startX + vx * elapsedSec + swayX;
    const y = startY + vy0 * elapsedSec + 0.5 * gravity * elapsedSec * elapsedSec;

    const rotDir = index % 2 === 0 ? 1 : -1;
    const rotationDeg = rotDir * (elapsedSec * 72 + index * 18);

    // Pop in smoothly on toss, fade out softly near the bottom gift pile
    const fadeIn = clamp(elapsedSec / 0.2, 0, 1);
    const fadeOut = clamp((fallDurationSec - elapsedSec) / 0.45, 0, 1);
    const groundFade = y > 1180 ? clamp((1310 - y) / 130, 0, 1) : 1;
    const opacity = fadeIn * fadeOut * groundFade;
    const scale = 0.72 + 0.28 * fadeIn;

    return {
      id: index,
      visible: opacity > 0.02,
      x,
      y,
      rotationDeg,
      scale,
      opacity,
      ...style,
    };
  });
}
