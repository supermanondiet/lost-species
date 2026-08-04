'use client';
import { useEffect, useRef } from 'react';
import { useExperience } from '@/lib/store';
import { pointer } from '@/lib/pointer';
import { lerp, clamp } from '@/lib/utils';

// A two-part cursor: a fast dot + a lagging ring. Scales on hover, stretches with velocity.
export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const variant = useExperience((s) => s.cursorVariant);
  const label = useExperience((s) => s.cursorLabel);
  const entered = useExperience((s) => s.entered);
  const labelRef = useRef<HTMLSpanElement>(null);

  // Imperative rAF loop (no React re-render per frame).
  const state = useRef({ rx: 0, ry: 0, dx: 0, dy: 0, scale: 1 });

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const s = state.current;
      // dot tracks tightly, ring lags (inertia).
      s.dx = lerp(s.dx, pointer.x, 0.35);
      s.dy = lerp(s.dy, pointer.y, 0.35);
      s.rx = lerp(s.rx, pointer.x, 0.15);
      s.ry = lerp(s.ry, pointer.y, 0.15);

      // velocity-based grow (subtle, capped) — uniform so the label stays upright.
      const stretch = clamp(pointer.speed / 60, 0, 0.35);

      if (dot.current) {
        dot.current.style.transform = `translate3d(${s.dx}px, ${s.dy}px, 0) translate(-50%, -50%)`;
      }
      if (ring.current) {
        ring.current.style.transform =
          `translate3d(${s.rx}px, ${s.ry}px, 0) translate(-50%, -50%) scale(${1 + stretch * 0.6})`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const ringSize =
    variant === 'view' ? 84 : variant === 'hover' ? 56 : variant === 'drag' ? 70 : 30;

  if (!entered) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] hidden md:block">
      <div
        ref={ring}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border-2 border-ink shadow-[0_0_0_1px_rgba(243,238,215,0.7)] transition-[width,height] duration-300 ease-out"
        style={{ width: ringSize, height: ringSize }}
      >
        <span ref={labelRef} className="font-mono text-[9px] uppercase tracking-widest text-ink">
          {label}
        </span>
      </div>
      <div
        ref={dot}
        className="absolute left-0 top-0 h-2 w-2 rounded-full bg-ink shadow-[0_0_0_1.5px_rgba(243,238,215,0.8)]"
        style={{ opacity: variant === 'default' ? 1 : 0.4 }}
      />
    </div>
  );
}

// Helper props to make any element drive the cursor.
export const cursorHover = {
  onMouseEnter: () => useExperience.getState().setCursor('hover'),
  onMouseLeave: () => useExperience.getState().setCursor('default'),
};
