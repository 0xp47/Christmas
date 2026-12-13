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
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rx = getParticleRenderX(p);
        const twinkle = 0.82 + 0.18 * Math.sin(p.age * 1.9 + p.phase);
        const alpha = (p.opacity * twinkle).toFixed(3);

        ctx.save();
        ctx.translate(rx, p.y);
        if (p.rotation !== 0) {
          ctx.rotate(p.rotation);
        }

        ctx.font =
          p.kind === 'binary'
            ? `500 ${p.fontSize.toFixed(1)}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
            : `500 ${p.fontSize.toFixed(1)}px 'Shantell Sans', ui-monospace, monospace`;

        ctx.fillStyle = `rgba(${p.colorRgb}, ${alpha})`;
        if (p.depth > 0.65) {
          ctx.shadowColor = `rgba(${p.colorRgb}, ${(p.opacity * 0.65).toFixed(3)})`;
          ctx.shadowBlur = 7;
        }
        ctx.fillText(p.text, 0, 0);
        ctx.restore();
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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Scale particle density thoughtfully for desktop vs mobile viewports
      const targetCount = Math.max(48, Math.min(96, Math.round((width * height) / 14500)));
      particlesRef.current = createSnowParticles(targetCount, width, height);
      advanceFixedTime();
      draw();
    };

    resize();
    window.addEventListener('resize', resize);

    if (fixedTime !== null) {
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let lastTime: number | null = null;
    const tick = (now: number) => {
      if (!pausedRef.current) {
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
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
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
