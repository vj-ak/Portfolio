'use server';

import fs from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { getSettings, saveSettings } from '@/lib/settings';
import { storeResume } from '@/lib/media/process';
import { MEDIA_DIR } from '@/lib/media/storage';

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
    .map((r) => ({ value: String(r.value ?? '').slice(0, 20), label: String(r.label ?? '').slice(0, 80) }))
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
