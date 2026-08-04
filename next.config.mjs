/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // imperative rAF/ref loops prefer a single mount in dev
  devIndicators: false, // hide the bottom-left "N" dev badge (it covers the mobile hint text)
};
export default nextConfig;
