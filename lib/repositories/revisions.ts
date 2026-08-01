import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postRevisions, type PostRow } from '@/lib/db/schema';
import type { PostSnapshot } from '@/lib/post-types';

const MAX_REVISIONS = 20;

export function snapshotFromRow(row: PostRow): PostSnapshot {
  return {
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    image: row.image,
    tags: row.tags ?? [],
    status: row.status,
    pinned: row.pinned,
    categoryId: row.categoryId ?? null,
    scheduledFor: row.scheduledFor ? row.scheduledFor.toISOString() : null,
    seoTitle: row.seoTitle ?? '',
    seoDescription: row.seoDescription ?? '',
    ogImage: row.ogImage ?? '',
  };
}

export function recordRevision(postId: number, snapshot: PostSnapshot, label = 'edit'): void {
  db.insert(postRevisions).values({ postId, snapshot, label }).run();
  const ids = db
    .select({ id: postRevisions.id })
    .from(postRevisions)
    .where(eq(postRevisions.postId, postId))
    .orderBy(desc(postRevisions.createdAt))
    .all();
  for (const { id } of ids.slice(MAX_REVISIONS)) {
    db.delete(postRevisions).where(eq(postRevisions.id, id)).run();
  }
}

export async function listRevisions(postId: number) {
  return db
    .select({ id: postRevisions.id, label: postRevisions.label, createdAt: postRevisions.createdAt })
    .from(postRevisions)
    .where(eq(postRevisions.postId, postId))
    .orderBy(desc(postRevisions.createdAt))
    .all();
}

export async function getRevision(id: number) {
  return db.select().from(postRevisions).where(eq(postRevisions.id, id)).get();
}
