# The Lost: A Digital Memorial

An original scroll-driven memorial to 26 animal species that have been lost from Vietnam
or are on the edge of it. Built in the genre of award sites such as `100lostspecies.com`
(Immersive Garden × 60FPS), but not a copy of one: no assets, illustrations, copy or code
are taken from it, only the same publicly known interaction techniques, rebuilt here.

## Stack

Next.js 15 (App Router) · TypeScript · Tailwind · Framer Motion · Zustand.

No WebGL, no 3D library, no scroll library. The card field's depth is plain CSS 3D
transforms driven by a `requestAnimationFrame` loop; every animation is Framer Motion or
raw transforms. Runtime dependencies are `next`, `react`, `react-dom`, `framer-motion`
and `zustand`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # static export -> out/
npm run images     # rebuild WebP renditions from assets/species-src/
```

Node 20+.

## How it is put together

| System | File(s) |
|---|---|
| Preloader, species register, Enter transition | `components/Preloader.tsx` |
| Infinite 3-row card field on a screen-fixed wave | `components/InfiniteGallery.tsx` |
| Camera look-around, touch pan, field fade | `components/SpeciesField.tsx` |
| Gallery card (polaroid) | `components/SpeciesCard.tsx` |
| Species story: sliding pages, plate, scroll beats | `components/SpeciesDetail.tsx` |
| Story content blocks and beat assembly | `components/SpeciesInfo.tsx` |
| Custom cursor with inertia and hover labels | `components/CustomCursor.tsx`, `lib/pointer.ts` |
| Grain, atmosphere, countdown, end sequence | `components/GrainOverlay.tsx`, `Atmosphere.tsx`, `CountdownTimer.tsx`, `EndSequence.tsx` |
| Species data, status vocabulary, label helpers | `lib/species.ts` |
| Shared UI state | `lib/store.ts` |
| Easing vocabulary | `animations/easings.ts` |
| Build-time image pipeline | `scripts/optimize-images.mjs` |

## Content and imagery

`lib/species.ts` holds the dataset: common and binomial names, IUCN status, a
Vietnam-specific status line, quick facts, habitat, behaviour, threats and a timeline.
Text is Vietnamese. Entries were written against IUCN Red List and conservation-body
sources; fields are optional throughout, so a sparsely filled species still renders.

Illustrations in `assets/species-src/` are AI-generated at 1024×1024 and are the
originals for the pipeline. `npm run images` writes two WebP renditions per species into
`public/species/`:

- `thumb/` 640px, used by the gallery cards and the preloader register
- `full/` 1024px, used by the story plate

The story plate is capped at its native 1024px and never scaled beyond it, because these
sources have no more resolution to give.

Slugs are ASCII on purpose. Source files are named in Vietnamese, and those names break on
deploy when the host normalises the diacritics differently (NFD vs NFC).

## Deploy

`next.config.mjs` sets `output: 'export'`, so `npm run build` emits a plain static site to
`out/`. `netlify.toml` publishes that directory; no Next.js runtime is involved.

## Tuning

- **Countdown:** defaults to 100s. Set `NEXT_PUBLIC_COUNTDOWN_SECONDS` in `.env.local`
  while developing, in `components/CountdownTimer.tsx`.
- **Story transition:** page travel and duration are at the top of the shell component in
  `components/SpeciesDetail.tsx`; the curve is `ease.page` in `animations/easings.ts`.
- **Card field:** wave amplitude, row speeds and card sizing are the constants at the top
  of `components/InfiniteGallery.tsx`.

## Known gaps

- `Voọc Cát Bà` and `Voọc đầu vàng` are the same animal (`Trachypithecus poliocephalus`)
  and are currently two entries.
- `assets/species-src/` contains a 27th illustration, `Rái cá lông mũi`, with no matching
  entry in `lib/species.ts`; its renditions are built but never referenced.
- Per-species audio is wired but no files ship in `public/audio/`.
- No licence file. The repository is public, so the illustrations and the Vietnamese text
  are currently all-rights-reserved by default.
