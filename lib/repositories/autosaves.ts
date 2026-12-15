import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postAutosaves } from '@/lib/db/schema';
import type { PostSnapshot } from '@/lib/post-types';
import { normalizeSnapshot } from '@/lib/studio/article';

// Pending edits to a published or scheduled article, held until the owner applies them.
export async function upsertAutosave(postId: number, snapshot: PostSnapshot): Promise<Date> {
  const now = new Date();
  const existing = db
    .select({ postId: postAutosaves.postId })
    .from(postAutosaves)
    .where(eq(postAutosaves.postId, postId))
    .get();
  if (existing) {
    db.update(postAutosaves)
      .set({ snapshot, updatedAt: now })
      .where(eq(postAutosaves.postId, postId))
      .run();
  } else {
    db.insert(postAutosaves).values({ postId, snapshot, updatedAt: now }).run();
  }
  return now;
}

export async function getAutosave(postId: number) {
  const row = db.select().from(postAutosaves).where(eq(postAutosaves.postId, postId)).get();
  if (!row) return undefined;
  // Autosaves written before the Studio lack its fields; they were never reviewed as edits.
  const legacy = typeof row.snapshot !== 'object' || row.snapshot === null || !('contentType' in row.snapshot);
  return { ...row, snapshot: normalizeSnapshot(row.snapshot), legacy };
}

export async function clearAutosave(postId: number): Promise<void> {
  db.delete(postAutosaves).where(eq(postAutosaves.postId, postId)).run();
}
