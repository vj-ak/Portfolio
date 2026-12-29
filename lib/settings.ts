import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { settings as settingsTable } from '@/lib/db/schema';
import { site as siteDefaults } from '@/lib/site';
import { profile } from '@/lib/data/profile';
import type { SiteSettings } from './settings-types';

const SETTINGS_KEY = 'site';

export const defaultSettings: SiteSettings = {
  name: siteDefaults.name,
  shortName: siteDefaults.shortName,
  monogram: siteDefaults.monogram,
  role: siteDefaults.role,
  title: siteDefaults.title,
  description: siteDefaults.description,
  url: siteDefaults.url,
  locale: siteDefaults.locale,
  email: siteDefaults.email,
  location: siteDefaults.location,
  resume: siteDefaults.resume,
  ogImage: siteDefaults.ogImage,
  socials: { ...siteDefaults.socials },
  hero: {
    headline: [...profile.headline],
    intro: profile.intro,
    availability: profile.availability,
  },
  about: {
    lead: profile.about.lead,
    body: [...profile.about.body],
    quote: profile.about.quote,
  },
  footer: { tagline: 'Grounded AI and the systems that make it useful.' },
  metrics: profile.metrics.map((m) => ({ value: m.value, label: m.label })),
  heroMeta: profile.meta.map((m) => ({ label: m.label, value: m.value })),
  aboutFacts: profile.about.facts.map((f) => ({ label: f.label, value: f.value })),
  announcement: {
    enabled: false,
    message: '',
    linkLabel: '',
    linkHref: '',
    dismissible: true,
    variant: 'accent',
    startsAt: '',
    endsAt: '',
  },
};

function mergeSettings(base: SiteSettings, patch: Partial<SiteSettings>): SiteSettings {
  return {
    ...base,
    ...patch,
    socials: { ...base.socials, ...(patch.socials ?? {}) },
    hero: { ...base.hero, ...(patch.hero ?? {}) },
    about: { ...base.about, ...(patch.about ?? {}) },
    footer: { ...base.footer, ...(patch.footer ?? {}) },
    announcement: { ...base.announcement, ...(patch.announcement ?? {}) },
  };
}

// Cached per request so repeated reads across a render hit SQLite once.
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const row = db.select().from(settingsTable).where(eq(settingsTable.key, SETTINGS_KEY)).get();
  if (!row) return defaultSettings;
  return mergeSettings(defaultSettings, row.value as Partial<SiteSettings>);
});

export async function saveSettings(patch: Partial<SiteSettings>): Promise<void> {
  const current = db
    .select()
    .from(settingsTable)
    .where(eq(settingsTable.key, SETTINGS_KEY))
    .get();
  const base = current
    ? mergeSettings(defaultSettings, current.value as Partial<SiteSettings>)
    : defaultSettings;
  const next = mergeSettings(base, patch);
  const now = new Date();
  if (current) {
    db.update(settingsTable)
      .set({ value: next, updatedAt: now })
      .where(eq(settingsTable.key, SETTINGS_KEY))
      .run();
  } else {
    db.insert(settingsTable).values({ key: SETTINGS_KEY, value: next, updatedAt: now }).run();
  }
}
