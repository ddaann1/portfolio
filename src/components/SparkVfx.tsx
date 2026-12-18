import { memo, useEffect, useRef, useState } from 'react';

interface SparkBurstHandle {
  x: number;
  y: number;
  id: number;
}

interface SparkVfxProps {
  burst: SparkBurstHandle | null;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
  color: string;
}

/**
 * Monochrome silver/ivory directional micro-burst VFX on CTA confirmation.
 * Mounts its <canvas> strictly while particles are alive (zero permanent overlay).
 */
export const SparkVfx = memo(function SparkVfx({ burst }: SparkVfxProps) {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const pendingBurstRef = useRef<SparkBurstHandle | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!burst) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    pendingBurstRef.current = burst;
    setActive(true);
  }, [burst]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentBurst = pendingBurstRef.current;
    if (currentBurst) {
      pendingBurstRef.current = null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = ['#f4f4f5', '#cbd5e1', '#a1a1aa'];
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.24;
        const speed = 170 + Math.random() * 240;
        particlesRef.current.push({
          x: currentBurst.x,
          y: currentBurst.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          len: 7 + Math.random() * 12,
          life: 0,
          maxLife: 0.26 + Math.random() * 0.16,
          color: palette[i % palette.length],
        });
      }
    }

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.88;
        p.vy *= 0.88;

        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress * progress);
        const speed = Math.hypot(p.vx, p.vy) || 1;
        const nx = p.vx / speed;
        const ny = p.vy / speed;
        const streak = p.len * (1 - progress * 0.6);

        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - nx * streak, p.y - ny * streak);
        ctx.stroke();

        alive.push(p);
      }

      ctx.globalAlpha = 1;
      particlesRef.current = alive;

      if (alive.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        setActive(false);
      }
    };

    if (!rafRef.current && particlesRef.current.length > 0) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current && particlesRef.current.length === 0) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [active, burst]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] h-full w-full"
    />
  );
});
