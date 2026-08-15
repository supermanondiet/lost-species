'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SPECIES } from '@/lib/species';
import { InfiniteGallery, galleryGridHeight, isMobileLayout } from './InfiniteGallery';
import { useExperience } from '@/lib/store';
import { pointer, touchPan } from '@/lib/pointer';
import { damp, clamp } from '@/lib/utils';
import { ease } from '@/animations/easings';

// Single screen: three infinite horizontal rows inside a mouse-driven "camera". The
// rows total >100vh (they overflow), and moving the mouse pans + tilts the whole stage
// vertically so you can look UP to reveal the top row and DOWN to reveal the bottom one
//; a real 3D-space feel. Only one transform is written per frame, so it stays cheap.
export function SpeciesField() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const audioOn = useExperience((s) => s.audioOn);
  const toggleAudio = useExperience((s) => s.toggleAudio);
  const entered = useExperience((s) => s.entered);
  const activeSpecies = useExperience((s) => s.activeSpecies);
  const activeOrigin = useExperience((s) => s.activeOrigin);
  const setCursor = useExperience((s) => s.setCursor);
  const stageRef = useRef<HTMLDivElement>(null);
  const ambientRef = useRef<HTMLAudioElement>(null);
  const list = SPECIES;

  // Ambient background track: plays in the grid once entered and sound is on, and
  // ducks (pauses) while a detail view is open so the per-species sound has the stage.
  useEffect(() => {
    const a = ambientRef.current;
    if (!a) return;
    if (audioOn && entered && activeSpecies === null) a.play().catch(() => {});
    else a.pause();
  }, [audioOn, entered, activeSpecies]);

  // Esc closes the About panel. It has an X button and a click-away backdrop, but neither
  // is reachable from the keyboard, and this mirrors the same handler in SpeciesDetail.
  useEffect(() => {
    if (!aboutOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setAboutOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aboutOpen]);

  // Camera look-around: mouse Y pans up/down to reveal the overflowing top/bottom rows, mouse X
  // pans left/right to look across the field; small rotateX/rotateY add a 3D "turn the head" feel.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const c = { ty: 0, tx: 0, rx: 0, ry: 0 };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Park the camera entirely while a story is open. Freezing the targets (the `held`
      // flag below) stopped the camera MOVING but left the loop reading window dimensions,
      // running four damp() calls and rewriting stageRef's transform every frame; which
      // re-composites the whole 3D field behind a detail view that fully covers it.
      // Skipping the work leaves the transform exactly where it was.
      if (useExperience.getState().activeSpecies !== null) {
        raf = requestAnimationFrame(loop);
        return;
      }
      // Pan range = exactly how far the rows overflow the screen, so you can reach the
      // hidden rows but never pan past them into empty background. On touch layouts the
      // rows overflow on purpose and the vertical swipe (touchPan) is what pans; the
      // raw pointer can't be used there because touches also fire pointermove and the
      // camera would jump to wherever the finger lands.
      const gridH = galleryGridHeight(window.innerWidth, window.innerHeight);
      const range = Math.max(0, (gridH - window.innerHeight) / 2);
      const hrange = window.innerWidth * 0.2;             // how far you can look left/right
      const mobileNav = isMobileLayout(window.innerWidth);
      // Only while a detail modal is open, hold the camera still so the blurred hero behind
      // it stays inert. Otherwise (including during clicks) it follows the pointer as usual.
      const held = useExperience.getState().activeSpecies !== null;
      const panY = mobileNav ? clamp(touchPan.y, -range, range) : pointer.ny * range;
      const tyT = held ? c.ty : panY;
      const txT = held ? c.tx : mobileNav ? 0 : -pointer.nx * hrange;
      // a touch of rotateX follows the vertical pan on mobile, keeping the "turn the head" feel
      const rxT = held ? c.rx : mobileNav ? (range > 0 ? (panY / range) * 5 : 0) : pointer.ny * 6;
      const ryT = held ? c.ry : mobileNav ? 0 : pointer.nx * 6;
      c.ty = damp(c.ty, tyT, 0.006, dt);   // mouse Y pans up/down -> reveal top/bottom rows
      c.tx = damp(c.tx, txT, 0.006, dt);   // mouse X pans left/right -> look toward that side
      c.rx = damp(c.rx, rxT, 0.006, dt);   // tilt up/down
      c.ry = damp(c.ry, ryT, 0.006, dt);   // tilt left/right (turn-the-head feel)
      if (stageRef.current) {
        stageRef.current.style.transform =
          `translate3d(${c.tx}px, ${c.ty}px, 0) rotateX(${c.rx}deg) rotateY(${c.ry}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hover = {
    onMouseEnter: () => setCursor('hover'),
    onMouseLeave: () => setCursor('default'),
  };

  return (
    <>
      {/* FIELD with perspective; the stage inside is the moving "camera".
          The extra motion wrapper plays a one-off cinematic entrance on Enter: the whole
          field starts deep in the scene, tilted away, and dollies forward into place,
          selling the 3D space. It's a separate element because the camera loop overwrites
          stageRef's transform imperatively every frame. */}
      {/* The field disperses while a species is in focus: it scales up ABOUT THE CLICKED
          CARD, so every other animal slides outward away from the one you chose and off
          the edges, fading as it goes. Scaling the perspective container (rather than the
          inner dolly element, which owns the long entry animation and must not be
          disturbed) scales the composited result without flattening the cards' 3D context.
          transform-origin is in element coords, and this box is fixed inset-0, so the
          viewport coords the store already holds can be used directly.
          Input is already locked via inputLocked() in InfiniteGallery, so a faded field
          can't be clicked through. */}
      <motion.div
        data-field
        className="fixed inset-0 z-0 overflow-hidden"
        style={{
          perspective: '1200px',
          transformOrigin: activeOrigin
            ? `${activeOrigin.cx}px ${activeOrigin.cy}px`
            : 'center center',
        }}
        animate={{
          opacity: activeSpecies !== null ? 0 : 1,
          scale: activeSpecies !== null ? 1.45 : 1,
        }}
        transition={{
          duration: activeSpecies !== null ? 0.9 : 0.9,
          ease: activeSpecies !== null ? ease.expoOut : ease.quartInOut,
        }}
      >
        <motion.div
          className="h-full w-full"
          style={{ transformStyle: 'preserve-3d' }}
          initial={{ opacity: 0, z: -820, rotateX: 13, y: 90 }}
          animate={entered
            ? { opacity: 1, z: 0, rotateX: 0, y: 0 }
            : { opacity: 0, z: -820, rotateX: 13, y: 90 }}
          transition={{
            delay: 0.5,
            duration: 2.8,
            ease: ease.expoOut,
            opacity: { delay: 0.45, duration: 0.7, ease: 'easeOut' },
          }}
        >
          <div ref={stageRef} className="h-full w-full will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
            <InfiniteGallery list={list} />
          </div>
        </motion.div>
      </motion.div>

      {/* A single breath of light as the veil parts, blooms over the field, then gone. */}
      {entered && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[45]"
          style={{
            background:
              'radial-gradient(55% 55% at 50% 50%, rgba(250,246,230,0.95) 0%, rgba(250,246,230,0.4) 45%, transparent 72%)',
          }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: [0, 0.7, 0], scale: [0.85, 1.05, 1.2] }}
          transition={{ delay: 0.8, duration: 1.9, times: [0, 0.45, 1], ease: 'easeInOut' }}
        />
      )}

      {/* TOP CHROME, settles in last, after the field has arrived */}
      <div className="pointer-events-none fixed left-0 right-0 top-0 z-[60] flex items-center justify-between px-[3vw] py-6">
        <motion.div
          className="flex flex-col items-start"
          initial={{ opacity: 0, y: 14 }}
          animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ delay: 1.7, duration: 0.9, ease: ease.expoOut }}
        >
          <span className="font-sans text-sm text-ink/70">
            <span className="md:hidden">Vuốt để khám phá</span>
            <span className="hidden md:inline">Kéo hoặc cuộn để khám phá</span>
          </span>
        </motion.div>
        <motion.button
          onClick={() => setAboutOpen(true)}
          {...hover}
          initial={{ opacity: 0, y: 14 }}
          animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ delay: 1.85, duration: 0.9, ease: ease.expoOut }}
          className="pointer-events-auto -m-3 p-3 font-sans text-sm text-ink/80 [touch-action:manipulation] hover:text-ink"
        >
          About
        </motion.button>
      </div>

      {/* BOTTOM CHROME */}
      <motion.div
        className="safe-bottom fixed left-[3vw] z-[60] max-w-[60vw] md:max-w-[18rem]"
        initial={{ opacity: 0, y: 14 }}
        animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ delay: 2.0, duration: 0.9, ease: ease.expoOut }}
      >
        <p className="font-sans text-xs leading-snug text-ink/60">
          Chạm vào để tìm hiểu thêm.
        </p>
      </motion.div>

      <motion.button
        onClick={toggleAudio}
        {...hover}
        aria-label="Toggle sound"
        initial={{ opacity: 0, y: 14 }}
        animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ delay: 2.1, duration: 0.9, ease: ease.expoOut }}
        className="safe-bottom fixed right-[3vw] z-[60] flex h-10 w-10 items-center justify-center rounded-full border border-ink/40"
      >
        <span className={`block h-2 w-2 rounded-full ${audioOn ? 'bg-[#84935a]' : 'bg-ink/40'}`} />
      </motion.button>

      {/* ABOUT, memorial note about the project */}
      <AnimatePresence>
        {aboutOpen && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              animate={{ opacity: 1, backdropFilter: 'blur(10px)' }}
              exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              transition={{ duration: 0.5, ease: ease.quartInOut }}
              className="absolute inset-0 bg-cream/75"
              onClick={() => setAboutOpen(false)}
              onMouseEnter={() => setCursor('drag', 'close')}
              onMouseLeave={() => setCursor('default')}
            />
            <motion.article
              initial={{ opacity: 0, scale: 0.94, y: 22 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ duration: 0.6, ease: ease.expoOut }}
              className="relative flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-sm bg-[#f7f2e2] shadow-2xl"
              style={{ maxHeight: '86dvh' }}
            >
              {/* Always-visible close (X) so phones can exit without scrolling to the end.
                  It sits on the (non-scrolling) article, so it stays pinned while the
                  inner content scrolls beneath it. */}
              <button
                onClick={() => setAboutOpen(false)}
                aria-label="Đóng"
                {...hover}
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#f7f2e2]/90 text-ink shadow-md transition-colors hover:bg-ink hover:text-cream md:right-4 md:top-4"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6 [touch-action:pan-y] sm:p-8 md:p-12">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-ink/50">
                Về trang này
              </span>
              <h2 className="mt-4 font-serif text-3xl leading-tight text-ink md:text-4xl">
                Ký ức về những loài vật đối mặt với sự tuyệt chủng tại Việt Nam
              </h2>
              <div className="mt-6 flex flex-col gap-4 font-sans text-sm leading-relaxed text-ink/75">
                <p>
                  Mỗi khung hình nơi đây là một loài động vật từng hiện diện trên dải đất Việt Nam:
                  có loài đã vĩnh viễn biến mất, có loài đang chênh vênh bên bờ tuyệt chủng.
                </p>
                <p>
                  Nạn săn bắt, phá rừng và sự thu hẹp của môi trường sống đang đẩy nhiều loài đến
                  gần vực thẳm hơn bao giờ hết. Rất nhiều cái tên đã lặng lẽ ra đi mà ít ai kịp
                  nhớ mặt, nhớ tên.
                </p>
                <p>
                  Trang web này được tạo nên như một lời tưởng niệm, lưu giữ hình ảnh, câu chuyện
                  và nguyên nhân phía sau sự biến mất của từng loài, để những gì đã mất không rơi
                  vào quên lãng, và để những loài còn lại có thêm một cơ hội được ở lại.
                </p>
                <p className="text-ink/60">
                  Càng nhiều người biết đến, cơ hội để chúng ta thay đổi càng lớn. Hãy dành một
                  phút lặng để nhớ về chúng, và cùng nhau gìn giữ những loài vẫn còn kịp cứu.
                </p>
              </div>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient background track, drop a file at public/audio/ambient.mp3 (silent if absent) */}
      <audio ref={ambientRef} src="/audio/ambient.mp3" loop preload="none" />
    </>
  );
}
