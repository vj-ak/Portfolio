import 'server-only';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { posts } from '@/lib/db/schema';

export type TagCount = { tag: string; count: number };

export async function listTagCounts(): Promise<TagCount[]> {
  const rows = db.select({ tags: posts.tags }).from(posts).all();
  const map = new Map<string, number>();
  for (const r of rows) {
    for (const t of r.tags ?? []) map.set(t, (map.get(t) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export async function renameTag(oldName: string, newName: string): Promise<void> {
  const rows = db.select({ id: posts.id, tags: posts.tags }).from(posts).all();
  for (const r of rows) {
    const tags = r.tags ?? [];
    if (!tags.includes(oldName)) continue;
    const next = Array.from(new Set(tags.map((t) => (t === oldName ? newName : t))));
    db.update(posts).set({ tags: next, updatedAt: new Date() }).where(eq(posts.id, r.id)).run();
  }
}

export async function deleteTag(name: string): Promise<void> {
  const rows = db.select({ id: posts.id, tags: posts.tags }).from(posts).all();
  for (const r of rows) {
    const tags = r.tags ?? [];
    if (!tags.includes(name)) continue;
    const next = tags.filter((t) => t !== name);
    db.update(posts).set({ tags: next, updatedAt: new Date() }).where(eq(posts.id, r.id)).run();
  }
}
