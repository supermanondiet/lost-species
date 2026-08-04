'use client';
import { useEffect, useRef, useState } from 'react';
import { useExperience } from '@/lib/store';

// Persistent countdown. Concept length is ~100s (faithful to the source idea).
// Override with NEXT_PUBLIC_COUNTDOWN_SECONDS during development.
const TOTAL = Number(process.env.NEXT_PUBLIC_COUNTDOWN_SECONDS ?? 100);

export function CountdownTimer() {
  const entered = useExperience((s) => s.entered);
  const ended = useExperience((s) => s.ended);
  const setEnded = useExperience((s) => s.setEnded);
  const [remaining, setRemaining] = useState(TOTAL);
  const start = useRef<number | null>(null);

  useEffect(() => {
    if (!entered || ended) return;
    let raf = 0;
    const loop = (now: number) => {
      if (start.current === null) start.current = now;
      const elapsed = (now - start.current) / 1000;
      const left = Math.max(0, TOTAL - elapsed);
      setRemaining(left);
      if (left <= 0) {
        setEnded(true);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [entered, ended, setEnded]);

  if (!entered) return null;

  const mm = Math.floor(remaining / 60);
  const ss = Math.floor(remaining % 60);

  return (
    <div className="fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2">
      <div className="rounded-md bg-ink px-5 py-2 font-mono text-sm tabular-nums tracking-widest text-cream">
        {String(mm).padStart(2, '0')} : {String(ss).padStart(2, '0')}
      </div>
      <button
        onMouseEnter={() => useExperience.getState().setCursor('hover')}
        onMouseLeave={() => useExperience.getState().setCursor('default')}
        aria-label="Info"
        className="flex h-9 w-9 items-center justify-center rounded-md bg-[#84935a] font-serif text-sm italic text-cream"
      >
        i
      </button>
    </div>
  );
}
