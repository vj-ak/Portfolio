import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postRevisions, type PostRow } from '@/lib/db/schema';
import type { PostSnapshot } from '@/lib/post-types';
import { normalizeSnapshot } from '@/lib/studio/article';

type Tx = Pick<typeof db, 'select' | 'insert' | 'delete'>;

const DEFAULT_REVISION_LIMIT = 50;

export function snapshotFromRow(row: PostRow): PostSnapshot {
  return {
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    image: row.image,
    tags: row.tags ?? [],
    categoryId: row.categoryId ?? null,
    seriesId: row.seriesId ?? null,
    seriesPosition: row.seriesPosition ?? null,
    contentType: row.contentType,
    difficulty: row.difficulty ?? null,
    language: row.language,
    pinned: row.pinned,
    references: row.references ?? [],
    seoTitle: row.seoTitle ?? '',
    seoDescription: row.seoDescription ?? '',
    focusKeyword: row.focusKeyword ?? '',
    secondaryKeywords: row.secondaryKeywords ?? [],
    canonicalUrl: row.canonicalUrl ?? '',
    noIndex: row.noIndex,
    noFollow: row.noFollow,
    ogTitle: row.ogTitle ?? '',
    ogDescription: row.ogDescription ?? '',
    ogImage: row.ogImage ?? '',
    twitterCard: row.twitterCard,
    status: row.status,
    scheduledFor: row.scheduledFor ? row.scheduledFor.toISOString() : null,
  };
}

export type RevisionMeta = { label: string; summary?: string; actor?: string; limit?: number };

/**
 * Stores the article as it stood at `row.version` before it is replaced (SRS 12). A version is
 * captured at most once, and older revisions beyond the retention limit are pruned.
 */
export function recordRevision(tx: Tx, row: PostRow, meta: RevisionMeta): void {
  tx.insert(postRevisions)
    .values({
      postId: row.id,
      snapshot: snapshotFromRow(row),
      label: meta.label,
      version: row.version,
      summary: (meta.summary ?? '').slice(0, 300),
      actor: meta.actor ?? '',
    })
    .onConflictDoNothing()
    .run();
  const limit = meta.limit ?? DEFAULT_REVISION_LIMIT;
  const ids = tx
    .select({ id: postRevisions.id })
    .from(postRevisions)
    .where(eq(postRevisions.postId, row.id))
    .orderBy(desc(postRevisions.createdAt), desc(postRevisions.id))
    .all();
  for (const { id } of ids.slice(limit)) {
    tx.delete(postRevisions).where(eq(postRevisions.id, id)).run();
  }
}

/** Seconds since the article's newest revision, or null when it has none. */
export function secondsSinceLastRevision(tx: Tx, postId: number): number | null {
  const last = tx
    .select({ createdAt: postRevisions.createdAt })
    .from(postRevisions)
    .where(eq(postRevisions.postId, postId))
    .orderBy(desc(postRevisions.createdAt))
    .limit(1)
    .get();
  return last ? (Date.now() - last.createdAt.getTime()) / 1000 : null;
}

export async function listRevisions(postId: number) {
  return db
    .select({
      id: postRevisions.id,
      label: postRevisions.label,
      version: postRevisions.version,
      summary: postRevisions.summary,
      actor: postRevisions.actor,
      createdAt: postRevisions.createdAt,
    })
    .from(postRevisions)
    .where(eq(postRevisions.postId, postId))
    .orderBy(desc(postRevisions.createdAt), desc(postRevisions.id))
    .all();
}

export async function getRevision(id: number) {
  const row = db.select().from(postRevisions).where(eq(postRevisions.id, id)).get();
  return row ? { ...row, snapshot: normalizeSnapshot(row.snapshot) } : undefined;
}
