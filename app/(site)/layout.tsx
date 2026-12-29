import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getSettings } from '@/lib/settings';
import { personSchema, websiteSchema } from '@/lib/structured-data';
import { SiteSettingsProvider } from '@/components/site/SiteSettingsProvider';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { TopBar } from '@/components/layout/TopBar';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import { IndexRail } from '@/components/layout/IndexRail';
import { GridOverlay } from '@/components/layout/GridOverlay';
import { Colophon } from '@/components/layout/Colophon';
import { SitePending } from '@/components/loading/PendingPage';
import { JsonLd } from '@/components/ui/JsonLd';
import { buttonRed } from '@/components/ui/pill';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSettings();
  return {
    // `absolute`: the root layout's template would otherwise append the name a second time.
    title: { absolute: site.title, template: `%s — ${site.name}` },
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
        {/* No box of its own: it marks the public site for the shared interaction styles (globals.css). */}
        <div className="site contents">
        {bannerActive && (
          <>
            {/* Reserve the banner height on first paint to avoid a layout shift. */}
            <style>{`:root{--banner-height:2.5rem}`}</style>
            <AnnouncementBanner announcement={ann} />
          </>
        )}
        <a
          href="#main"
          className={`sr-only z-[100] rounded-full px-4 py-2 font-mono text-label uppercase tracking-wider focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:px-4 focus:py-2 ${buttonRed}`}
        >
          Skip to content
        </a>
        <TopBar />
        <IndexRail />
        <SitePending />
        <main id="main">{children}</main>
        <Colophon />
        <GridOverlay />
        <JsonLd data={personSchema(settings)} />
        <JsonLd data={websiteSchema(settings)} />
        </div>
      </MotionProvider>
    </SiteSettingsProvider>
  );
}
