'use client';
import { useEffect, useRef } from 'react';
import { pointer } from '@/lib/pointer';

// Background atmosphere, two delicate layers that keep the paper feeling alive:
//
//  1. Dappled light (CSS, .atmo-* in globals.css) — three huge, ultra-faint warm
//     light / sage / shade patches drifting on 90–120s loops BEHIND the cards,
//     like late-afternoon light moving slowly across a sheet of paper.
//  2. Dust motes (this canvas) — a handful of tiny warm-ink specks floating up
//     IN FRONT of the cards with a whisper of mouse parallax, like dust caught
//     in the light of an archive room.
//
// Everything is transform/opacity or a ~20-dot canvas pass — compositor-cheap,
// pointer-events-none, and it respects prefers-reduced-motion.
export function Atmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return; // still paper for reduced-motion users

    const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const DPR = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
    const COUNT = coarse ? 12 : 20;

    let w = 0, h = 0;
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    interface Mote {
      x: number; y: number;
      r: number;        // 0.6–2 px — specks, not snow
      rise: number;     // px/s upward
      swayAmp: number;
      swayFreq: number;
      phase: number;
      depth: number;    // 0..1 — parallax strength + brightness
      life: number;     // 0..1
      vlife: number;
    }
    const spawn = (seed = false): Mote => {
      const depth = Math.random();
      return {
        x: rand(0, 1) * (w || 1),
        y: seed ? rand(0, 1) * (h || 1) : (h || 1) + 4,
        r: 0.6 + depth * 1.4,
        rise: rand(3, 9) * (0.5 + depth * 0.8),
        swayAmp: rand(5, 18),
        swayFreq: rand(0.03, 0.1),
        phase: rand(0, Math.PI * 2),
        depth,
        life: seed ? Math.random() : 0,
        vlife: rand(0.02, 0.05),          // ~20–50s per mote
      };
    };
    const motes: Mote[] = Array.from({ length: COUNT }, () => spawn(true));

    let raf = 0;
    let last = performance.now();
    let t = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < motes.length; i++) {
        let m = motes[i];
        m.life += m.vlife * dt;
        m.y -= m.rise * dt;
        if (m.life >= 1 || m.y < -4) { motes[i] = m = spawn(); continue; }

        const sway = Math.sin(t * m.swayFreq * Math.PI * 2 + m.phase) * m.swayAmp;
        // deeper motes drift more with the mouse — a whisper of parallax
        const px = -pointer.nx * 10 * m.depth;
        const py = -pointer.ny * 7 * m.depth;
        const env = Math.sin(Math.PI * m.life);       // fade in → out

        ctx.globalAlpha = (0.08 + m.depth * 0.16) * env;
        ctx.fillStyle = 'rgb(96, 86, 68)';            // warm ink, matches the palette
        ctx.beginPath();
        ctx.arc(m.x + sway + px, m.y + py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <>
      {/* dappled light — BEHIND the card field (same z, earlier in the DOM) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
        <div className="atmo-patch atmo-a" />
        <div className="atmo-patch atmo-b" />
        <div className="atmo-patch atmo-c" />
      </div>
      {/* dust motes — in front of the field, behind chrome & vignette */}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[45]"
      />
    </>
  );
}
