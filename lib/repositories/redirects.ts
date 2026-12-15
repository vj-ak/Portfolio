import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postRedirects, posts } from '@/lib/db/schema';

type Tx = Pick<typeof db, 'select' | 'insert' | 'update' | 'delete'>;

/** Points an old public slug at the article, replacing any earlier mapping (SRS 11.3.6). */
export function addRedirect(tx: Tx, oldSlug: string, postId: number): void {
  const existing = tx.select({ id: postRedirects.id }).from(postRedirects).where(eq(postRedirects.oldSlug, oldSlug)).get();
  if (existing) {
    tx.update(postRedirects).set({ postId, createdAt: new Date() }).where(eq(postRedirects.id, existing.id)).run();
  } else {
    tx.insert(postRedirects).values({ oldSlug, postId }).run();
  }
}

/** A live article owns its slug, so a redirect from that slug can no longer apply. */
export function clearRedirect(tx: Tx, slug: string): void {
  tx.delete(postRedirects).where(eq(postRedirects.oldSlug, slug)).run();
}

/** The current slug an old public slug now leads to, if its article is still published. */
export async function resolveRedirect(oldSlug: string): Promise<string | null> {
  const row = db
    .select({ slug: posts.slug })
    .from(postRedirects)
    .innerJoin(posts, eq(posts.id, postRedirects.postId))
    .where(and(eq(postRedirects.oldSlug, oldSlug), eq(posts.status, 'published')))
    .get();
  return row && row.slug !== oldSlug ? row.slug : null;
}

export async function listRedirectsForPost(postId: number): Promise<string[]> {
  return db
    .select({ oldSlug: postRedirects.oldSlug })
    .from(postRedirects)
    .where(eq(postRedirects.postId, postId))
    .all()
    .map((r) => r.oldSlug);
}
