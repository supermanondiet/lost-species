GENERATED — DO NOT EDIT THESE FOLDERS BY HAND.

  thumb/<slug>.webp   640px  — gallery polaroid + preloader contact sheet
  full/<slug>.webp   1024px  — detail view

Both are produced by `npm run images` (scripts/optimize-images.mjs) from the
full-quality originals in assets/species-src/, which are NOT served to the browser.


TO ADD A SPECIES PHOTO
1. Drop the original (square crops best; 1024px+ is plenty) in assets/species-src/.
   Vietnamese filenames are fine there — the script slugifies them.
2. Run `npm run images`. It prints the filename -> slug mapping.
3. Point the species at the slug in lib/species.ts:

     { id: 'sao-la', ...,
       photo: 'sao-la',              // slug, NOT a path — see photoSrc()
       video: '/species/sao-la.mp4', // optional; plays in the DETAIL view
       audio: '/species/sao-la.mp3', // optional; plays in the detail view
     }

Why slugs and not the original names: the sources are named in Vietnamese, and macOS
writes those diacritics as NFD while Linux/Vercel serves NFC — the URLs 404 silently
after deploy. Every generated file is ASCII.

HOW photo + video INTERACT
- photo only        -> still in the grid and the detail view. (recommended)
- photo + video     -> still in the grid, video plays when the frame is opened.
- video only        -> video also plays in the grid frame (heavier; off-screen ones pause).
- neither           -> the procedural colour aura is used as a fallback — and so it is
                       if a photo file is missing or fails to decode.

Keep videos small and H.264-compressed (.mp4); they are not processed by the script.
