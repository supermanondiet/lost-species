'use client';
import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SPECIES, photoSrc } from '@/lib/species';
import { useExperience } from '@/lib/store';
import { ease } from '@/animations/easings';

// Self-contained detail modal: dimmed/blurred backdrop + a panel that scales/fades
// in, then staggered text. Independent of shared-element layout so it works with
// the looping (duplicated) cards.
export function SpeciesDetail() {
  const activeId = useExperience((s) => s.activeSpecies);
  const setActive = useExperience((s) => s.setActiveSpecies);
  const audioOn = useExperience((s) => s.audioOn);
  const species = SPECIES.find((s) => s.id === activeId);

  // Per-species sound: play while this card's detail view is open and sound is on;
  // it stops automatically when the element unmounts on close.
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (species?.audio && audioOn) a.play().catch(() => {});
    else a.pause();
  }, [species?.id, species?.audio, audioOn]);

  return (
    <AnimatePresence>
      {species && (
        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            animate={{ opacity: 1, backdropFilter: 'blur(10px)' }}
            exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
            transition={{ duration: 0.6, ease: ease.quartInOut }}
            className="absolute inset-0 bg-cream/75"
            onClick={() => setActive(null)}
            onMouseEnter={() => useExperience.getState().setCursor('drag', 'close')}
            onMouseLeave={() => useExperience.getState().setCursor('default')}
          />

          <motion.article
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.7, ease: ease.expoOut }}
            // md:grid-rows-[minmax(0,1fr)] is load-bearing. On md this switches from flex to
            // grid, which makes the panel's flex-1/min-h-0 inert — the implicit row is auto
            // sized, so a long blurb grew the row past max-h-[86dvh], overflow-y-auto never
            // engaged, and overflow-hidden simply CLIPPED the end of the panel (taking the
            // "Đóng" button with it, unreachable). minmax(0,1fr) lets the row shrink below
            // its content so the panel is bounded and scrolls itself.
            className="relative flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-sm bg-[#f7f2e2] shadow-2xl md:grid md:grid-cols-2 md:grid-rows-[minmax(0,1fr)]"
            style={{ maxHeight: '86dvh' }}
          >
            {/* Always-visible close (X) — on phones the "Đóng" button at the end of the
                text can sit below the fold, so this is the guaranteed way back out. */}
            <button
              onClick={() => setActive(null)}
              aria-label="Đóng"
              onMouseEnter={() => useExperience.getState().setCursor('drag', 'close')}
              onMouseLeave={() => useExperience.getState().setCursor('default')}
              // 44px tap target (was 40, under the guideline) and an opaque fill + ring, so it
              // stays legible over a photo that happens to be bright in its top-right corner
              className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#f7f2e2] text-ink shadow-md ring-1 ring-ink/15 transition-colors hover:bg-ink hover:text-cream md:right-4 md:top-4 md:h-10 md:w-10"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            {/* h-[30dvh], not 34vh: the article is capped in dvh (small viewport) while vh
                measures the large one, so on a phone with browser chrome the photo was
                claiming ~47% of the modal and squeezing the text panel that has to scroll. */}
            <div className="relative h-[30dvh] w-full shrink-0 overflow-hidden md:h-auto">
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
                // The 640px thumb is already decoded (the gallery card behind this modal is
                // showing it), so it paints instantly as a base layer while the 1024px full
                // rendition streams in over it — no white flash on open.
                <>
                  <img
                    src={photoSrc(species.photo, 'thumb')}
                    alt=""
                    aria-hidden
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <img
                    src={photoSrc(species.photo, 'full')}
                    alt={species.name}
                    decoding="async"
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
              {species.audio && <audio ref={audioRef} src={species.audio} loop preload="auto" />}
            </div>
            {/* Panel = a bounded column split in two: a text area that scrolls, and a footer
                that never does. "Đóng" lives in the footer, so it is on screen from the moment
                the card opens regardless of how long the blurb runs — no scrolling to reach it.
                md:max-h pins the panel to the article's own cap, which is what lets the inner
                area resolve a height and actually scroll when it is a grid item on desktop. */}
            <div className="flex min-h-0 flex-1 flex-col md:max-h-[86dvh]">
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-6 pt-5 [touch-action:pan-y] sm:p-8 md:p-12 md:pb-8">
              {/* md:my-auto rather than justify-center on the scroller: auto margins centre
                  the text when it fits and collapse to 0 when it doesn't, so the top stays
                  scrollable. justify-center strands overflow at the START — the first
                  paragraph would be cut off with no way to scroll up to it. */}
              <div className="flex flex-col gap-4 md:my-auto md:gap-5">
              <motion.span
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.7, ease: ease.expoOut }}
                className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink/50"
              >
                {species.binomial} · năm {species.lost}
              </motion.span>
              <motion.h2
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.7, ease: ease.expoOut }}
                className="font-serif text-3xl leading-tight text-ink md:text-5xl"
              >
                {species.name}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.7, ease: ease.expoOut }}
                className="font-sans text-sm leading-relaxed text-ink/75"
              >
                {species.blurb}
              </motion.p>
              </div>
            </div>
            {/* footer — outside the scroller, so it can never scroll out of reach */}
            <div className="shrink-0 border-t border-ink/10 px-6 py-4 sm:px-8 md:px-12 md:py-5">
              <motion.button
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                onClick={() => setActive(null)}
                onMouseEnter={() => useExperience.getState().setCursor('drag', 'close')}
                onMouseLeave={() => useExperience.getState().setCursor('default')}
                className="border border-ink px-6 py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-ink hover:text-cream"
              >
                Đóng
              </motion.button>
            </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
