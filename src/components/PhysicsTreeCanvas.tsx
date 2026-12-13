import React, { useEffect, useRef } from 'react';
import {
  CYCLE_DURATION,
  getChannelGlowStyle,
  getChannelRgb,
  getLightingState,
  STATIC_COLORS,
} from '../animation/timeline';
import { getSantaFlightPose, getThrownGifts } from '../animation/santaFlight';
import { TreeFormulas } from './TreeFormulas';
import { TreeGarland, TreeStar, TrunkParentheses } from './TreeGarland';
import { SantaAndReindeer, TreeCodeGifts } from './HolidayExtras';

interface PhysicsTreeCanvasProps {
  paused: boolean;
  restartToken: number;
  /** Optional deterministic timestamp override (e.g. via ?t=seconds) */
  fixedTime?: number | null;
  onOpenCardStudio?: () => void;
}

export const PhysicsTreeCanvas: React.FC<PhysicsTreeCanvasProps> = ({
  paused,
  restartToken,
  fixedTime = null,
  onOpenCardStudio,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pausedRef = useRef(paused);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      lastFrameRef.current = null;
    }
  }, [paused]);

  useEffect(() => {
    elapsedRef.current = 0;
    lastFrameRef.current = null;
  }, [restartToken]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const santaGroup = svg.querySelector<SVGGElement>('#santa-flight-group');
    const reindeerBack = svg.querySelector<SVGGElement>('#reindeer-back');
    const reindeerRudolph = svg.querySelector<SVGGElement>('#reindeer-rudolph');
    const santaThrowArm = svg.querySelector<SVGGElement>('#santa-throw-arm');
    const thrownGiftNodes = [0, 1, 2, 3].map((idx) =>
      svg.querySelector<SVGGElement>(`#thrown-gift-${idx}`)
    );

    const applyLighting = (t: number) => {
      const state = getLightingState(t);

      // Update channel CSS variables directly on the SVG element (zero React re-renders)
      svg.style.setProperty('--color-R', getChannelRgb('R', state.red));
      svg.style.setProperty('--glow-R', getChannelGlowStyle('R', state.red));

      svg.style.setProperty('--color-G', getChannelRgb('G', state.green));
      svg.style.setProperty('--glow-G', getChannelGlowStyle('G', state.green));

      svg.style.setProperty('--color-Y', getChannelRgb('Y', state.yellow));
      svg.style.setProperty('--glow-Y', getChannelGlowStyle('Y', state.yellow));

      // Star continuous smooth breathing aura & bloom
      const s = state.star;
      const auraOpacity = (0.42 + 0.56 * s).toFixed(3);
      const innerOpacity = (0.52 + 0.48 * s).toFixed(3);
      const starScale = (0.985 + 0.032 * s).toFixed(4);
      const blur1 = (7 + 9 * s).toFixed(1);
      const blur2 = (18 + 20 * s).toFixed(1);
      const alpha1 = (0.58 + 0.36 * s).toFixed(3);
      const alpha2 = (0.32 + 0.36 * s).toFixed(3);

      svg.style.setProperty('--star-aura-opacity', auraOpacity);
      svg.style.setProperty('--star-inner-opacity', innerOpacity);
      svg.style.setProperty('--star-scale', starScale);
      svg.style.setProperty(
        '--star-filter',
        `drop-shadow(0 0 ${blur1}px rgba(255, 232, 92, ${alpha1})) drop-shadow(0 0 ${blur2}px rgba(255, 194, 48, ${alpha2}))`
      );

      // Animate Santa Claus & his reindeer gliding smoothly across the sky
      const flight = getSantaFlightPose(t);
      if (santaGroup) {
        santaGroup.setAttribute(
          'transform',
          `translate(${flight.x.toFixed(1)}, ${flight.y.toFixed(1)}) rotate(${flight.tiltDeg.toFixed(2)})`
        );
      }
      if (reindeerBack) {
        reindeerBack.setAttribute(
          'transform',
          `translate(176, ${(-2 + flight.gallopOffset).toFixed(1)}) scale(0.88)`
        );
      }
      if (reindeerRudolph) {
        reindeerRudolph.setAttribute(
          'transform',
          `translate(262, ${(-24 - flight.gallopOffset).toFixed(1)}) scale(0.94)`
        );
      }
      if (santaThrowArm) {
        const armAngle = -flight.throwArmProgress * 36;
        santaThrowArm.setAttribute('transform', `translate(58, 22) rotate(${armAngle.toFixed(1)})`);
      }

      // Animate thrown code gifts arcing from Santa's sleigh toward the tree base
      const thrownGifts = getThrownGifts(t);
      let visibleThrownCount = 0;
      for (let i = 0; i < thrownGifts.length; i++) {
        const g = thrownGifts[i];
        const node = thrownGiftNodes[i];
        if (!node) continue;
        if (g.visible) {
          visibleThrownCount++;
          node.setAttribute(
            'transform',
            `translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)}) rotate(${g.rotationDeg.toFixed(1)}) scale(${g.scale.toFixed(2)})`
          );
          node.setAttribute('opacity', g.opacity.toFixed(3));
        } else {
          node.setAttribute('opacity', '0');
        }
      }

      svg.dataset.phase = state.phase;
      svg.dataset.cycleTime = state.cycleTime.toFixed(2);
      svg.dataset.santaX = Math.round(flight.x).toString();
      svg.dataset.thrownGiftsVisible = String(visibleThrownCount);
    };

    if (fixedTime !== null) {
      applyLighting(fixedTime);
      return;
    }

    // Apply initial frame immediately (starts at t=0 matching video start)
    applyLighting(elapsedRef.current);

    let rafId = 0;
    const tick = (now: number) => {
      if (!pausedRef.current) {
        if (lastFrameRef.current !== null) {
          const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1);
          elapsedRef.current = (elapsedRef.current + dt) % CYCLE_DURATION;
        }
        lastFrameRef.current = now;
        applyLighting(elapsedRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [fixedTime, restartToken]);

  return (
    <svg
      ref={svgRef}
      data-testid="physics-tree-svg"
      viewBox="0 -110 1080 1550"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Animated glowing Christmas tree formed by classic programming code, algorithms, code-styled gifts, flying Santa Claus throwing gifts with reindeer, a teal spiral garland, and a pulsing golden star"
      className="relative z-10 block h-full w-full max-h-full max-w-full select-none"
    >
      <defs>
        {/* Warm golden star body gradient */}
        <radialGradient id="starBodyGrad" cx="48%" cy="46%" r="58%">
          <stop offset="0%" stopColor="#FFFDE0" />
          <stop offset="50%" stopColor={STATIC_COLORS.starCore} />
          <stop offset="100%" stopColor={STATIC_COLORS.starMid} />
        </radialGradient>

        {/* Soft warm inner aura around star */}
        <radialGradient id="starInnerAuraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF282" stopOpacity="0.62" />
          <stop offset="50%" stopColor="#FFD242" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#FFA812" stopOpacity="0" />
        </radialGradient>

        {/* Wide outer breathing golden glow */}
        <radialGradient id="starAuraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFD84D" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#FFAF24" stopOpacity="0.11" />
          <stop offset="100%" stopColor="#FF9500" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky Layer: Santa Claus in his sleigh with reindeer & crescent moon */}
      <SantaAndReindeer />

      {/* Layer 1: Teal hand-brushed Christmas garland weaving behind formulas */}
      <TreeGarland />

      {/* Layer 2: Pulsing golden star at top */}
      <TreeStar />

      {/* Layer 3: All 14 tiers of glowing programming code + 3 trunk rows */}
      <TreeFormulas />

      {/* Layer 4: Tall white trunk parentheses */}
      <TrunkParentheses />

      {/* Layer 5: Code-designed Christmas gifts beneath the tree */}
      <TreeCodeGifts onOpenCardStudio={onOpenCardStudio} />
    </svg>
  );
};
