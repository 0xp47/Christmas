import React, { useEffect, useRef } from 'react';
import {
  createSnowParticles,
  getParticleRenderX,
  stepSnowParticles,
  type SnowParticle,
} from '../animation/snowfall';

interface CodeSnowfallProps {
  enabled: boolean;
  paused: boolean;
  /** Optional static deterministic advance in seconds when ?t= is active */
  fixedTime?: number | null;
}

interface GlyphSprite {
  canvas: HTMLCanvasElement;
  cssW: number;
  cssH: number;
  halfW: number;
  halfH: number;
}

/**
 * Pre-renders a snow token glyph (with optional soft foreground glow) once onto a
 * tiny offscreen canvas so the 60fps draw loop only calls fast GPU-accelerated
 * `drawImage()` with zero per-frame `ctx.font` parsing or `ctx.shadowBlur` blurs.
 */
function buildGlyphSprite(
  text: string,
  kind: SnowParticle['kind'],
  fontSize: number,
  colorRgb: string,
  glowing: boolean,
  dpr: number
): GlyphSprite {
  const pad = glowing ? 10 : 4;
  const font =
    kind === 'binary'
      ? `500 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
      : `500 ${fontSize}px 'Shantell Sans', ui-monospace, monospace`;

  const offscreen = document.createElement('canvas');
  const octx = offscreen.getContext('2d');
  if (!octx) {
    return { canvas: offscreen, cssW: 1, cssH: 1, halfW: 0.5, halfH: 0.5 };
  }

  octx.font = font;
  const measuredW = Math.ceil(octx.measureText(text).width);
  const cssW = Math.max(16, measuredW + pad * 2);
  const cssH = Math.max(16, Math.ceil(fontSize * 1.45) + pad * 2);

  offscreen.width = Math.ceil(cssW * dpr);
  offscreen.height = Math.ceil(cssH * dpr);

  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  octx.font = font;
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillStyle = `rgb(${colorRgb})`;

  if (glowing) {
    octx.shadowColor = `rgba(${colorRgb}, 0.65)`;
    octx.shadowBlur = 6;
  }

  octx.fillText(text, cssW / 2, cssH / 2);

  return {
    canvas: offscreen,
    cssW,
    cssH,
    halfW: cssW / 2,
    halfH: cssH / 2,
  };
}

/**
 * Full-viewport background canvas rendering falling binary digits (0, 1, 01, 10)
 * and floating programming syntax tokens ({ }, =>, ;, (), [], //, &&, etc.)
 * as a layered parallax snowfall behind the glowing Christmas tree.
 */
export const CodeSnowfall: React.FC<CodeSnowfallProps> = ({
  enabled,
  paused,
  fixedTime = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SnowParticle[]>([]);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let sprites: GlyphSprite[] = [];

    const rebuildSprites = () => {
      const cache = new Map<string, GlyphSprite>();
      const particles = particlesRef.current;
      sprites = new Array<GlyphSprite>(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Quantize font size to 1px buckets so sprites are heavily reused
        const sizeBucket = Math.round(p.fontSize);
        const glowing = p.depth > 0.65;
        const key = `${p.kind}|${p.text}|${sizeBucket}|${p.colorRgb}|${glowing ? 1 : 0}`;
        let sprite = cache.get(key);
        if (!sprite) {
          sprite = buildGlyphSprite(p.text, p.kind, sizeBucket, p.colorRgb, glowing, dpr);
          cache.set(key, sprite);
        }
        sprites[i] = sprite;
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const particles = particlesRef.current;
      let transformDirty = false;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sprite = sprites[i];
        if (!sprite) continue;

        const rx = getParticleRenderX(p);
        const twinkle = 0.82 + 0.18 * Math.sin(p.age * 1.9 + p.phase);
        ctx.globalAlpha = p.opacity * twinkle;

        if (p.rotation === 0) {
          if (transformDirty) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            transformDirty = false;
          }
          ctx.drawImage(
            sprite.canvas,
            rx - sprite.halfW,
            p.y - sprite.halfH,
            sprite.cssW,
            sprite.cssH
          );
        } else {
          const cos = Math.cos(p.rotation) * dpr;
          const sin = Math.sin(p.rotation) * dpr;
          ctx.setTransform(cos, sin, -sin, cos, rx * dpr, p.y * dpr);
          ctx.drawImage(
            sprite.canvas,
            -sprite.halfW,
            -sprite.halfH,
            sprite.cssW,
            sprite.cssH
          );
          transformDirty = true;
        }
      }

      ctx.globalAlpha = 1;
      if (transformDirty) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const advanceFixedTime = () => {
      if (fixedTime === null) return;
      const steps = Math.max(1, Math.min(40, Math.round(fixedTime * 5)));
      for (let s = 0; s < steps; s++) {
        stepSnowParticles(particlesRef.current, 0.08, width, height);
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scale particle density thoughtfully for desktop vs mobile viewports
      const targetCount = Math.max(44, Math.min(84, Math.round((width * height) / 16500)));
      particlesRef.current = createSnowParticles(targetCount, width, height);
      advanceFixedTime();
      rebuildSprites();
      draw();
    };

    resize();

    // Refresh cached glyph sprites once web fonts finish loading
    let disposed = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (disposed) return;
        rebuildSprites();
        if (fixedTime !== null || pausedRef.current) {
          draw();
        }
      });
    }

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        resize();
      }, 120);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    if (fixedTime !== null) {
      return () => {
        disposed = true;
        if (resizeTimer !== null) window.clearTimeout(resizeTimer);
        window.removeEventListener('resize', handleResize);
      };
    }

    let rafId = 0;
    let lastTime: number | null = null;
    const onVisibilityChange = () => {
      if (document.hidden) {
        lastTime = null;
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const tick = (now: number) => {
      if (!pausedRef.current && !document.hidden) {
        if (lastTime !== null) {
          const dt = Math.min((now - lastTime) / 1000, 0.1);
          stepSnowParticles(particlesRef.current, dt, width, height);
        }
        lastTime = now;
        draw();
      } else {
        lastTime = null;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, fixedTime]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      data-testid="code-snowfall-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 block h-full w-full"
    />
  );
};
