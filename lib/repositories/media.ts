import 'server-only';
import { desc, eq, or, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { media, posts, projects, series, settings, type MediaRow } from '@/lib/db/schema';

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

export async function setMediaDetails(
  id: number,
  details: { alt: string; caption: string; credit: string },
): Promise<void> {
  db.update(media).set(details).where(eq(media.id, id)).run();
}

export type MediaUsage = { kind: 'article' | 'series' | 'project' | 'settings'; label: string; href: string; live: boolean };

/**
 * Where a stored file is referenced (SRS 9: usage tracking, safe deletion). Matches the file
 * name anywhere in article content, covers, social images, series covers, projects and settings.
 */
export async function findMediaUsage(filename: string): Promise<MediaUsage[]> {
  const needle = `%${filename.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const like = (column: unknown) => sql`${column} LIKE ${needle} ESCAPE '\\'`;
  const usage: MediaUsage[] = [];

  for (const p of db
    .select({ id: posts.id, title: posts.title, status: posts.status })
    .from(posts)
    .where(or(like(posts.content), like(posts.image), like(posts.ogImage)))
    .all()) {
    usage.push({ kind: 'article', label: p.title || 'Untitled', href: `/admin/articles/${p.id}`, live: p.status === 'published' || p.status === 'scheduled' });
  }
  for (const s of db.select({ id: series.id, name: series.name, isPublished: series.isPublished }).from(series).where(like(series.coverImage)).all()) {
    usage.push({ kind: 'series', label: s.name, href: `/admin/series/${s.id}`, live: s.isPublished });
  }
  for (const p of db.select({ id: projects.id, title: projects.title }).from(projects).where(or(like(projects.image), like(projects.screens))).all()) {
    usage.push({ kind: 'project', label: p.title, href: `/admin/projects/${p.id}`, live: true });
  }
  for (const s of db.select({ key: settings.key }).from(settings).where(like(settings.value)).all()) {
    usage.push({ kind: 'settings', label: `Site settings (${s.key})`, href: '/admin/settings', live: true });
  }
  return usage;
}

export async function deleteMediaRow(id: number): Promise<void> {
  db.delete(media).where(eq(media.id, id)).run();
}
