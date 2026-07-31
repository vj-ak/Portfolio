import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Fraunces } from 'next/font/google';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { site } from '@/lib/site';
import { personSchema, websiteSchema } from '@/lib/structured-data';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { TopBar } from '@/components/layout/TopBar';
import { IndexRail } from '@/components/layout/IndexRail';
import { Colophon } from '@/components/layout/Colophon';
import { JsonLd } from '@/components/ui/JsonLd';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  style: ['normal', 'italic'],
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
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f5f1' },
    { media: '(prefers-color-scheme: dark)', color: '#15130f' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="font-sans text-body antialiased">
        <ThemeProvider>
          <MotionProvider>
            <a
              href="#main"
              className="sr-only z-[100] rounded bg-accent px-4 py-2 font-mono text-caption uppercase tracking-wider text-accent-contrast focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
            >
              Skip to content
            </a>
            <TopBar />
            <IndexRail />
            <main id="main">{children}</main>
            <Colophon />
          </MotionProvider>
        </ThemeProvider>
        <JsonLd data={personSchema()} />
        <JsonLd data={websiteSchema()} />
      </body>
    </html>
  );
}
