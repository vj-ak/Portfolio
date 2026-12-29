'use server';

import fs from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { getBlogSettings, normalizeBlogSettings, saveBlogSettings } from '@/lib/blog-settings';
import { getSettings, saveSettings } from '@/lib/settings';
import { storeResume } from '@/lib/media/process';
import { MEDIA_DIR } from '@/lib/media/storage';
import { recordActivity } from '@/lib/repositories/activity';
import { getCategory } from '@/lib/repositories/categories';
import { CONTENT_TYPE_LABELS } from '@/lib/studio/content-types';
import { contentTypes, type ContentType } from '@/lib/studio/enums';
import type { BlogSettings } from '@/lib/settings-types';
import type { BlogSettingsActionState, BlogSettingsField } from '@/components/admin/BlogSettingsForm';

export type SettingsActionState = { error?: string; ok?: boolean } | null;
export type ResumeActionState = { error?: string; ok?: boolean; url?: string } | null;

function str(v: FormDataEntryValue | null, max = 500): string {
  return String(v ?? '').trim().slice(0, max);
}

function lines(v: FormDataEntryValue | null): string[] {
  return String(v ?? '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function paragraphs(v: FormDataEntryValue | null): string[] {
  return String(v ?? '')
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const ANNOUNCEMENT_VARIANTS = ['accent', 'info', 'success', 'warning'] as const;
type AnnouncementVariant = (typeof ANNOUNCEMENT_VARIANTS)[number];

function annVariant(v: FormDataEntryValue | null): AnnouncementVariant {
  const s = String(v ?? '');
  return (ANNOUNCEMENT_VARIANTS as readonly string[]).includes(s) ? (s as AnnouncementVariant) : 'accent';
}

export async function saveSettingsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };

  await saveSettings({
    name: str(formData.get('name'), 100),
    role: str(formData.get('role'), 100),
    title: str(formData.get('title'), 200),
    description: str(formData.get('description'), 400),
    email: str(formData.get('email'), 200),
    location: str(formData.get('location'), 120),
    ogImage: str(formData.get('ogImage'), 500),
    socials: {
      github: str(formData.get('github'), 300),
      linkedin: str(formData.get('linkedin'), 300),
      x: str(formData.get('x'), 300),
    },
    hero: {
      headline: lines(formData.get('heroHeadline')),
      intro: str(formData.get('heroIntro'), 600),
      availability: str(formData.get('heroAvailability'), 120),
    },
    about: {
      lead: str(formData.get('aboutLead'), 400),
      body: paragraphs(formData.get('aboutBody')),
      quote: str(formData.get('aboutQuote'), 300),
    },
    footer: { tagline: str(formData.get('footerTagline'), 160) },
    announcement: {
      enabled: formData.get('annEnabled') === 'on',
      message: str(formData.get('annMessage'), 200),
      linkLabel: str(formData.get('annLinkLabel'), 60),
      linkHref: str(formData.get('annLinkHref'), 300),
      dismissible: formData.get('annDismissible') === 'on',
      variant: annVariant(formData.get('annVariant')),
      startsAt: str(formData.get('annStartsAt'), 40),
      endsAt: str(formData.get('annEndsAt'), 40),
    },
  });

  // Public pages read settings live, but revalidate cached segments defensively.
  revalidatePath('/', 'layout');
  return { ok: true };
}

const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export async function uploadResumeAction(
  _prev: ResumeActionState,
  formData: FormData,
): Promise<ResumeActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };

  const file = formData.get('resume');
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose a PDF file.' };
  if (file.type !== 'application/pdf') return { error: 'Résumé must be a PDF.' };
  if (file.size > MAX_RESUME_BYTES) return { error: 'PDF exceeds 10 MB.' };

  try {
    const current = await getSettings();
    const { url } = await storeResume(file);
    if (current.resume.startsWith('/media/')) {
      await fs.rm(path.join(MEDIA_DIR, current.resume.replace('/media/', '')), { force: true });
    }
    await saveSettings({ resume: url });
    revalidatePath('/', 'layout');
    return { ok: true, url };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Upload failed.' };
  }
}

function parsePairs(formData: FormData, key: string): Record<string, string>[] {
  try {
    const v = JSON.parse(String(formData.get(key) ?? '[]'));
    return Array.isArray(v) ? (v as Record<string, string>[]) : [];
  } catch {
    return [];
  }
}

export async function saveProfileStatsAction(
  _prev: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };

  const metrics = parsePairs(formData, 'metrics')
    .map((r) => {
      const note = String(r.note ?? '').trim().slice(0, 100);
      return {
        value: String(r.value ?? '').slice(0, 20),
        label: String(r.label ?? '').slice(0, 80),
        ...(note && { note }),
      };
    })
    .filter((m) => m.value || m.label);
  const heroMeta = parsePairs(formData, 'heroMeta')
    .map((r) => ({ label: String(r.label ?? '').slice(0, 40), value: String(r.value ?? '').slice(0, 80) }))
    .filter((m) => m.label || m.value);
  const aboutFacts = parsePairs(formData, 'aboutFacts')
    .map((r) => ({ label: String(r.label ?? '').slice(0, 40), value: String(r.value ?? '').slice(0, 80) }))
    .filter((m) => m.label || m.value);

  await saveSettings({ metrics, heroMeta, aboutFacts });
  revalidatePath('/', 'layout');
  return { ok: true };
}

// ---------------------------------------------------------------- blog settings (SRS 21)

// The editor's autosave pauses on offer (components/admin/BlogSettingsForm.tsx shows the same list).
const AUTOSAVE_CHOICES = [1000, 1500, 2000, 3000];

const BLOG_SETTING_LABELS: Record<keyof BlogSettings, string> = {
  readingSpeed: 'Reading speed',
  defaultContentType: 'Default content type',
  defaultCategoryId: 'Default category',
  requireCover: 'Cover required',
  requireExcerpt: 'Excerpt required',
  autosaveDelayMs: 'Autosave pause',
  revisionLimit: 'Revisions kept',
  pageSize: 'Articles per page',
};

function describeBlogSetting(key: keyof BlogSettings, value: BlogSettings[keyof BlogSettings]): string {
  if (typeof value === 'boolean') return value ? 'on' : 'off';
  if (value === null) return 'none';
  if (key === 'defaultContentType') return CONTENT_TYPE_LABELS[value as ContentType] ?? String(value);
  if (key === 'autosaveDelayMs') return `${Number(value) / 1000} s`;
  return String(value);
}

export async function saveBlogSettingsAction(
  _prev: BlogSettingsActionState,
  formData: FormData,
): Promise<BlogSettingsActionState> {
  const user = await requireStudioUser('settings.manage');
  const current = await getBlogSettings();
  const fieldErrors: Partial<Record<BlogSettingsField, string>> = {};

  const whole = (key: 'readingSpeed' | 'revisionLimit' | 'pageSize', min: number, max: number): number => {
    const raw = String(formData.get(key) ?? '').trim();
    const n = Number(raw);
    if (raw === '' || !Number.isInteger(n) || n < min || n > max) {
      fieldErrors[key] = `Use a whole number from ${min} to ${max}.`;
      return current[key];
    }
    return n;
  };
  const readingSpeed = whole('readingSpeed', 100, 500);
  const revisionLimit = whole('revisionLimit', 10, 200);
  const pageSize = whole('pageSize', 10, 100);

  const autosaveDelayMs = Number(formData.get('autosaveDelayMs'));
  if (!AUTOSAVE_CHOICES.includes(autosaveDelayMs) && autosaveDelayMs !== current.autosaveDelayMs) {
    fieldErrors.autosaveDelayMs = 'Choose one of the listed pauses.';
  }

  const defaultContentType = String(formData.get('defaultContentType') ?? '');
  if (!(contentTypes as readonly string[]).includes(defaultContentType)) {
    fieldErrors.defaultContentType = 'Choose a content type.';
  }

  const rawCategory = String(formData.get('defaultCategoryId') ?? '').trim();
  let defaultCategoryId: number | null = null;
  if (rawCategory) {
    const id = Number(rawCategory);
    if (Number.isInteger(id) && (await getCategory(id))) defaultCategoryId = id;
    else fieldErrors.defaultCategoryId = 'That category no longer exists. Choose another, or None.';
  }

  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: 'Some settings need attention. Nothing was saved.', fieldErrors };
  }

  const next = normalizeBlogSettings({
    readingSpeed,
    defaultContentType,
    defaultCategoryId,
    requireCover: formData.get('requireCover') === 'on',
    requireExcerpt: formData.get('requireExcerpt') === 'on',
    autosaveDelayMs,
    revisionLimit,
    pageSize,
  });
  const changed = (Object.keys(BLOG_SETTING_LABELS) as (keyof BlogSettings)[]).filter((key) => next[key] !== current[key]);
  if (!changed.length) return { ok: true, message: 'Nothing had changed.' };

  await saveBlogSettings(next);
  recordActivity({
    actor: user.name,
    action: 'updated',
    entityType: 'settings',
    entityLabel: 'Blog settings',
    detail: changed
      .map((key) => `${BLOG_SETTING_LABELS[key]} ${describeBlogSetting(key, current[key])} → ${describeBlogSetting(key, next[key])}`)
      .join('; '),
  });
  revalidatePath('/admin/settings/blog');
  revalidatePath('/admin/articles');
  return { ok: true, message: 'Blog settings saved.' };
}
