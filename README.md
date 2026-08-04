# The Lost — A Digital Memorial (scaffold)

An **original** scroll-driven immersive experience in the genre of award sites like
`100lostspecies.com` (Immersive Garden × 60FPS). This is *not* a copy of that site:
it uses no assets, illustrations, copy, or shaders from the original — only the same
public interaction techniques, rebuilt from scratch with placeholder content you replace.

## Stack
Next.js 15 (App Router) · TypeScript · React Three Fiber + Three.js · GSAP + ScrollTrigger ·
Framer Motion · Lenis · GLSL · Tailwind · Zustand.

## Run
```bash
npm install        # if peer-dep errors: npm install --legacy-peer-deps
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
```
Node 18.18+ (20+ recommended).

## What's implemented
| System | File(s) |
|---|---|
| Loading + Enter transition (real decode progress via drei) | `components/Preloader.tsx` |
| Custom cursor — inertia, hover scale, velocity stretch | `components/CustomCursor.tsx`, `lib/pointer.ts` |
| Magnetic elements | `hooks/useMagnetic.ts` |
| WebGL dust + fog + camera drift + mouse parallax | `scenes/`, `shaders/dust.ts` |
| Post FX — bloom, vignette, grain, chromatic aberration | `scenes/BackgroundScene.tsx` |
| Lenis smooth scroll bridged to GSAP/ScrollTrigger | `hooks/useLenis.ts` |
| Scroll-reveal stagger | `hooks/useRevealOnScroll.ts` |
| Word-stagger typography | `components/RevealText.tsx` |
| Floating gallery + filters | `components/SpeciesGallery.tsx`, `SpeciesCard.tsx` |
| Shared-element card open/close + DOF dim | `components/SpeciesDetail.tsx` |
| Persistent countdown + site-ending sequence | `components/CountdownTimer.tsx`, `EndSequence.tsx` |
| Easing/duration vocabulary | `animations/easings.ts` |

## Tune these first
- **Countdown length:** default 100s (faithful to the concept). Set
  `NEXT_PUBLIC_COUNTDOWN_SECONDS=600` in `.env.local` while developing.
- **Particle density / DPR:** `scenes/BackgroundScene.tsx`.
- **Swap art:** replace the CSS gradients in `SpeciesCard`/`SpeciesDetail` with your
  own images (`next/image`). The `layoutId`s already wire the shared-element zoom.
- **Species data + copy:** `lib/species.ts` (placeholder factual blurbs — write your own).

## Known gaps (next steps to reach the original's polish)
- Audio/sound design (gate autoplay behind the Enter click).
- Scroll-scrubbed camera moves per section (wire ScrollTrigger → camera in `BackgroundScene`).
- The opening *carousel* state before the grid (add a horizontal Lenis/embla lane).
- Real texture loading + compression (KTX2/Basis) for production imagery.
- Reduced-motion and touch refinements for the cursor/magnetic layers.
