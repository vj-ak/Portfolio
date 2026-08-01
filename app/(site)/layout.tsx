import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSettings } from '@/lib/settings';
import { personSchema, websiteSchema } from '@/lib/structured-data';
import { SiteSettingsProvider } from '@/components/site/SiteSettingsProvider';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { TopBar } from '@/components/layout/TopBar';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import { IndexRail } from '@/components/layout/IndexRail';
import { Colophon } from '@/components/layout/Colophon';
import { JsonLd } from '@/components/ui/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSettings();
  return {
    title: { default: site.title, template: `%s — ${site.name}` },
    description: site.description,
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
    },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const ann = settings.announcement;
  const now = Date.now();
  const parseTime = (s: string) => {
    const t = Date.parse(s);
    return Number.isFinite(t) ? t : null;
  };
  const startT = parseTime(ann.startsAt);
  const endT = parseTime(ann.endsAt);
  const withinWindow = (startT === null || startT <= now) && (endT === null || endT >= now);
  const bannerActive = ann.enabled && ann.message.trim() !== '' && withinWindow;

  return (
    <SiteSettingsProvider value={settings}>
      <MotionProvider>
        {bannerActive && (
          <>
            {/* Reserve the banner height on first paint to avoid a layout shift. */}
            <style>{`:root{--banner-height:2.5rem}`}</style>
            <AnnouncementBanner announcement={ann} />
          </>
        )}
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
        <JsonLd data={personSchema(settings)} />
        <JsonLd data={websiteSchema(settings)} />
      </MotionProvider>
    </SiteSettingsProvider>
  );
}
