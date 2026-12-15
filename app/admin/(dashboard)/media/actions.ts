'use server';

import fs from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { processAndStoreImage, replaceStoredImage } from '@/lib/media/process';
import { MEDIA_DIR } from '@/lib/media/storage';
import { recordActivity } from '@/lib/repositories/activity';
import {
  deleteMediaRow,
  findMediaUsage,
  getMediaById,
  insertMedia,
  setMediaAlt,
  setMediaDetails,
  updateMediaFile,
  type MediaUsage,
} from '@/lib/repositories/media';
import type { MediaRow } from '@/lib/db/schema';

export type MediaActionState = { error?: string; success?: string } | null;

const MAX_BYTES = 15 * 1024 * 1024;
const ALT_MAX = 300;
const CAPTION_MAX = 300;
const CREDIT_MAX = 200;
const GONE = 'This file is no longer in the library. The list is now up to date.';

function sizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** “Designing RBAC” (article), Site settings (ogImage) and 2 more. */
function usageList(usage: MediaUsage[]): string {
  const names = usage.map((u) => (u.kind === 'settings' ? u.label : `“${u.label}” (${u.kind})`));
  if (names.length > 5) return `${names.slice(0, 5).join(', ')} and ${names.length - 5} more`;
  if (names.length > 1) return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return names[0] ?? '';
}

/**
 * Safe-deletion rule (SRS 9): live content (published or scheduled articles, published series,
 * projects, site settings) blocks the change; content that isn't live needs explicit confirmation.
 */
function usageGuard(row: MediaRow, usage: MediaUsage[], verb: 'delete' | 'replace', confirmed: boolean): string | null {
  const live = usage.filter((u) => u.live);
  if (live.length) {
    const why = verb === 'replace' ? ' A replacement gets a new address, so the image would disappear from there.' : '';
    return `“${row.originalName}” wasn’t ${verb}d because live content uses it: ${usageList(live)}.${why} Choose another image there first.`;
  }
  if (usage.length && !confirmed) {
    return `“${row.originalName}” wasn’t ${verb}d because unpublished content uses it: ${usageList(usage)}. Confirm to ${verb} it anyway.`;
  }
  return null;
}

async function removeStoredFiles(row: MediaRow): Promise<void> {
  await fs.rm(path.join(MEDIA_DIR, row.filename), { force: true });
  if (row.hasAvif) await fs.rm(path.join(MEDIA_DIR, row.filename.replace(/\.webp$/, '.avif')), { force: true });
}

export async function uploadMediaAction(formData: FormData): Promise<MediaActionState> {
  const user = await requireStudioUser('media.manage');
  const files = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: 'Choose at least one image to upload.' };

  const uploaded: string[] = [];
  const failed: string[] = [];
  for (const file of files) {
    if (file.size > MAX_BYTES) {
      failed.push(`${file.name} is larger than 15 MB`);
      continue;
    }
    try {
      const row = await insertMedia({ ...(await processAndStoreImage(file)) });
      uploaded.push(row.originalName);
      recordActivity({
        actor: user.name,
        action: 'uploaded',
        entityType: 'media',
        entityId: row.id,
        entityLabel: row.originalName,
        detail: `${row.width ?? '?'}×${row.height ?? '?'}, ${sizeLabel(row.sizeBytes)}`,
      });
    } catch (e) {
      failed.push(`${file.name}: ${e instanceof Error ? e.message : 'the upload failed'}`);
    }
  }

  if (uploaded.length) revalidatePath('/admin/media');
  return {
    success: uploaded.length
      ? `Uploaded ${uploaded.length === 1 ? `“${uploaded[0]}”` : `${uploaded.length} images`}.`
      : undefined,
    error: failed.length ? `Not uploaded: ${failed.join('; ')}.` : undefined,
  };
}

/** Deletes a file and its record. `confirmDraftUse` acknowledges that unpublished content still uses it. */
export async function deleteMediaAction(id: number, confirmDraftUse = false): Promise<MediaActionState> {
  const user = await requireStudioUser('media.manage');
  const row = await getMediaById(id);
  if (!row) {
    revalidatePath('/admin/media');
    return { error: GONE };
  }
  const usage = await findMediaUsage(row.filename);
  const blocked = usageGuard(row, usage, 'delete', confirmDraftUse === true);
  if (blocked) return { error: blocked };

  await removeStoredFiles(row);
  await deleteMediaRow(id);
  recordActivity({
    actor: user.name,
    action: 'deleted',
    entityType: 'media',
    entityId: id,
    entityLabel: row.originalName,
    detail: usage.length ? `Still referenced by ${usageList(usage)}` : '',
  });
  revalidatePath('/admin/media');
  return { success: `Deleted “${row.originalName}”.` };
}

/** Swaps the stored image. The file gets a new address (media is cached as immutable). */
export async function replaceMediaAction(id: number, formData: FormData): Promise<MediaActionState> {
  const user = await requireStudioUser('media.manage');
  const row = await getMediaById(id);
  if (!row) {
    revalidatePath('/admin/media');
    return { error: GONE };
  }
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose an image to replace it with.' };
  if (file.size > MAX_BYTES) return { error: `${file.name} is larger than 15 MB.` };

  const usage = await findMediaUsage(row.filename);
  const blocked = usageGuard(row, usage, 'replace', formData.get('confirmDraftUse') === '1');
  if (blocked) return { error: blocked };

  let processed: Awaited<ReturnType<typeof replaceStoredImage>>;
  try {
    processed = await replaceStoredImage(row.filename, row.hasAvif, file);
  } catch (e) {
    return { error: `${file.name}: ${e instanceof Error ? e.message : 'the replacement failed'}` };
  }
  await updateMediaFile(id, {
    filename: processed.filename,
    originalName: processed.originalName,
    mime: processed.mime,
    width: processed.width,
    height: processed.height,
    sizeBytes: processed.sizeBytes,
    hasAvif: processed.hasAvif,
  });
  recordActivity({
    actor: user.name,
    action: 'replaced',
    entityType: 'media',
    entityId: id,
    entityLabel: processed.originalName,
    detail: `Was “${row.originalName}” (/media/${row.filename})${usage.length ? `; still referenced by ${usageList(usage)}` : ''}`,
  });
  revalidatePath('/admin/media');
  return { success: `Replaced “${row.originalName}” with “${processed.originalName}”.` };
}

export async function saveMediaDetailsAction(
  id: number,
  details: { alt: string; caption: string; credit: string },
): Promise<MediaActionState> {
  await requireStudioUser('media.manage');
  const row = await getMediaById(id);
  if (!row) {
    revalidatePath('/admin/media');
    return { error: GONE };
  }
  const clean = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);
  await setMediaDetails(id, {
    alt: clean(details?.alt, ALT_MAX),
    caption: clean(details?.caption, CAPTION_MAX),
    credit: clean(details?.credit, CREDIT_MAX),
  });
  revalidatePath('/admin/media');
  return { success: 'Details saved.' };
}

export async function setAltAction(id: number, alt: string): Promise<void> {
  await requireStudioUser('media.manage');
  await setMediaAlt(id, String(alt ?? '').trim().slice(0, ALT_MAX));
  revalidatePath('/admin/media');
}
