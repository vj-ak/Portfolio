import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { postAutosaves } from '@/lib/db/schema';
import type { PostSnapshot } from '@/lib/post-types';

export async function upsertAutosave(postId: number, snapshot: PostSnapshot): Promise<void> {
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
}

export async function getAutosave(postId: number) {
  return db.select().from(postAutosaves).where(eq(postAutosaves.postId, postId)).get();
}

export async function clearAutosave(postId: number): Promise<void> {
  db.delete(postAutosaves).where(eq(postAutosaves.postId, postId)).run();
}
