import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { settings as settingsTable } from '@/lib/db/schema';
import { contentTypes } from '@/lib/studio/enums';
import { DEFAULT_WORDS_PER_MINUTE } from '@/lib/studio/metrics';
import type { BlogSettings } from '@/lib/settings-types';

const KEY = 'blog';

export const defaultBlogSettings: BlogSettings = {
  readingSpeed: DEFAULT_WORDS_PER_MINUTE,
  defaultContentType: 'technical-article',
  defaultCategoryId: null,
  requireCover: false,
  requireExcerpt: false,
  autosaveDelayMs: 1500,
  revisionLimit: 50,
  pageSize: 20,
};

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

/** Reads stored blog settings of any age, keeping every value inside its allowed range. */
export function normalizeBlogSettings(raw: unknown): BlogSettings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const d = defaultBlogSettings;
  return {
    readingSpeed: clampInt(r.readingSpeed, 100, 500, d.readingSpeed),
    defaultContentType: (contentTypes as readonly string[]).includes(String(r.defaultContentType))
      ? (r.defaultContentType as BlogSettings['defaultContentType'])
      : d.defaultContentType,
    defaultCategoryId:
      typeof r.defaultCategoryId === 'number' && Number.isInteger(r.defaultCategoryId) && r.defaultCategoryId > 0
        ? r.defaultCategoryId
        : null,
    requireCover: r.requireCover === true,
    requireExcerpt: r.requireExcerpt === true,
    autosaveDelayMs: clampInt(r.autosaveDelayMs, 800, 5000, d.autosaveDelayMs),
    revisionLimit: clampInt(r.revisionLimit, 10, 200, d.revisionLimit),
    pageSize: clampInt(r.pageSize, 10, 100, d.pageSize),
  };
}

function readBlogSettings(): BlogSettings {
  const row = db.select().from(settingsTable).where(eq(settingsTable.key, KEY)).get();
  return normalizeBlogSettings(row?.value);
}

// Cached per request; synchronous readers (repositories, startup) use readBlogSettingsNow.
export const getBlogSettings = cache(async (): Promise<BlogSettings> => readBlogSettings());

export function readBlogSettingsNow(): BlogSettings {
  return readBlogSettings();
}

export async function saveBlogSettings(next: BlogSettings): Promise<void> {
  const value = normalizeBlogSettings(next) as unknown as Record<string, unknown>;
  const now = new Date();
  const existing = db.select({ key: settingsTable.key }).from(settingsTable).where(eq(settingsTable.key, KEY)).get();
  if (existing) db.update(settingsTable).set({ value, updatedAt: now }).where(eq(settingsTable.key, KEY)).run();
  else db.insert(settingsTable).values({ key: KEY, value, updatedAt: now }).run();
}
