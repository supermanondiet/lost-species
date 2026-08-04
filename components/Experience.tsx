'use client';
import { useEffect } from 'react';
import { initPointer } from '@/lib/pointer';
import { useExperience } from '@/lib/store';
import { Atmosphere } from './Atmosphere';
import { CustomCursor } from './CustomCursor';
import { GrainOverlay } from './GrainOverlay';
import { Preloader } from './Preloader';
import { SpeciesField } from './SpeciesField';
import { SpeciesDetail } from './SpeciesDetail';

// Single-screen experience. The background is pure CSS (cream + radial vignette) for
// performance — no WebGL canvas. The field owns its own virtual (infinite) scroll.
export default function Experience() {
  const entered = useExperience((s) => s.entered);

  useEffect(() => {
    initPointer();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('experience-on', entered);
  }, [entered]);

  return (
    <>
      <CustomCursor />
      <GrainOverlay />
      <Atmosphere />
      <Preloader />
      <SpeciesDetail />

      {/* No blanket fade here — the field, chrome and cards each choreograph their own
          entrance (see SpeciesField / Preloader), which reads far richer than one crossfade. */}
      <main className="relative">
        <SpeciesField />
      </main>
    </>
  );
}
