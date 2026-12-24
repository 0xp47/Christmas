import React, { useEffect, useRef } from 'react';
import {
  CYCLE_DURATION,
  getLightingState,
  STATIC_COLORS,
} from '../animation/timeline';
import { getSantaFlightPose, getThrownGifts } from '../animation/santaFlight';
import { TreeFormulas } from './TreeFormulas';
import { TreeGarland, TreeStar, TrunkParentheses } from './TreeGarland';
import { CrescentMoon, SantaAndReindeer, TreeCodeGifts } from './HolidayExtras';

interface PhysicsTreeCanvasProps {
  paused: boolean;
  restartToken: number;
  /** Optional deterministic timestamp override (e.g. via ?t=seconds) */
  fixedTime?: number | null;
  onOpenCardStudio?: () => void;
}

const VIEWBOX = '0 -110 1080 1550';

/**
 * Renders the Programming Christmas Tree across isolated GPU-composited SVG layers:
 * 1. Static base layer (moon, garland, white/unlit formulas, trunk, gifts) — paints ONCE.
 * 2. Three static neon glow channel layers (R, G, Y) — SVG glow filter rasterizes ONCE;
 *    60fps lighting choreography animates ONLY compositor `opacity`.
 * 3. Star layer — animates ONLY aura `opacity` and star `transform: scale(...)`.
 * 4. Filter-free sky motion layer (Santa, reindeer, thrown gifts) — fast transform-only flight.
 */
export const PhysicsTreeCanvas: React.FC<PhysicsTreeCanvasProps> = ({
  paused,
  restartToken,
  fixedTime = null,
  onOpenCardStudio,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const redLayerRef = useRef<SVGSVGElement | null>(null);
  const greenLayerRef = useRef<SVGSVGElement | null>(null);
  const yellowLayerRef = useRef<SVGSVGElement | null>(null);
  const starLayerRef = useRef<SVGSVGElement | null>(null);
  const skyLayerRef = useRef<SVGSVGElement | null>(null);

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
    const container = containerRef.current;
    const redLayer = redLayerRef.current;
    const greenLayer = greenLayerRef.current;
    const yellowLayer = yellowLayerRef.current;
    const starLayer = starLayerRef.current;
    const skyLayer = skyLayerRef.current;
    if (!container || !redLayer || !greenLayer || !yellowLayer || !starLayer || !skyLayer) {
      return;
    }

    const starOuterAura = starLayer.querySelector<SVGCircleElement>('#star-outer-aura');
    const starInnerAura = starLayer.querySelector<SVGCircleElement>('#star-inner-aura');
    const starBodyGroup = starLayer.querySelector<SVGGElement>('#star-body-group');

    const santaGroup = skyLayer.querySelector<SVGGElement>('#santa-flight-group');
    const reindeerBack = skyLayer.querySelector<SVGGElement>('#reindeer-back');
    const reindeerRudolph = skyLayer.querySelector<SVGGElement>('#reindeer-rudolph');
    const rudolphNoseAura = skyLayer.querySelector<SVGCircleElement>('#rudolph-nose-aura');
    const santaThrowArm = skyLayer.querySelector<SVGGElement>('#santa-throw-arm');
    const thrownGiftNodes = [0, 1, 2, 3].map((idx) =>
      skyLayer.querySelector<SVGGElement>(`#thrown-gift-${idx}`)
    );
    const giftWasVisible = [false, false, false, false];
    let lastPhase = '';
    let lastSantaBucket = Number.NaN;
    let lastVisibleCount = -1;

    const applyFrame = (t: number, forceMetadata = false) => {
      const state = getLightingState(t);

      // Pure GPU compositor opacity updates for the 3 pre-rasterized neon glow layers.
      // Keep minimum opacity at 0.001 (invisible on 8-bit displays) so browsers never
      // evict the pre-filtered GPU textures during off/blackout beats.
      redLayer.style.opacity = Math.max(0.001, state.red).toFixed(3);
      greenLayer.style.opacity = Math.max(0.001, state.green).toFixed(3);
      yellowLayer.style.opacity = Math.max(0.001, state.yellow).toFixed(3);

      // Smooth breathing golden star (opacity + transform only, zero live blur filters)
      const s = state.star;
      const auraOpacity = (0.42 + 0.56 * s).toFixed(3);
      const innerOpacity = (0.52 + 0.48 * s).toFixed(3);
      const starScale = (0.985 + 0.032 * s).toFixed(4);

      if (starOuterAura) starOuterAura.style.opacity = auraOpacity;
      if (starInnerAura) starInnerAura.style.opacity = innerOpacity;
      if (starBodyGroup) starBodyGroup.setAttribute('transform', `scale(${starScale})`);
      if (rudolphNoseAura) rudolphNoseAura.style.opacity = auraOpacity;

      // Animate Santa Claus & his reindeer gliding smoothly across the upper sky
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
          if (!giftWasVisible[i]) {
            node.setAttribute('visibility', 'visible');
            giftWasVisible[i] = true;
          }
          node.setAttribute(
            'transform',
            `translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)}) rotate(${g.rotationDeg.toFixed(1)}) scale(${g.scale.toFixed(2)})`
          );
          node.style.opacity = g.opacity.toFixed(3);
        } else if (giftWasVisible[i] || forceMetadata) {
          node.style.opacity = '0';
          node.setAttribute('visibility', 'hidden');
          giftWasVisible[i] = false;
        }
      }

      // Throttle non-visual DOM dataset updates to avoid unnecessary attribute mutations
      if (forceMetadata || state.phase !== lastPhase) {
        container.dataset.phase = state.phase;
        lastPhase = state.phase;
      }
      const santaBucket = Math.round(flight.x / 10) * 10;
      if (forceMetadata || santaBucket !== lastSantaBucket) {
        container.dataset.santaX = Math.round(flight.x).toString();
        lastSantaBucket = santaBucket;
      }
      if (forceMetadata || visibleThrownCount !== lastVisibleCount) {
        container.dataset.thrownGiftsVisible = String(visibleThrownCount);
        lastVisibleCount = visibleThrownCount;
      }
      if (forceMetadata) {
        container.dataset.cycleTime = state.cycleTime.toFixed(2);
      }
    };

    if (fixedTime !== null) {
      applyFrame(fixedTime, true);
      return;
    }

    // Apply initial frame immediately (starts at t=0 matching video start)
    applyFrame(elapsedRef.current, true);

    let rafId = 0;
    const onVisibilityChange = () => {
      if (document.hidden) {
        lastFrameRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const tick = (now: number) => {
      if (!pausedRef.current && !document.hidden) {
        if (lastFrameRef.current !== null) {
          const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1);
          elapsedRef.current = (elapsedRef.current + dt) % CYCLE_DURATION;
        }
        lastFrameRef.current = now;
        applyFrame(elapsedRef.current);
      } else {
        lastFrameRef.current = null;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [fixedTime, restartToken]);

  return (
    <div
      ref={containerRef}
      data-testid="physics-tree-svg"
      role="img"
      aria-label="Animated glowing Christmas tree formed by classic programming code, algorithms, code-styled gifts, flying Santa Claus throwing gifts with reindeer, a teal spiral garland, and a pulsing golden star"
      className="relative z-10 h-full w-full max-h-full max-w-full select-none"
      style={{ contain: 'layout style paint' }}
    >
      {/* Layer 1: Static base (moon, garland, white & unlit formulas, trunk, interactive gifts) */}
      <svg
        data-tree-layer="base"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        className="relative block h-full w-full"
      >
        <CrescentMoon />
        <TreeGarland />
        <TreeFormulas channel="base" />
        <TrunkParentheses />
        <TreeCodeGifts onOpenCardStudio={onOpenCardStudio} />
      </svg>

      {/* Layer 2: Pre-filtered Red neon channel (GPU compositor opacity-only animation) */}
      <svg
        ref={redLayerRef}
        data-tree-layer="R"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="tree-composited-layer pointer-events-none absolute inset-0 block h-full w-full"
        style={{ opacity: 0 }}
      >
        <defs>
          <filter
            id="neon-glow-R"
            filterUnits="userSpaceOnUse"
            x="0"
            y="160"
            width="1080"
            height="1200"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur1" />
            <feFlood floodColor="#FF3A26" floodOpacity="0.92" result="color1" />
            <feComposite in="color1" in2="blur1" operator="in" result="glow1" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="10.5" result="blur2" />
            <feFlood floodColor="#FF3A26" floodOpacity="0.68" result="color2" />
            <feComposite in="color2" in2="blur2" operator="in" result="glow2" />
            <feMerge>
              <feMergeNode in="glow2" />
              <feMergeNode in="glow1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#neon-glow-R)">
          <TreeFormulas channel="R" />
        </g>
      </svg>

      {/* Layer 3: Pre-filtered Green neon channel (GPU compositor opacity-only animation) */}
      <svg
        ref={greenLayerRef}
        data-tree-layer="G"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="tree-composited-layer pointer-events-none absolute inset-0 block h-full w-full"
        style={{ opacity: 0 }}
      >
        <defs>
          <filter
            id="neon-glow-G"
            filterUnits="userSpaceOnUse"
            x="0"
            y="160"
            width="1080"
            height="1200"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur1" />
            <feFlood floodColor="#30D452" floodOpacity="0.92" result="color1" />
            <feComposite in="color1" in2="blur1" operator="in" result="glow1" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="10.5" result="blur2" />
            <feFlood floodColor="#30D452" floodOpacity="0.68" result="color2" />
            <feComposite in="color2" in2="blur2" operator="in" result="glow2" />
            <feMerge>
              <feMergeNode in="glow2" />
              <feMergeNode in="glow1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#neon-glow-G)">
          <TreeFormulas channel="G" />
        </g>
      </svg>

      {/* Layer 4: Pre-filtered Yellow neon channel (GPU compositor opacity-only animation) */}
      <svg
        ref={yellowLayerRef}
        data-tree-layer="Y"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="tree-composited-layer pointer-events-none absolute inset-0 block h-full w-full"
        style={{ opacity: 0 }}
      >
        <defs>
          <filter
            id="neon-glow-Y"
            filterUnits="userSpaceOnUse"
            x="0"
            y="160"
            width="1080"
            height="1200"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="blur1" />
            <feFlood floodColor="#FFCC24" floodOpacity="0.92" result="color1" />
            <feComposite in="color1" in2="blur1" operator="in" result="glow1" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="10.5" result="blur2" />
            <feFlood floodColor="#FFCC24" floodOpacity="0.68" result="color2" />
            <feComposite in="color2" in2="blur2" operator="in" result="glow2" />
            <feMerge>
              <feMergeNode in="glow2" />
              <feMergeNode in="glow1" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#neon-glow-Y)">
          <TreeFormulas channel="Y" />
        </g>
      </svg>

      {/* Layer 5: Breathing golden star (opacity & scale only, zero live blur filters) */}
      <svg
        ref={starLayerRef}
        data-tree-layer="star"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ transform: 'translateZ(0)' }}
      >
        <defs>
          <radialGradient id="starBodyGrad" cx="48%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FFFDE0" />
            <stop offset="50%" stopColor={STATIC_COLORS.starCore} />
            <stop offset="100%" stopColor={STATIC_COLORS.starMid} />
          </radialGradient>
          <radialGradient id="starInnerAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF282" stopOpacity="0.72" />
            <stop offset="48%" stopColor="#FFD242" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFA812" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="starAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD84D" stopOpacity="0.42" />
            <stop offset="52%" stopColor="#FFAF24" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#FF9500" stopOpacity="0" />
          </radialGradient>
        </defs>
        <TreeStar />
      </svg>

      {/* Layer 6: Filter-free moving sky layer (flying Santa, reindeer & thrown gifts) */}
      <svg
        ref={skyLayerRef}
        data-tree-layer="sky"
        viewBox={VIEWBOX}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ transform: 'translateZ(0)' }}
      >
        <defs>
          <radialGradient id="rudolphNoseGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF3B40" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#FF3B40" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FF3B40" stopOpacity="0" />
          </radialGradient>
        </defs>
        <SantaAndReindeer />
      </svg>
    </div>
  );
};
