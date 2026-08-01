import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { nanoid } from 'nanoid';
import { MEDIA_DIR } from './storage';

const MAX_WIDTH = 1600;
const ACCEPTED = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/tiff',
]);

export type ProcessedImage = {
  filename: string;
  originalName: string;
  mime: string;
  width: number;
  height: number;
  sizeBytes: number;
  hasAvif: boolean;
};

function slugifyName(name: string): string {
  const base = name.replace(/\.[^.]+$/, '');
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || 'image';
}

// Compresses to WebP (and AVIF when possible), capping width, and writes to the media volume.
export async function processAndStoreImage(file: File): Promise<ProcessedImage> {
  if (!ACCEPTED.has(file.type)) {
    throw new Error('Unsupported type. Use JPEG, PNG, WebP, AVIF, GIF, or TIFF.');
  }

  const input = Buffer.from(await file.arrayBuffer());
  await fs.mkdir(MEDIA_DIR, { recursive: true });

  const base = `${slugifyName(file.name)}-${nanoid(8)}`;
  const animated = file.type === 'image/gif';

  const meta = await sharp(input, { animated }).metadata();
  const needsResize = (meta.width ?? 0) > MAX_WIDTH;

  let webpPipe = sharp(input, { animated }).rotate();
  if (needsResize) webpPipe = webpPipe.resize({ width: MAX_WIDTH });
  const webp = await webpPipe.webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  await fs.writeFile(path.join(MEDIA_DIR, `${base}.webp`), webp.data);

  let hasAvif = false;
  if (!animated) {
    try {
      let avifPipe = sharp(input).rotate();
      if (needsResize) avifPipe = avifPipe.resize({ width: MAX_WIDTH });
      const avif = await avifPipe.avif({ quality: 55 }).toBuffer();
      await fs.writeFile(path.join(MEDIA_DIR, `${base}.avif`), avif);
      hasAvif = true;
    } catch {
      hasAvif = false;
    }
  }

  return {
    filename: `${base}.webp`,
    originalName: file.name,
    mime: 'image/webp',
    width: webp.info.width,
    height: webp.info.height,
    sizeBytes: webp.info.size,
    hasAvif,
  };
}

export async function replaceStoredImage(
  oldFilename: string,
  oldHadAvif: boolean,
  file: File,
): Promise<ProcessedImage> {
  const processed = await processAndStoreImage(file);
  await fs.rm(path.join(MEDIA_DIR, oldFilename), { force: true });
  if (oldHadAvif) {
    await fs.rm(path.join(MEDIA_DIR, oldFilename.replace(/\.webp$/, '.avif')), { force: true });
  }
  return processed;
}

export async function storeResume(file: File): Promise<{ url: string; filename: string }> {
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  const filename = `resume-${nanoid(8)}.pdf`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(MEDIA_DIR, filename), bytes);
  return { url: `/media/${filename}`, filename };
}
