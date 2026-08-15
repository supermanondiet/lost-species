'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Species } from '@/lib/species';
import { SpeciesCard } from './SpeciesCard';
import { useExperience } from '@/lib/store';
import { touchPan } from '@/lib/pointer';
import { lerp, clamp } from '@/lib/utils';

// ---- scroll / layout ----
const REPEAT = 2;
const ROWS = 3;                             // three horizontal rows on every device
const AUTO_DRIFT = 0.12;                    // slow, contemplative idle drift
const WHEEL_FACTOR = 0.55;                  // gentler wheel travel
const DRAG_FACTOR = 0.75;                   // click-and-drag navigation sensitivity (unhurried)
const TOUCH_FACTOR = 0.85;                  // touch swipe sensitivity
const SMOOTH = 0.028;                       // heavier lerp -> longer, silkier glide
const SPEEDS = [1, 0.9, 1.06];              // subtle parallax between rows...
const DIRS = [1, 1, 1];                     // ...but every row travels the SAME way when dragging

export const CARD_VH = 56;                  // card HEIGHT (vh), a touch smaller so more frames read at once
const CARD_W_VH = CARD_VH;                  // 1:1 square (width = height)
const HGAP_VW = 11;                         // wide horizontal gap (vw) -> only ~3-4 cards/row
export const VGAP_PX = 150;                 // wide row gap (px) -> rows overflow; look up/down to reach them

// mobile / touch: cards are deliberately LARGE; the three rows overflow the phone
// screen in both axes, so only ~one frame reads at a time and the user has to travel:
// swipe horizontally to move along the rows, swipe vertically to look up/down at the
// hidden rows (the touch-pan camera in SpeciesField). Same "navigate a space" feel
// as desktop instead of a fully visible grid.
const CARD_VW_M = 80;                        // portrait card side (vw), most of the width
const CARD_MAX_VH_M = 46;                    // height cap so landscape overflows without exploding
const HGAP_VW_M = 12;                        // wide gap -> fewer frames per screen
const VGAP_VH_M = 10;                        // tall row gap -> rows spill past the viewport
const MOBILE_BP = 768;

function isCoarsePointer() {
  return typeof window !== 'undefined' && !!window.matchMedia
    && window.matchMedia('(hover: none), (pointer: coarse)').matches;
}

// Shared "is the touch layout active" check (also used by the camera in SpeciesField).
export function isMobileLayout(vw: number) {
  return vw < MOBILE_BP || isCoarsePointer();
}

// One source of truth for the layout, in px, used by both the gallery loop and the camera.
function dims(vw: number, vh: number) {
  const mobile = isMobileLayout(vw);
  if (mobile) {
    const cardW = Math.min((CARD_VW_M / 100) * vw, (CARD_MAX_VH_M / 100) * vh); // large: rows overflow
    const hgap = (HGAP_VW_M / 100) * vw;
    const vgap = (VGAP_VH_M / 100) * vh;
    return { mobile, cardW, cardH: cardW, hgap, vgap, rows: ROWS };
  }
  const cardW = (CARD_W_VH / 100) * vh; // desktop: square sized by viewport height
  const hgap = (HGAP_VW / 100) * vw;
  return { mobile, cardW, cardH: cardW, hgap, vgap: VGAP_PX, rows: ROWS };
}

// Total height of all rows stacked, so the camera can pan exactly to the overflow (0 on mobile).
export function galleryGridHeight(vw: number, vh: number) {
  const { cardH, vgap, rows } = dims(vw, vh);
  return rows * cardH + (rows - 1) * vgap;
}

// ---- screen-fixed "folded paper" wave ----
const WAVE_FOLDS = 2.4;                     // folds across the viewport width
const WAVE_AMP_Z = 60;                      // px translateZ at crest/trough
const WAVE_PITCH = 9;                       // deg rotateX at crest/trough (forward/back lean)
const WAVE_TWIST = 7;                       // deg rotateY on the slopes (gentle twist)
const VEL_FLATTEN = 0.012;                  // how strongly velocity flattens the folds
const VEL_SKEW = 0.03;                      // deg skew per unit velocity (wind drag)

const wrap = (n: number, m: number) => ((n % m) + m) % m;
// permanent organic jitter, alternating ~ -1deg / +1deg (keyed to species slot for seamless loop)
const jitter = (i: number) => (i % 2 === 0 ? -1 : 1) * (0.7 + ((i * 17) % 7) / 10);

// Three infinite horizontal tracks laid over ONE screen-fixed undulating surface. As a card's
// screen-X moves through the wave it tilts forward on crests / back in troughs and twists on
// slopes; fast scrolling flattens + skews the folds, which settle back when scrolling stops.
export function InfiniteGallery({ list }: { list: Species[] }) {
  // Mobile and desktop both use THREE rows; only the card sizing differs. Because the row
  // COUNT never changes with the viewport, the tracks/cards are never torn down and rebuilt
  // on resize or orientation change (only `mobile` toggles the CSS sizes); a real win on phones.
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const update = () => setMobile(isMobileLayout(window.innerWidth));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const rows = useMemo<Species[][]>(() => {
    const r: Species[][] = Array.from({ length: ROWS }, () => []);
    list.forEach((s, i) => r[i % ROWS].push(s));
    return r.map((rw) => Array.from({ length: REPEAT }, () => rw).flat());
  }, [list]);

  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const cardEls = useRef<(HTMLDivElement | null)[][]>([]); // [row][indexInTrack]
  const target = useRef(0);
  const current = useRef(0);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      console.log('[lost-species] WAVE build v22:', rows.map((r) => r.length), 'cards/row');
    }
    // The gallery must be inert while the preloader is still up (its window-level
    // mouseup would otherwise "open" a card hidden behind the loader and swallow the
    // Enter click; the "have to click Enter twice" bug) and while a detail modal is
    // open (the mouse should only interact with the modal, closed via its button).
    const inputLocked = () => {
      const s = useExperience.getState();
      // locked before Enter, while a detail modal is open, and during the ~2s
      // veil-parting reveal (so a stray click can't open a card mid-transition)
      return !s.entered || s.activeSpecies !== null || Date.now() - s.enteredAt < 2100;
    };

    // These listeners live on window, so they see EVERY touch/click; including ones
    // meant for the UI layered above the field (About / audio buttons, modal backdrops).
    // A gesture belongs to the gallery only when it starts on the field itself
    // ([data-field] in SpeciesField); anything else keeps its native behavior, otherwise
    // a tap on the About button gets its click preventDefault-ed away and openAt()
    // opens the card sitting behind the button instead.
    const onFieldTarget = (t: EventTarget | null) => {
      const el = t instanceof Element ? t : t instanceof Node ? t.parentElement : null;
      return !!el?.closest('[data-field]');
    };

    const onWheel = (e: WheelEvent) => {
      // wheel over UI above the field (e.g. the About article) must scroll IT, not the rows
      if (!onFieldTarget(e.target) || inputLocked()) return;
      e.preventDefault();
      target.current += (e.deltaY + e.deltaX) * WHEEL_FACTOR;
    };

    // Open the card under the release point. The cards live in a deep 3D transform chain
    // (perspective + preserve-3d + per-card rotate/translateZ + camera rotation), and
    // browser hit-testing (elementFromPoint / native `click` target) is unreliable through
    // it; so instead we measure every card's real on-screen box with getBoundingClientRect
    // and pick the nearest one containing the cursor. Robust to all the motion, and a little
    // forgiving near the edges.
    const openAt = (x: number, y: number) => {
      let bestId: string | undefined;
      // The winning card's on-screen box is also the origin the detail view flies from, so
      // keep it rather than measuring the same thing twice. It's captured at release, which
      // is what makes the plate launch from the card's real position even mid-drag.
      let bestOrigin: { cx: number; cy: number; w: number } | undefined;
      let bestDist = Infinity;
      cardEls.current.forEach((arr) => {
        arr?.forEach((el) => {
          if (!el) return;
          const r = el.getBoundingClientRect();
          if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const d = (x - cx) ** 2 + (y - cy) ** 2;
          if (d < bestDist) {
            bestDist = d;
            bestId = el.dataset.speciesId;
            bestOrigin = { cx, cy, w: r.width };
          }
        });
      });
      if (!bestId) return false;
      useExperience.getState().setActiveSpecies(bestId, bestOrigin);
      return true;
    };

    let lx = 0, ly = 0, touchMoved = 0, touchOnField = false;
    const onTouchStart = (e: TouchEvent) => {
      touchOnField = onFieldTarget(e.target);
      if (!touchOnField || inputLocked()) return;
      lx = e.touches[0].clientX; ly = e.touches[0].clientY; touchMoved = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touchOnField || inputLocked()) return;
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      // horizontal swipe travels along the rows (slow, deliberate)
      target.current += (lx - x) * TOUCH_FACTOR;
      // vertical swipe pans the camera up/down to reach the overflowing rows;
      // content follows the finger; clamped so you can't pan past the field.
      const gridH = galleryGridHeight(window.innerWidth, window.innerHeight);
      const range = Math.max(0, (gridH - window.innerHeight) / 2);
      touchPan.y = clamp(touchPan.y + (y - ly), -range, range);
      touchMoved += Math.abs(x - lx) + Math.abs(y - ly);
      lx = x; ly = y;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const onField = touchOnField;
      touchOnField = false;
      if (!onField || inputLocked()) return;       // tap on UI chrome -> let its own click fire
      if (touchMoved > 8) return;                 // that was a swipe, not a tap, don't open
      const t = e.changedTouches[0];
      if (!t) return;
      e.preventDefault();                          // suppress the synthesized ghost click
      openAt(t.clientX, t.clientY);
    };

    // --- click-and-drag to navigate (alternative to scrolling) ---
    let dragging = false, dragLastX = 0, dragMoved = 0;
    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;                 // primary button only
      if (!onFieldTarget(e.target) || inputLocked()) return; // clicks on UI chrome stay native
      dragging = true;
      dragLastX = e.clientX;
      dragMoved = 0;
      document.documentElement.classList.add('dragging');
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging) return;
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      dragMoved += Math.abs(dx);
      target.current -= dx * DRAG_FACTOR;         // content follows the cursor
    };
    const endDrag = (e: MouseEvent) => {
      if (!dragging) return;
      dragging = false;
      document.documentElement.classList.remove('dragging');
      if (dragMoved > 6) {
        // swallow the click that fires after a real drag so a card doesn't open
        const swallow = (ev: MouseEvent) => {
          ev.stopPropagation(); ev.preventDefault();
          window.removeEventListener('click', swallow, true);
        };
        window.addEventListener('click', swallow, true);
        setTimeout(() => window.removeEventListener('click', swallow, true), 0);
      } else if (openAt(e.clientX, e.clientY)) {
        // We opened the card on mouseup. The browser still dispatches a trailing `click`
        // at these coords, but the detail backdrop now covers them and its onClick would
        // immediately close what we just opened; so swallow that one click.
        const swallow = (ev: MouseEvent) => {
          ev.stopPropagation(); ev.preventDefault();
          window.removeEventListener('click', swallow, true);
        };
        window.addEventListener('click', swallow, true);
        setTimeout(() => window.removeEventListener('click', swallow, true), 0);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: false });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', endDrag);

    let raf = 0;
    const loop = () => {
      // drift runs from the moment of Enter (the field is alive while the veil parts);
      // it pauses only while dragging or while a detail modal is open
      const st = useExperience.getState();

      // Park the whole loop while a story is open. Stopping the DRIFT was never enough:
      // the body below rewrites style.transform on every track and every card; roughly
      // 156 elements, each rebuilding a four-part 3D transform string; which re-composites
      // the entire preserve-3d field every frame. It kept doing that behind the detail
      // view, where the field sits at opacity 0 and nobody can see it.
      //
      // Measured across a species walk: this loop alone accounted for a sustained run of
      // 50–75ms frames. The transforms are already correct and nothing is moving, so
      // skipping the work leaves the field exactly where it was for when you come back.
      if (st.activeSpecies !== null) {
        raf = requestAnimationFrame(loop);
        return;
      }

      if (!dragging && st.entered) target.current += AUTO_DRIFT;
      current.current = lerp(current.current, target.current, SMOOTH);
      const velocity = target.current - current.current;

      const { cardW, hgap, mobile } = dims(window.innerWidth, window.innerHeight);
      const slot = cardW + hgap;
      const offsets = [0, 0.5 * cardW + hgap, cardW + hgap];
      const wavelength = window.innerWidth / WAVE_FOLDS;
      const waveScale = mobile ? 0.6 : 1;                                   // gentler folds on small screens
      const flatten = (1 - clamp(Math.abs(velocity) * VEL_FLATTEN, 0, 0.6)) * waveScale;
      const velSkew = clamp(velocity * VEL_SKEW, -6, 6);

      // 1) advance each track and remember its X
      const trackX: number[] = [];
      tracks.current.forEach((track, i) => {
        const count = rows[i]?.length ?? 0;
        const period = count * slot;
        const dir = DIRS[i % DIRS.length] ?? 1;
        const sp = SPEEDS[i % SPEEDS.length] ?? 1;
        const offset = offsets[i % offsets.length] ?? 0;
        const x = period > 0 ? -wrap(current.current * sp * dir, period) - offset : 0;
        trackX[i] = x;
        if (track) track.style.transform = `translate3d(${x}px, 0, 0) skewX(${velSkew * dir}deg)`;
      });

      // 2) conform every card to the screen-fixed wave by its current screen-X
      cardEls.current.forEach((arr, ri) => {
        if (!arr) return;
        const tx = trackX[ri] ?? 0;
        const count = rows[ri]?.length ?? 1;
        arr.forEach((el, idxInTrack) => {
          if (!el) return;
          const screenX = tx + idxInTrack * slot + cardW / 2; // card centre, screen space
          const t = (screenX / wavelength) * Math.PI * 2;
          const height = Math.sin(t);  // +1 crest, -1 trough
          const slope = Math.cos(t);   // slope -> twist
          const z = height * WAVE_AMP_Z * flatten;
          const pitch = -height * WAVE_PITCH * flatten;        // crest leans toward camera
          const twist = slope * WAVE_TWIST * flatten;
          const jit = jitter(idxInTrack % count);              // seamless across copies
          el.style.transform =
            `translateZ(${z}px) rotateX(${pitch}deg) rotateY(${twist}deg) rotateZ(${jit}deg)`;
        });
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', endDrag);
      document.documentElement.classList.remove('dragging');
    };
  }, [rows]);

  const rowSide = mobile ? `min(${CARD_VW_M}vw, ${CARD_MAX_VH_M}vh)` : `${CARD_W_VH}vh`; // large; rows overflow
  const cardGap = mobile ? `${HGAP_VW_M}vw` : `${HGAP_VW}vw`;
  const rowGap = mobile ? `${VGAP_VH_M}vh` : `${VGAP_PX}px`;

  return (
    <div
      className="flex h-full w-full flex-col justify-center"
      style={{ gap: rowGap, transformStyle: 'preserve-3d' }}
    >
      {rows.map((row, ri) => {
        const count = row.length;
        if (!cardEls.current[ri]) cardEls.current[ri] = [];
        return (
          <div key={ri} className="relative shrink-0" style={{ height: rowSide, transformStyle: 'preserve-3d' }}>
            <div
              ref={(el) => { tracks.current[ri] = el; }}
              className="absolute left-0 top-0 flex h-full flex-nowrap will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {[0, 1].map((copy) => (
                <div key={copy} className="flex h-full flex-nowrap" style={{ transformStyle: 'preserve-3d' }}>
                  {row.map((s, i) => {
                    const idxInTrack = copy * count + i;
                    return (
                      <div
                        key={`${s.id}-${copy}-${i}`}
                        ref={(el) => { cardEls.current[ri][idxInTrack] = el; }}
                        data-species-id={s.id}
                        className="card-fx h-full shrink-0 will-change-transform"
                        style={{
                          width: rowSide,              // square fixed size (responsive)
                          marginRight: cardGap,        // responsive horizontal gap
                          transformStyle: 'preserve-3d',
                          // transform is set imperatively each frame (wave conform);
                          // the entrance cascade animates OPACITY only (see globals.css)
                          ['--reveal-delay' as string]:
                            `${Math.min(2.0, 0.55 + ri * 0.16 + (i % count) * 0.06 + ((i * 7) % 3) * 0.05).toFixed(2)}s`,
                        }}
                      >
                        <SpeciesCard species={s} shared={false} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
