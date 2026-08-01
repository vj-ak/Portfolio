import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { media, type MediaRow } from '@/lib/db/schema';

export type MediaInsert = {
  filename: string;
  originalName: string;
  mime: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  hasAvif: boolean;
  alt?: string;
};

export async function listMedia(): Promise<MediaRow[]> {
  return db.select().from(media).orderBy(desc(media.createdAt)).all();
}

export async function getMediaById(id: number): Promise<MediaRow | undefined> {
  return db.select().from(media).where(eq(media.id, id)).get();
}

export async function insertMedia(row: MediaInsert): Promise<MediaRow> {
  return db
    .insert(media)
    .values({ ...row, alt: row.alt ?? '' })
    .returning()
    .get();
}

export async function updateMediaFile(
  id: number,
  row: {
    filename: string;
    originalName: string;
    mime: string;
    width: number | null;
    height: number | null;
    sizeBytes: number;
    hasAvif: boolean;
  },
): Promise<void> {
  db.update(media).set(row).where(eq(media.id, id)).run();
}

export async function setMediaAlt(id: number, alt: string): Promise<void> {
  db.update(media).set({ alt }).where(eq(media.id, id)).run();
}

export async function deleteMediaRow(id: number): Promise<void> {
  db.delete(media).where(eq(media.id, id)).run();
}
