import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Lost, A Digital Memorial',
  description:
    'Tưởng niệm 26 loài động vật đã mất hoặc đang bên bờ tuyệt chủng tại Việt Nam. ' +
    'A scroll-driven memorial to 26 animal species lost from Vietnam, or close to it.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,           // immersive: no accidental pinch-zoom on the canvas
  viewportFit: 'cover',          // lets env(safe-area-inset-*) work on notched phones
  themeColor: '#EAE7DC',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Fonts load at runtime in the browser (not at build time), so a blocked/slow
            Google Fonts connection can never break the build, it just falls back to
            system fonts. Font-family CSS variables are defined in globals.css. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..900&family=Inter:wght@300..700&family=JetBrains+Mono:wght@400..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning className="bg-cream text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
