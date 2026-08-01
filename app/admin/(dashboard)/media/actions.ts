'use server';

import { revalidatePath } from 'next/cache';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getSession } from '@/lib/auth/session';
import { processAndStoreImage, replaceStoredImage } from '@/lib/media/process';
import { MEDIA_DIR } from '@/lib/media/storage';
import {
  deleteMediaRow,
  getMediaById,
  insertMedia,
  setMediaAlt,
  updateMediaFile,
} from '@/lib/repositories/media';

export type MediaActionState = { error?: string; success?: string } | null;

const MAX_BYTES = 15 * 1024 * 1024;

export async function uploadMediaAction(formData: FormData): Promise<MediaActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };

  const files = formData
    .getAll('files')
    .filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: 'No files selected.' };

  let count = 0;
  for (const file of files) {
    if (file.size > MAX_BYTES) return { error: `${file.name} exceeds 15 MB.` };
    try {
      const processed = await processAndStoreImage(file);
      await insertMedia({ ...processed });
      count += 1;
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Upload failed.' };
    }
  }

  revalidatePath('/admin/media');
  return { success: `Uploaded ${count} file${count > 1 ? 's' : ''}.` };
}

export async function deleteMediaAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const row = await getMediaById(id);
  if (row) {
    await fs.rm(path.join(MEDIA_DIR, row.filename), { force: true });
    if (row.hasAvif) {
      await fs.rm(path.join(MEDIA_DIR, row.filename.replace(/\.webp$/, '.avif')), {
        force: true,
      });
    }
    await deleteMediaRow(id);
  }
  revalidatePath('/admin/media');
}

export async function replaceMediaAction(id: number, formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const row = await getMediaById(id);
  const file = formData.get('file');
  if (!row || !(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) return;

  const processed = await replaceStoredImage(row.filename, row.hasAvif, file);
  await updateMediaFile(id, {
    filename: processed.filename,
    originalName: processed.originalName,
    mime: processed.mime,
    width: processed.width,
    height: processed.height,
    sizeBytes: processed.sizeBytes,
    hasAvif: processed.hasAvif,
  });
  revalidatePath('/admin/media');
}

export async function setAltAction(id: number, alt: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await setMediaAlt(id, alt.slice(0, 300));
  revalidatePath('/admin/media');
}
