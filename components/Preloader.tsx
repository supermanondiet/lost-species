'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SPECIES, photoSrc, lostYear } from '@/lib/species';
import { useExperience } from '@/lib/store';
import { ease } from '@/animations/easings';

// LOADING = A REGISTER BEING WRITTEN.
//
// The bar isn't a simulation any more: it fetches and decodes every gallery thumbnail, and
// each photo that lands writes one more name into a pre-ruled memorial register. So the wait
// *is* the opening gesture — the record being kept — and when the veil parts the field behind
// it is already painted instead of showing a screen of blank cards.
//
// All 26 lines are ruled from the first frame, so the total is tangible before anything has
// loaded, and the page reads as an empty record book rather than a progress widget.
//
// Reveal pacing is deliberately decoupled from the network. Completed decodes queue up and are
// released one every MIN_STEP ms, so the register always reads as a sequence even on a warm
// cache, and never runs ahead of what has actually loaded on a slow one.
//
// MIN_STEP is deliberately shorter than a line's 0.85s write, so several lines are always
// mid-animation — the page reads as one continuous wash of ink rather than 26 discrete pops.
// INTRO_HOLD covers the ruling drawing itself in, so the opening second is spent ruling the
// page rather than staring at a finished blank one.
const MIN_STEP = 105;
const INTRO_HOLD = 1250;

const ROLL = SPECIES.filter((s) => s.photo);

export function Preloader() {
  const loaded = useExperience((s) => s.loaded);
  const entered = useExperience((s) => s.entered);
  const setLoaded = useExperience((s) => s.setLoaded);
  const setEntered = useExperience((s) => s.setEntered);

  const [revealed, setRevealed] = useState(0);
  const [reduced, setReduced] = useState(false);
  // decodes land here out of order; only the COUNT is used, so lines always fill top-to-bottom
  const queue = useRef(0);

  useEffect(() => {
    const lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduced(lowMotion);

    // Decode rather than merely load: decode() resolves when the bitmap is ready to paint, so
    // entering the experience can't stall on 26 simultaneous decodes. Errors resolve too — one
    // missing file must never wedge the loader.
    ROLL.forEach((s) => {
      const img = new Image();
      const done = () => { queue.current += 1; };
      img.src = photoSrc(s.photo!, 'thumb');
      if (img.decode) img.decode().then(done, done);
      else { img.onload = done; img.onerror = done; }
    });

    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      if (!lowMotion && now - t0 < INTRO_HOLD) { raf = requestAnimationFrame(tick); return; }
      if (queue.current > 0 && now - last >= (lowMotion ? 0 : MIN_STEP)) {
        last = now;
        const take = lowMotion ? queue.current : 1;   // reduced motion: no paced writing
        queue.current -= take;
        setRevealed((n) => n + take);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Every name written -> the Enter affordance may appear.
  useEffect(() => {
    if (revealed >= ROLL.length) setLoaded(true);
  }, [revealed, setLoaded]);

  const total = ROLL.length;
  const progress = total ? revealed / total : 1;

  return (
    <AnimatePresence>
      {!entered && (
        // pointer-events-none is load-bearing, not cosmetic. This is the only full-screen
        // layer above the field that could ever swallow input (grain, vignette, cursor and
        // atmosphere are all already transparent to events). The gallery's wheel/mousedown/
        // touchstart handlers only act when the event target is inside [data-field], so if
        // this sheet lingers even one frame past the veil panels sliding away — a stalled
        // exit animation, a slow frame — every click AND the wheel die together while the
        // gallery looks perfectly normal behind it. Only the Enter button needs events.
        <motion.div className="pointer-events-none fixed inset-0 z-[200] text-ink">
          {/* ── the veil: two paper panels that part vertically on exit ── */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-cream"
            exit={{ y: '-100.5%' }}
            transition={{ delay: 0.55, duration: 1.55, ease: ease.veil }}
          >
            <motion.div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
              style={{ background: 'linear-gradient(to top, rgba(28,25,20,0.16), transparent)' }}
              initial={{ opacity: 0 }}
              exit={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.5 }}
            />
          </motion.div>
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-cream"
            exit={{ y: '100.5%' }}
            transition={{ delay: 0.55, duration: 1.55, ease: ease.veil }}
          >
            <motion.div
              className="pointer-events-none absolute inset-x-0 top-0 h-24"
              style={{ background: 'linear-gradient(to bottom, rgba(28,25,20,0.16), transparent)' }}
              initial={{ opacity: 0 }}
              exit={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.5 }}
            />
          </motion.div>

          {/* hairline ink seam — draws from the centre, then dissolves as the veil parts */}
          <motion.div
            className="absolute left-[10vw] right-[10vw] top-[calc(50%-0.5px)] h-px bg-ink"
            style={{ originX: 0.5 }}
            initial={{ scaleX: 0, opacity: 0 }}
            exit={{ scaleX: [0, 1, 1], opacity: [0, 0.55, 0] }}
            transition={{ delay: 0.12, duration: 1.7, times: [0, 0.3, 1], ease: 'easeInOut' }}
          />

          {/* ── the register ── */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-[6vw] py-6 [@media(max-height:560px)]:py-3"
            exit={{ opacity: 0, y: -36, filter: 'blur(6px)' }}
            transition={{ duration: 0.5, ease: ease.quartInOut }}
          >
            {/* Both labels are mounted and cross-faded through the mask by opacity/y. This
                deliberately avoids a nested AnimatePresence: one inside an exiting tree can
                defer its own children and leave the ancestor's removal unsettled, which is
                precisely the failure that leaves this sheet on top of the field. */}
            <div className="relative h-[14px] w-full overflow-hidden">
              {(['writing', 'done'] as const).map((k) => {
                const shown = k === (loaded ? 'done' : 'writing');
                // the first label leaves upward; the second waits BELOW the mask until its
                // turn, so it never slides through frame on mount
                const parked = k === 'writing' ? '-110%' : '110%';
                return (
                  <motion.span
                    key={k}
                    initial={{ y: '110%', opacity: k === 'writing' ? 1 : 0 }}
                    animate={{ y: shown ? '0%' : parked, opacity: shown ? 1 : 0 }}
                    transition={{ duration: 0.8, ease: ease.expoOut }}
                    className="absolute inset-x-0 block text-center font-mono text-[10px] uppercase leading-[14px] tracking-[0.42em] text-ink/45"
                  >
                    {k === 'done' ? `${total} loài` : 'Đang ghi danh'}
                  </motion.span>
                );
              })}
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 1.1, ease: ease.expoOut }}
              className="mt-5 text-center font-serif text-3xl leading-tight md:text-4xl [@media(max-height:560px)]:mt-2 [@media(max-height:560px)]:text-xl"
            >
              Những loài đã mất
            </motion.h1>

            {/* THE LEDGER — all 26 lines are ruled from the first frame; each fills as its
                photo finishes decoding. Type is sized off viewport height so the whole
                register always fits without scrolling, and it splits into two columns on
                wide screens (reads like a printed index) and on short ones (landscape phones).
                grid-flow-col + 13 explicit rows keeps that two-column form reading as an index
                — 01-13 down the left, 14-26 down the right — not a row-major zig-zag. */}
            <motion.div
              className="mt-[2.6dvh] grid w-full max-w-[34rem] gap-x-12 [--row:clamp(15px,2.05dvh,30px)] [@media(max-height:560px)]:[--row:11px] [@media(max-height:560px)]:[font-size:9px] md:max-w-[62rem] md:grid-flow-col md:grid-rows-[repeat(13,minmax(0,1fr))] [@media(max-height:560px)]:grid-flow-col [@media(max-height:560px)]:grid-rows-[repeat(13,minmax(0,1fr))]"
              style={{ fontSize: 'clamp(9px, 1.3dvh, 15px)' }}
              variants={{ out: { transition: { staggerChildren: 0.012, staggerDirection: -1 } } }}
              exit="out"
            >
              {ROLL.map((s, i) => {
                const on = i < revealed;
                const newest = i === revealed - 1 && !loaded;
                return (
                  <motion.div
                    key={s.id}
                    // FIXED height, and every element that will ever occupy the line is present
                    // from the first frame. Writing a name only changes opacity/transform, so
                    // nothing below it ever reflows — the whole page stays perfectly still.
                    className="relative flex items-center gap-[0.7em]"
                    style={{ height: 'var(--row)' }}
                    variants={{ out: { opacity: 0, y: -8, transition: { duration: 0.3 } } }}
                  >
                    {/* the ruling — one hairline per line, edge to edge like real ledger paper.
                        It draws itself left-to-right during the intro hold, so the page rules
                        itself before a single name is written. */}
                    <motion.span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-[0.15em] origin-left border-b border-ink/[0.09]"
                      initial={reduced ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1, borderColor: on ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.09)' }}
                      transition={{
                        scaleX: { duration: 0.85, delay: 0.2 + i * 0.014, ease: ease.expoOut },
                        borderColor: { duration: 0.9, ease: 'easeOut' },
                      }}
                    />

                    <motion.span
                      className="relative w-[2ch] shrink-0 text-right font-mono tabular-nums text-[0.82em]"
                      initial={false}
                      animate={{ opacity: on ? 0.42 : 0.16 }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </motion.span>

                    {/* the pen: a single mark that GLIDES down the register via layoutId,
                        instead of a caret teleporting between 26 rows */}
                    {i === revealed && !reduced && !loaded && (
                      <motion.span
                        layoutId="pen"
                        aria-hidden
                        // absolutely placed so it sits in the gutter without being a flex item —
                        // a pen that pushed the line's text sideways as it arrived would put
                        // back exactly the jitter the fixed row height removes
                        className="pointer-events-none absolute left-[calc(2ch+0.28em)] top-[calc(50%-0.45em)] h-[0.9em] w-px bg-ink/50"
                        animate={{ opacity: [0.55, 0.15] }}
                        transition={{
                          layout: { duration: 0.3, ease: ease.expoOut },
                          opacity: { duration: 1.1, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                        }}
                      />
                    )}

                    {/* written content — always mounted, revealed by opacity + a 4px settle */}
                    <motion.span
                      className="relative flex min-w-0 flex-1 items-baseline gap-[0.7em]"
                      initial={false}
                      animate={{ opacity: on ? (newest ? 1 : 0.6) : 0, y: on ? 0 : 4 }}
                      transition={{ duration: 0.85, ease: ease.expoOut }}
                    >
                      <span className="shrink-0 whitespace-nowrap font-serif">{s.name}</span>
                      <span className="hidden min-w-0 shrink truncate font-mono text-[0.7em] uppercase tracking-[0.12em] text-ink/35 md:inline">
                        {s.binomial}
                      </span>
                      <span className="flex-1" />
                      <span className="shrink-0 font-mono tabular-nums text-[0.82em] text-ink/55">
                        {lostYear(s.lost)}
                      </span>
                    </motion.span>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* hairline progress rule — the register itself is the readout now, so the
                numeric count is gone and only the ink line tracks how far along we are */}
            <div className="mt-[2.6dvh] flex w-full max-w-[34rem] flex-col items-center md:max-w-[62rem]">
              <div className="h-px w-full overflow-hidden bg-ink/15">
                <motion.div
                  className="h-full w-full origin-left bg-ink"
                  initial={false}
                  animate={{ scaleX: progress }}
                  // longer than MIN_STEP so consecutive steps blend into one continuous crawl
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* The closing line and the button live in a slot that is reserved from the first
                frame. Letting them mount into a justify-center column would shove the whole
                register upward at the exact moment of arrival — the page must be still there. */}
            <div className="flex h-[15dvh] min-h-[104px] shrink-0 flex-col items-center justify-start pt-[2.6dvh] [@media(max-height:560px)]:h-[84px] [@media(max-height:560px)]:min-h-0 [@media(max-height:560px)]:pt-2">
            <AnimatePresence>
              {loaded && (
                <motion.div
                  className="flex flex-col items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: ease.expoOut }}
                    className="text-center font-serif text-base text-ink/70 md:text-lg"
                  >
                    Hãy dành một phút lặng để nhớ về chúng.
                  </motion.p>
                  <motion.button
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.8, ease: ease.expoOut }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setEntered(true)}
                    onMouseEnter={() => useExperience.getState().setCursor('hover')}
                    onMouseLeave={() => useExperience.getState().setCursor('default')}
                    // the one element in the loader that must receive clicks
                    className="pointer-events-auto mt-[2.2dvh] border border-ink px-10 py-3 font-mono text-xs uppercase tracking-[0.3em] transition-colors hover:bg-ink hover:text-cream"
                  >
                    Tìm hiểu thêm
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
