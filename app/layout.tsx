import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import localFont from 'next/font/local';
import { SCROLL_MOTION, site } from '@/lib/site';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { NavigationProgress } from '@/components/loading/NavigationProgress';
import './globals.css';

// Self-hosted, trimmed copies (OFL; licences beside them in app/fonts): Fraunces for headings, Geist
// for text, Geist Mono for labels, numbers and code. The italic serves only the About pull quote,
// below the fold, so it isn't preloaded.
const fraunces = localFont({
  src: './fonts/Fraunces-opsz-400.woff2',
  variable: '--font-fraunces',
  weight: '400',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const frauncesItalic = localFont({
  src: './fonts/Fraunces-Italic-opsz-400.woff2',
  variable: '--font-fraunces-italic',
  weight: '400',
  style: 'italic',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
});

const geistSans = localFont({
  src: './fonts/Geist-wght-400-600.woff2',
  variable: '--font-geist-sans',
  weight: '400 600',
  display: 'swap',
});

const geistMono = localFont({
  src: './fonts/GeistMono-wght-400-600.woff2',
  variable: '--font-geist-mono',
  weight: '400 600',
  display: 'swap',
  adjustFontFallback: false,
  fallback: [
    'ui-monospace',
    'SFMono-Regular',
    'Roboto Mono',
    'Menlo',
    'Monaco',
    'Liberation Mono',
    'DejaVu Sans Mono',
    'Courier New',
    'monospace',
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': '/feed.xml' },
  },
  openGraph: {
    type: 'website',
    locale: site.locale,
    url: site.url,
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [{ url: site.ogImage, width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
    images: [site.ogImage],
    creator: '@x_vj_ak',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

// Arm the decorative title leaf before paint, not after hydration. Its CSS has its own exit, done by
// 1.9s (globals.css); the expiry only tidies up after it, so it must stay later.
const homeIntroScript = `(() => {
  if (location.pathname !== '/' || location.hash ||
      !matchMedia('screen and (prefers-reduced-motion: no-preference)').matches ||
      matchMedia('(forced-colors: active)').matches) return;
  try {
    if (sessionStorage.getItem('portfolio:intro-seen')) return;
    sessionStorage.setItem('portfolio:intro-seen', '1');
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
    return;
  }
  const root = document.documentElement;
  const events = ['keydown', 'pointerdown', 'wheel', 'focusin', 'hashchange', 'pagehide'];
  const dismiss = () => {
    root.setAttribute('data-home-intro', 'done');
    for (const event of events) removeEventListener(event, dismiss, true);
    clearTimeout(expiry);
  };
  const expiry = setTimeout(dismiss, 3500);
  for (const event of events) addEventListener(event, dismiss, { capture: true, passive: true });
  root.setAttribute('data-home-intro', 'active');
})();`;

// The home page opens on night ground (light theme) with its next section ready to pin, from the first
// paint; ScrollStage takes over from here.
const scrollStageScript = `if (location.pathname === '/' && matchMedia('${SCROLL_MOTION}').matches) {
  document.documentElement.setAttribute('data-scroll-motion', '');
  document.documentElement.setAttribute('data-ground', 'night');
}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${frauncesItalic.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        {/* Marks the page before first paint; CSS entrance motion keys off `.js`, so without scripts text simply renders.
            Failsafe: if the app hasn't hydrated within 3s (a blocked or stalled bundle), drop `.js` so nothing stays hidden. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.hasAttribute('data-hydrated'))d.classList.remove('js')},3000)",
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: homeIntroScript }} />
        <script dangerouslySetInnerHTML={{ __html: scrollStageScript }} />
      </head>
      <body className="font-sans text-body antialiased">
        <ThemeProvider>
          {/* Reads the search params, so it renders outside any static shell. */}
          <Suspense fallback={null}>
            <NavigationProgress />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
