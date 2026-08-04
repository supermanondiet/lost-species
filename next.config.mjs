/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // imperative rAF/ref loops prefer a single mount in dev
  devIndicators: false, // hide the bottom-left "N" dev badge (it covers the mobile hint text)

  // Static export -> `next build` writes a plain site to out/, which is what Netlify serves.
  // Every route here already prerenders (no server actions, API routes or middleware), so
  // there is nothing to run on a server: this is pure CDN delivery, and it avoids depending
  // on Netlify's Next.js runtime entirely. If a server-rendered feature is ever added, drop
  // this line and let Netlify auto-detect Next instead.
  output: 'export',

  // The gallery uses plain <img> against the WebP renditions built by `npm run images`,
  // so there is no Image Optimization API to provide. Set explicitly so adding next/image
  // later fails loudly at build rather than silently 404ing in production.
  images: { unoptimized: true },
};
export default nextConfig;
