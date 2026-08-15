'use client';
import { useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, animate, useIsPresent, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { SPECIES, photoSrc, Species } from '@/lib/species';
import { useExperience, OriginRect } from '@/lib/store';
import { ease } from '@/animations/easings';
import { buildBeats } from './SpeciesInfo';

// The species story, as a stack of PAGES that slide.
//
// Each species owns a whole page; its plate and its writing together; and walking to the
// next animal slides the entire page away while the next one slides in. Everything on the
// outgoing page travels with it, including the faded watermark plate behind the text, so
// the picture changes to the next animal as part of the same move rather than being
// swapped underneath you.
//
// Each page also owns its own scroller. That is what makes this work: the page you were
// reading keeps its scroll position as it leaves, and the arriving page is simply a new
// element already at its top; no silent scroll resets to sequence against the animation.

export function SpeciesDetail() {
  const activeId = useExperience((s) => s.activeSpecies);
  const origin = useExperience((s) => s.activeOrigin);
  const setActive = useExperience((s) => s.setActiveSpecies);
  const audioOn = useExperience((s) => s.audioOn);
  const reduce = useReducedMotion();

  const index = SPECIES.findIndex((s) => s.id === activeId);
  const species = index >= 0 ? SPECIES[index] : undefined;

  // An origin rect means this story was opened from a card; its absence means we walked
  // here. Enough to tell the two entrances apart without extra state.
  const walked = !origin;

  // A ref, not state. setActive() writes to the zustand store, which notifies subscribers
  // synchronously, so the re-render it triggers could land BEFORE React committed a
  // setDir() from the same handler. The arriving page would then mount reading the
  // PREVIOUS direction, and framer only reads `initial` at mount, so the wrong direction
  // stuck: "Loài trước" entered from the right exactly like "Loài tiếp theo". Mutating a
  // ref before setActive means whichever render the store triggers already sees the new
  // value.
  const dirRef = useRef(1);
  // Held for the length of a slide so a second walk can't start mid-move and leave three
  // pages stacked.
  const busy = useRef(false);
  const unlockRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(unlockRef.current), []);

  const goSpecies = (step: number) => {
    if (index < 0 || busy.current) return;
    busy.current = true;
    dirRef.current = step >= 0 ? 1 : -1;
    setActive(SPECIES[(index + step + SPECIES.length) % SPECIES.length].id, null);
    window.clearTimeout(unlockRef.current);
    unlockRef.current = window.setTimeout(() => { busy.current = false; }, reduce ? 2000 : 3400);
  };

  // Audio lives on the shell, not the page: during a slide two pages exist briefly, and a
  // per-page element would start the incoming track over the outgoing one.
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (species?.audio && audioOn) a.play().catch(() => {});
    else a.pause();
  }, [species?.id, species?.audio, audioOn]);

  useEffect(() => {
    if (!species) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
      else if (e.key === 'ArrowRight') goSpecies(1);
      else if (e.key === 'ArrowLeft') goSpecies(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [species, index, setActive]);

  // Both pages travel the SAME distance at the SAME speed. They are adjacent frames of a
  // filmstrip, not two sheets sliding over one another: giving the outgoing page a longer
  // duration made it lag behind and get covered, which showed as a hard vertical seam
  // through the artwork.
  //
  // Reduced motion keeps the unhurried pace and simply travels less far. Collapsing the
  // duration instead (the original branch ran 0.5s over 24% of the screen) is not an
  // accommodation; it is the same movement fired three times as fast, and fast motion is
  // exactly what vestibular sensitivity reacts to.
  const travel = reduce ? 55 : 100;
  const dur = reduce ? 1.8 : 3.2;

  return (
    <AnimatePresence>
      {species && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: ease.quartInOut }}
          // overflow-hidden so pages sliding a full viewport width can't extend the
          // document or introduce a horizontal scrollbar.
          className="fixed inset-0 z-[100] overflow-hidden bg-cream"
        >
          {/* initial={false} means the FIRST page doesn't slide in, the plate flight from
              the clicked card carries that entrance instead. Every page after it slides.
              Default (sync) mode so both pages are on screen and genuinely travel past each
              other; "wait" would empty the screen between them. */}
          <AnimatePresence initial={false} custom={dirRef.current}>
            <motion.div
              key={species.id}
              custom={dirRef.current}
              // VARIANTS, not inline objects. `custom` is the only way to hand the current
              // direction to a page that is LEAVING, because AnimatePresence re-renders the
              // stored element it captured on an earlier render, which still carries the old
              // direction. But custom is only consulted when the target is a variant
              // function; against an inline exit={{ ... }} it is silently ignored, which is
              // why the outgoing page kept exiting the same way whichever button was pressed.
              variants={{
                enter: (d: number) => ({ x: `${travel * d}%` }),
                center: { x: '0%' },
                // No scale: a page that shrinks while it slides no longer lines up
                // edge-to-edge with the one following it, which reopens the seam.
                exit: (d: number) => ({ x: `${-travel * d}%` }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: dur, ease: ease.page }}
              style={{ willChange: 'transform' }}
              // NO background and no shadow on the page; this was the mistake behind the
              // "layers over each other" look. Each plate is centred with wide empty
              // margins, so sliding two OPAQUE full-viewport panels past one another showed
              // a sliver of the old artwork, then a large empty void, then the new plate,
              // with a hard vertical seam between them. The shadow only outlined it.
              //
              // The ground is a single unbroken cream, on the shell. Leaving the pages
              // transparent means there is no page edge to see at all: what travels is the
              // artwork and the writing, across one continuous field.
              className="absolute inset-0"
            >
              <SpeciesStory
                species={species}
                walked={walked}
                origin={origin}
                onWalk={goSpecies}
                index={index}
                reduce={!!reduce}
              />
            </motion.div>
          </AnimatePresence>

          {species.audio && <audio ref={audioRef} src={species.audio} loop preload="auto" />}

          {/* Close. Above the pages so it survives the slide. */}
          <button
            onClick={() => setActive(null)}
            aria-label="Đóng"
            onMouseEnter={() => useExperience.getState().setCursor('drag', 'close')}
            onMouseLeave={() => useExperience.getState().setCursor('default')}
            className="absolute z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#f7f2e2] text-ink shadow-md ring-1 ring-ink/15 transition-colors hover:bg-ink hover:text-cream md:h-10 md:w-10"
            style={{
              top: 'max(0.75rem, env(safe-area-inset-top))',
              right: 'max(0.75rem, env(safe-area-inset-right))',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// One species = one page. Owns its scroller, so its scroll position travels with it.
function SpeciesStory({
  species,
  walked,
  origin,
  onWalk,
  index,
  reduce,
}: {
  species: Species;
  walked: boolean;
  origin: OriginRect | null;
  onWalk: (step: number) => void;
  index: number;
  reduce: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const beats = useMemo(() => buildBeats(species), [species]);

  // The page that leaves has to show its animal.
  //
  // The walk buttons live at the BOTTOM of the story, so at the moment you press one this
  // page is showing its last beat, the nav, and 40dvh of empty cream, with its plate down
  // to an 18% watermark. Sliding that away is sliding away a blank field; which is why
  // the change read as a single page appearing from nowhere rather than one page handing
  // over to another.
  //
  // Scroll drives the plate: it recedes rather than disappearing, so the animal stays
  // present behind the reading. Measured by hand rather than with useScroll({ container }),
  // which reported progress 1 forever here because the ref is null on the first render.
  const scrollYProgress = useMotionValue(0);
  const isPresent = useIsPresent();

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      // While this page is leaving, its progress is being animated by hand. A stray
      // momentum-scroll event here would fight that animation for the same value.
      if (!isPresent) return;
      const max = el.scrollHeight - el.clientHeight;
      scrollYProgress.set(max > 0 ? el.scrollTop / max : 0);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    return () => el.removeEventListener('scroll', update);
  }, [scrollYProgress, isPresent]);

  // The page that leaves has to show its animal; at the bottom of a story the plate is
  // down to an 18% watermark, so sliding that away is sliding away a blank field.
  //
  // Measured: the previous version tweened el.scrollTop from JS, which forces a synchronous
  // layout AND emits a scroll event every frame; those events then drove the plate's scale
  // and opacity while the compositor was transforming the whole page. Frame timing across
  // the walk was 10 frames over 20ms, worst 96ms; the animation collapsing to ~10fps.
  //
  // scrollYProgress is just a MotionValue, and the plate's transforms already derive from
  // it. Animating THAT reaches the same picture through pure transforms: no layout, no
  // scroll events, no scrollTop writes. The plate is sticky, so it is on screen at any
  // scroll position; growing it back in place is what shows the animal leaving.
  useEffect(() => {
    if (isPresent) return;
    const controls = animate(scrollYProgress, 0, {
      duration: reduce ? 1.4 : 2.4,
      ease: ease.page,
    });
    return () => controls.stop();
  }, [isPresent, reduce, scrollYProgress]);

  const plateScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.62]);
  const plateOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0.18]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.04], [1, 0]);

  // Where the plate will sit, computed rather than measured. The old version measured it in
  // a layout effect, but framer reads `initial` at mount and ignores later updates; so the
  // fly-from-card values arrived too late to ever be used and the plate silently fell back
  // to a plain scale-up. These are the same numbers the CSS resolves:
  //   width  = min(1024px, 58dvh, viewport - 48px of px-6 gutters), square
  //   top    = 6dvh
  const flip = useMemo(() => {
    if (!origin || typeof window === 'undefined') return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(1024, vh * 0.58, vw - 48);
    const cx = vw / 2;
    const cy = vh * 0.06 + w / 2;
    return { x: origin.cx - cx, y: origin.cy - cy, scale: w > 0 ? origin.w / w : 0.3 };
  }, [origin]);

  return (
    <div
      ref={scrollRef}
      className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {/* Stage: sticky, so the plate holds this page while its own writing travels past.
          Deliberately a plain div. It used to carry a ±14% "parallax" transform, but a
          transform on a position:sticky element forces its offset to be recomputed every
          frame, inside a scroller that was also being scrolled, inside a page that was
          also being transformed. That was a measurable share of the dropped frames, in
          exchange for an offset too small to perceive. */}
      <div className="sticky top-0 flex h-[100dvh] items-start justify-center px-6 pt-[6dvh]">
        <motion.div
          style={{ scale: plateScale, opacity: plateOpacity }}
          // aspect-square + max-width of min(1024px, 58dvh) enforces "never upscaled" AND
          // "always fits": the source is 1024px, and a square box means the same cap bounds
          // the height, so a short viewport shrinks the plate instead of cropping it.
          className="relative aspect-square w-full max-w-[min(1024px,58dvh)]"
        >
          <motion.div
            // Fly from the clicked card, tilting to flat as it lands. Only ever runs on a
            // fresh open; a walk slides the whole page instead, so `flip` is null and this
            // is a soft settle that the slide covers anyway.
            initial={
              flip
                ? { x: flip.x, y: flip.y, scale: flip.scale, rotate: -1.4 }
                : { scale: 0.98, opacity: 0, rotate: -0.6 }
            }
            animate={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
            transition={{
              duration: 0.9,
              ease: ease.expoOut,
              rotate: { duration: 1.3, ease: ease.expoOut },
            }}
            className="h-full w-full"
          >
            <div className="relative aspect-square w-full overflow-hidden">
              {species.video ? (
                <video
                  src={species.video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : species.photo ? (
                <>
                  {/* The 640px thumb is already decoded from the gallery card, so it paints
                      instantly while the 1024px plate streams in over it. */}
                  <img
                    src={photoSrc(species.photo, 'thumb')}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <motion.img
                    src={photoSrc(species.photo, 'full')}
                    alt={species.name}
                    decoding="async"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: walked ? 0.05 : 0.35, duration: 0.8 }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </>
              ) : (
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(120% 90% at 50% 40%, ${species.accent}dd, ${species.accent}66 45%, #f3eed7 82%)`,
                  }}
                />
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll hint, gone the moment you start. */}
        <motion.span
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-8 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-ink/40"
        >
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            // No plate flight to wait out when we slid in here.
            transition={{ delay: walked ? 2.9 : 1.15, duration: 1.0 }}
            className="inline-block"
          >
            Cuộn để tìm hiểu
          </motion.span>
        </motion.span>
      </div>

      {/* Beats sit over the sticky stage. -mt-[42dvh] with NO compensating top padding is
          the point: it lifts the title into the bottom of the first screen, under the plate,
          so "image appears then information appears" happens without a scroll. */}
      <div className="relative z-10 mx-auto -mt-[42dvh] flex max-w-2xl flex-col gap-[24dvh] px-6 pb-[40dvh] sm:px-8">
        {beats.map((beat, i) => (
          <motion.section
            key={beat.id}
            initial={{ opacity: 0, y: 40 }}
            // The title is on screen from the moment the page arrives, so it animates on
            // mount. Everything after it waits until you scroll to it; once, so scrolling
            // back doesn't re-run the entrance.
            {...(i === 0
              ? { animate: { opacity: 1, y: 0 } }
              : {
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.35, root: scrollRef },
                })}
            transition={{
              duration: 0.9,
              ease: ease.expoOut,
              // 0.75 on a fresh open is the plate's flight finishing. Arriving by slide has
              // no flight to wait for, and the page is already moving.
              delay: i === 0 ? (walked ? 2.0 : 0.75) : 0,
            }}
            className="flex flex-col gap-4"
          >
            {beat.label && (
              <h3 className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink/45">
                {beat.label}
              </h3>
            )}
            {beat.content}
          </motion.section>
        ))}

        {/* End of the story: walk on, or go back to the field. */}
        <motion.nav
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5, root: scrollRef }}
          transition={{ duration: 0.8, ease: ease.expoOut }}
          className="flex items-center justify-between gap-6 border-t border-ink/10 pt-8"
        >
          <Walk dir={-1} onClick={() => onWalk(-1)} label={SPECIES[(index - 1 + SPECIES.length) % SPECIES.length]?.name} />
          <Walk dir={1} onClick={() => onWalk(1)} label={SPECIES[(index + 1) % SPECIES.length]?.name} />
        </motion.nav>
      </div>
    </div>
  );
}

function Walk({ dir, onClick, label }: { dir: 1 | -1; onClick: () => void; label?: string }) {
  if (!label) return null;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => useExperience.getState().setCursor('view', dir === 1 ? 'next' : 'prev')}
      onMouseLeave={() => useExperience.getState().setCursor('default')}
      className={`group flex max-w-[46%] flex-col gap-1 ${dir === 1 ? 'items-end text-right' : 'items-start text-left'}`}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink/40">
        {dir === 1 ? 'Loài tiếp theo' : 'Loài trước'}
      </span>
      <span className="font-serif text-xl text-ink/70 transition-colors group-hover:text-ink">
        {label}
      </span>
    </button>
  );
}
