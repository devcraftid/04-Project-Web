import { useEffect, useRef } from 'react';

const PIGMENT_PALETTE = [
  [245, 166, 35],  // Warm Amber (#f5a623)
  [236, 72, 153],  // Rose Pink (#ec4899)
  [139, 92, 246],  // Violet (#8b5cf6)
  [14, 165, 233],  // Sky Blue (#0ea5e9)
  [16, 185, 129],  // Emerald (#10b981)
];

const lerpColor = (c1, c2, t) => [
  Math.round(c1[0] + (c2[0] - c1[0]) * t),
  Math.round(c1[1] + (c2[1] - c1[1]) * t),
  Math.round(c1[2] + (c2[2] - c1[2]) * t),
];

const getPigmentAt = (phase) => {
  const count = PIGMENT_PALETTE.length;
  const wrapped = ((phase % count) + count) % count;
  const idx = Math.floor(wrapped);
  const nextIdx = (idx + 1) % count;
  const t = wrapped - idx;
  const [r, g, b] = lerpColor(PIGMENT_PALETTE[idx], PIGMENT_PALETTE[nextIdx], t);
  return `rgb(${r}, ${g}, ${b})`;
};

const PigmentTrail = ({
  maxPoints = 42,
  fadeMs = 780,
  baseWidth = 18,
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const points = [];
    let pigmentPhase = 0;
    let rafId = null;

    const addPoint = (x, y) => {
      const now = performance.now();
      const prev = points[points.length - 1];
      const dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
      if (prev && dist < 2) return;

      pigmentPhase += Math.min(dist, 40) * 0.012;

      points.push({
        x,
        y,
        time: now,
        speed: Math.min(dist, 40),
        color: getPigmentAt(pigmentPhase),
      });

      if (points.length > maxPoints) {
        points.shift();
      }
    };

    const handlePointerMove = (e) => {
      addPoint(e.clientX, e.clientY);
    };

    const handleTouchMove = (e) => {
      const touch = e.touches?.[0];
      if (touch) addPoint(touch.clientX, touch.clientY);
    };

    const render = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);

      while (points.length > 0 && now - points[0].time > fadeMs) {
        points.shift();
      }

      if (points.length > 2) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < points.length - 1; i += 1) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const p2 = points[i + 1];

          const midX = (p1.x + p2.x) * 0.5;
          const midY = (p1.y + p2.y) * 0.5;
          const prevMidX = (p0.x + p1.x) * 0.5;
          const prevMidY = (p0.y + p1.y) * 0.5;

          const age = now - p1.time;
          const life = Math.max(0, 1 - age / fadeMs);
          const progress = i / points.length;

          const dynamicWidth = Math.max(
            2,
            baseWidth * progress * life * (1 - p1.speed / 95)
          );

          ctx.beginPath();
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p1.x, p1.y, midX, midY);
          ctx.strokeStyle = p1.color;
          ctx.globalAlpha = life * 0.52;
          ctx.lineWidth = dynamicWidth;
          ctx.shadowColor = p1.color;
          ctx.shadowBlur = 14 * life;
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchMove);
      window.removeEventListener('touchmove', handleTouchMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [maxPoints, fadeMs, baseWidth]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30"
    />
  );
};

export default PigmentTrail;
