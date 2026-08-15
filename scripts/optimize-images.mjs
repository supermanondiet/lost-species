// Build-time image pass. Reads the full-quality source photos from `assets/species-src/`
// and writes two web-ready WebP renditions into `public/species/`:
//
//   thumb/<slug>.webp  640px; the polaroid frame in the gallery + the preloader contact sheet
//   full/<slug>.webp  1024px; the detail view
//
// Source files are named in Vietnamese ("Voọc mũi hếch.jpg"). Those names survive locally
// but are a deployment hazard: macOS writes the diacritics as NFD, Linux/Vercel serves NFC,
// and the URL 404s silently. So every output is an ASCII slug, and the mapping is printed
// at the end for wiring into lib/species.ts.
//
//   npm run images
//
import sharp from 'sharp';
import { readdir, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'assets/species-src';
const OUT = 'public/species';

// The sources are 1024x1024, and the detail view now shows `full` at 1:1; so this is the
// last stop before the user's eye and every compression artefact survives. q82 visibly
// mushed the fine engraved hatching in these illustrations, which is the exact content
// WebP handles worst. q92 costs roughly 6.6 MB -> 9 MB across 27 files, which is a fair
// trade for an experience whose whole point is the imagery.
const RENDITIONS = [
  { dir: 'thumb', width: 640, quality: 72 },
  { dir: 'full', width: 1024, quality: 92 },
];

// Vietnamese -> ASCII slug. NFD splits the base letter from its combining marks so the
// marks can be stripped; đ/Đ has no decomposition and needs its own rule.
export function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const mb = (bytes) => (bytes / 1024 / 1024).toFixed(2);

async function main() {
  await Promise.all(RENDITIONS.map((r) => mkdir(path.join(OUT, r.dir), { recursive: true })));

  const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png)$/i.test(f));
  if (!files.length) {
    console.error(`No source images in ${SRC}/`);
    process.exit(1);
  }

  const map = {};
  let before = 0;
  let after = 0;

  for (const file of files) {
    const slug = slugify(path.parse(file).name);
    map[file] = slug;
    before += (await stat(path.join(SRC, file))).size;

    for (const r of RENDITIONS) {
      const out = path.join(OUT, r.dir, `${slug}.webp`);
      const { size } = await sharp(path.join(SRC, file))
        .resize(r.width, r.width, { fit: 'cover', withoutEnlargement: true })
        .webp({ quality: r.quality, effort: 6 })
        .toFile(out);
      after += size;
    }
    console.log(`  ${file} -> ${slug}.webp`);
  }

  console.log(`\n${files.length} photos: ${mb(before)} MB -> ${mb(after)} MB across ${RENDITIONS.length} renditions`);
  console.log('\nslug map:\n' + JSON.stringify(map, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
