'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Species, photoSrc, lostLabel } from '@/lib/species';
import { useExperience } from '@/lib/store';
import { ease } from '@/animations/easings';

// Clean polaroid: a near-white paper square with a soft, blended radial "aura" in the
// centre (the species' visual fingerprint) and a small caption strip below it. No CSS
// filters or per-frame transforms here; the only animation is the row's translate;
// so a screen full of these stays cheap to composite.
export function SpeciesCard({
  species,
  shared = true,
}: {
  species: Species;
  index?: number;
  shared?: boolean;
}) {
  const setActive = useExperience((s) => s.setActiveSpecies);
  const setCursor = useExperience((s) => s.setCursor);
  // The detail view renders its own plate for this species, so leaving the card visible
  // put the same animal on screen twice while the plate flew. Both looping duplicates of
  // the clicked species hide together, which is what we want.
  const focused = useExperience((s) => s.activeSpecies) === species.id;
  const layout = shared ? { layoutId: `card-${species.id}` } : {};

  // A missing/404 photo falls through to the video branch and then to the painted aura,
  // so a broken file shows a coloured frame rather than a blank white square.
  const [failed, setFailed] = useState(false);

  // Grid video is expensive, so only decode/play the ones actually on screen:
  // pause any card whose video has scrolled out of the viewport.
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) v.play().catch(() => {}); else v.pause(); },
      { threshold: 0.05 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [species.video]);

  const aura = [
    `radial-gradient(38% 38% at 41% 38%, color-mix(in srgb, ${species.accent} 55%, #f0b24a) 0%, transparent 60%)`,
    `radial-gradient(42% 42% at 62% 56%, color-mix(in srgb, ${species.accent} 60%, #4f93a8) 0%, transparent 62%)`,
    `radial-gradient(34% 34% at 56% 34%, color-mix(in srgb, ${species.accent} 50%, #d76a55) 0%, transparent 58%)`,
    `radial-gradient(52% 52% at 50% 48%, ${species.accent} 0%, ${species.accent}55 30%, transparent 70%)`,
  ].join(', ');

  return (
    <motion.button
      {...layout}
      data-species-id={species.id}
      // Native clicks still land on cards in some layouts (the gallery's openAt hit-test is
      // the main path). Measure here too so the detail view flies from this card either way.
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setActive(species.id, { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width });
      }}
      onMouseEnter={() => setCursor('view', 'view')}
      onMouseLeave={() => setCursor('default')}
      className="group relative block h-full w-full text-left"
      whileHover={{ y: -6, transition: { duration: 0.4, ease: ease.expoOut } }}
      // Fast, so the card is gone before the plate has travelled far enough for the two
      // to be seen together.
      animate={{ opacity: focused ? 0 : 1 }}
      transition={{ duration: focused ? 0.18 : 0.5, ease: ease.quartInOut }}
    >
      {/* Warm ivory paper, floating with a soft diffused shadow */}
      <div className="card-paper relative flex h-full w-full flex-col bg-[#faf6e6] p-[9%] shadow-[0_40px_80px_-30px_rgba(34,30,24,0.22),0_10px_24px_-16px_rgba(34,30,24,0.12)] transition-shadow duration-500 group-hover:shadow-[0_56px_100px_-28px_rgba(34,30,24,0.3)]">
        {/* Grid frame prefers the still image (a light thumbnail). Video is used here only
            when there's no image; the detail view is where video really plays. */}
        <div className="relative flex-1 overflow-hidden">
          {species.photo && !failed ? (
            <img
              src={photoSrc(species.photo, 'thumb')}
              alt={species.name}
              width={640}
              height={640}
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : species.video ? (
            <video
              ref={videoRef}
              src={species.video}
              muted
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0" style={{ backgroundImage: aura }} />
          )}
        </div>
        {/* Polaroid caption */}
        <div className="pt-[7%] text-center">
          <h3 className="font-serif text-lg leading-tight text-ink/90">{species.name}</h3>
          {/* lostLabel, not `năm {lost}`: most of these animals have no date of death,
              they are simply gone from Vietnam, and the old template printed the
              literal string "năm Không rõ" on 20 of the 26 cards. */}
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-ink/40">
            {lostLabel(species)}
          </p>
        </div>
      </div>
    </motion.button>
  );
}
