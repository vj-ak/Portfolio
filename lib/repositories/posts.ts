import 'server-only';
import { and, desc, eq, isNotNull, lte } from 'drizzle-orm';
import { db } from '@/lib/db';
import { posts, type PostRow, type PostStatus } from '@/lib/db/schema';
import type { Post } from '@/lib/types';
import { recordRevision, snapshotFromRow } from './revisions';

export type PostWriteInput = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  tags: string[];
  status: PostStatus;
  pinned?: boolean;
  categoryId?: number | null;
  scheduledFor?: Date | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImage?: string | null;
};

function formatDisplayDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function toPublicPost(row: PostRow): Post {
  const when = row.publishedAt ?? row.createdAt;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    date: formatDisplayDate(when),
    isoDate: when.toISOString(),
    tags: row.tags ?? [],
    image: row.image,
    content: row.content,
    pinned: row.pinned,
    updatedDate: formatDisplayDate(row.updatedAt),
    updatedIso: row.updatedAt.toISOString(),
  };
}

export async function getPublishedPosts(): Promise<Post[]> {
  const rows = db
    .select()
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.pinned), desc(posts.publishedAt))
    .all();
  return rows.map(toPublicPost);
}

export async function getPublishedPost(slug: string): Promise<Post | undefined> {
  const row = db
    .select()
    .from(posts)
    .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
    .get();
  return row ? toPublicPost(row) : undefined;
}

export async function listPosts(): Promise<PostRow[]> {
  return db.select().from(posts).orderBy(desc(posts.updatedAt)).all();
}

export async function getPostById(id: number): Promise<PostRow | undefined> {
  return db.select().from(posts).where(eq(posts.id, id)).get();
}

export async function slugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).get();
  if (!row) return false;
  return exceptId ? row.id !== exceptId : true;
}

export async function createPost(input: PostWriteInput): Promise<PostRow> {
  const now = new Date();
  return db
    .insert(posts)
    .values({
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt,
      content: input.content,
      image: input.image,
      tags: input.tags,
      status: input.status,
      pinned: input.pinned ?? false,
      categoryId: input.categoryId ?? null,
      publishedAt: now,
      scheduledFor: input.scheduledFor ?? null,
      seoTitle: input.seoTitle ?? null,
      seoDescription: input.seoDescription ?? null,
      ogImage: input.ogImage ?? null,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();
}

export async function updatePost(
  id: number,
  input: PostWriteInput,
): Promise<PostRow | undefined> {
  const existing = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!existing) return undefined;

  recordRevision(id, snapshotFromRow(existing));

  const now = new Date();
  // Published date is fixed at creation and never changes on later edits.
  const publishedAt = existing.publishedAt ?? existing.createdAt;

  return db
    .update(posts)
    .set({
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt,
      content: input.content,
      image: input.image,
      tags: input.tags,
      status: input.status,
      pinned: input.pinned ?? false,
      categoryId: input.categoryId ?? null,
      publishedAt,
      scheduledFor: input.scheduledFor ?? null,
      seoTitle: input.seoTitle ?? null,
      seoDescription: input.seoDescription ?? null,
      ogImage: input.ogImage ?? null,
      updatedAt: now,
    })
    .where(eq(posts.id, id))
    .returning()
    .get();
}

export async function deletePost(id: number): Promise<void> {
  db.delete(posts).where(eq(posts.id, id)).run();
}

export async function countByStatus(): Promise<Record<PostStatus, number>> {
  const rows = db.select({ status: posts.status }).from(posts).all();
  const counts: Record<PostStatus, number> = {
    draft: 0,
    published: 0,
    scheduled: 0,
    archived: 0,
  };
  for (const r of rows) counts[r.status] += 1;
  return counts;
}

export async function getAnyPostBySlug(slug: string): Promise<Post | undefined> {
  const row = db.select().from(posts).where(eq(posts.slug, slug)).get();
  return row ? toPublicPost(row) : undefined;
}

export async function duplicatePost(id: number): Promise<PostRow | undefined> {
  const src = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!src) return undefined;
  const baseSlug = `${src.slug}-copy`;
  let slug = baseSlug;
  let n = 2;
  while (db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).get()) {
    slug = `${baseSlug}-${n++}`;
  }
  const now = new Date();
  return db
    .insert(posts)
    .values({
      slug,
      title: `${src.title} (copy)`,
      excerpt: src.excerpt,
      content: src.content,
      image: src.image,
      tags: src.tags,
      status: 'draft',
      categoryId: src.categoryId,
      publishedAt: null,
      scheduledFor: null,
      seoTitle: src.seoTitle,
      seoDescription: src.seoDescription,
      ogImage: src.ogImage,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();
}

export async function publishDueScheduledPosts(): Promise<number> {
  const now = new Date();
  const due = db
    .select()
    .from(posts)
    .where(and(eq(posts.status, 'scheduled'), isNotNull(posts.scheduledFor), lte(posts.scheduledFor, now)))
    .all();
  for (const p of due) {
    db.update(posts)
      .set({ status: 'published', publishedAt: p.publishedAt ?? p.scheduledFor ?? now, updatedAt: now })
      .where(eq(posts.id, p.id))
      .run();
  }
  return due.length;
}
