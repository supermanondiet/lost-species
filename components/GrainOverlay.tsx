'use client';
// Static grain + a soft radial vignette, both pure CSS and cheap to composite.
export function GrainOverlay() {
  return (
    <>
      <div className="grain pointer-events-none fixed inset-0 z-[110] opacity-[0.035]" aria-hidden />
      <div
        className="pointer-events-none fixed inset-0 z-[105]"
        aria-hidden
        style={{ background: 'radial-gradient(115% 115% at 50% 45%, transparent 50%, rgba(0,0,0,0.10) 74%, rgba(0,0,0,0.26) 100%)' }}
      />
    </>
  );
}
