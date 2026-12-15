import 'server-only';
import { asc, count, eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { categories, posts, type CategoryRow } from '@/lib/db/schema';

export type CategoryInput = {
  slug: string;
  name: string;
  description: string;
  parentId: number | null;
  sortOrder: number;
  isActive: boolean;
};

export async function listCategories(): Promise<CategoryRow[]> {
  return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)).all();
}

export async function getCategory(id: number): Promise<CategoryRow | undefined> {
  return db.select().from(categories).where(eq(categories.id, id)).get();
}

export async function categorySlugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).get();
  return Boolean(row && row.id !== exceptId);
}

export async function createCategory(data: CategoryInput): Promise<CategoryRow> {
  return db.insert(categories).values({ ...data, updatedAt: new Date() }).returning().get();
}

export async function updateCategory(id: number, data: CategoryInput): Promise<CategoryRow | undefined> {
  // A category cannot become its own ancestor.
  let parent = data.parentId;
  const seen = new Set<number>([id]);
  while (parent !== null) {
    if (seen.has(parent)) return undefined;
    seen.add(parent);
    parent = db.select({ parentId: categories.parentId }).from(categories).where(eq(categories.id, parent)).get()?.parentId ?? null;
  }
  return db.update(categories).set({ ...data, updatedAt: new Date() }).where(eq(categories.id, id)).returning().get();
}

/** Deletes a category; its articles become uncategorised and its children move to the top level. */
export async function deleteCategory(id: number): Promise<CategoryRow | undefined> {
  return db.transaction((tx) => {
    tx.update(posts).set({ categoryId: null }).where(eq(posts.categoryId, id)).run();
    tx.update(categories).set({ parentId: null }).where(eq(categories.parentId, id)).run();
    return tx.delete(categories).where(eq(categories.id, id)).returning().get();
  });
}

export async function countPostsPerCategory(): Promise<Record<number, number>> {
  const out: Record<number, number> = {};
  for (const r of db
    .select({ categoryId: posts.categoryId, n: count() })
    .from(posts)
    .where(sql`${posts.categoryId} is not null`)
    .groupBy(posts.categoryId)
    .all()) {
    if (r.categoryId !== null) out[r.categoryId] = r.n;
  }
  return out;
}
