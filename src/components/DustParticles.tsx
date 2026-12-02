import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

/** Lightweight canvas of drifting dust motes blown across the scene. Pauses off-screen; disabled for reduced motion. */
export function DustParticles({ density = 70, className = '' }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0, visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const motes = Array.from({ length: density }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.3,
      vx: Math.random() * 0.35 + 0.08, vy: (Math.random() - 0.5) * 0.06,
      a: Math.random() * 0.5 + 0.15, p: Math.random() * Math.PI * 2,
    }));
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
    io.observe(canvas);
    function loop() {
      cancelAnimationFrame(raf);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.p += 0.01;
        m.x += (m.vx / w) * 2.2;
        m.y += (m.vy + Math.sin(m.p) * 0.08) / h;
        if (m.x > 1.02) { m.x = -0.02; m.y = Math.random(); }
        ctx.beginPath();
        ctx.fillStyle = `rgba(184, 224, 253, ${m.a})`;
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    }
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [density, reduce]);

  if (reduce) return null;
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
