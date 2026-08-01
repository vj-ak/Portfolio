import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { categories, posts, type CategoryRow } from '@/lib/db/schema';

export async function listCategories(): Promise<CategoryRow[]> {
  return db.select().from(categories).orderBy(asc(categories.name)).all();
}

export async function categorySlugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug)).get();
  if (!row) return false;
  return exceptId ? row.id !== exceptId : true;
}

export async function createCategory(data: {
  slug: string;
  name: string;
  description: string;
}): Promise<CategoryRow> {
  return db.insert(categories).values(data).returning().get();
}

export async function deleteCategory(id: number): Promise<void> {
  db.delete(categories).where(eq(categories.id, id)).run();
}

export async function countPostsPerCategory(): Promise<Record<number, number>> {
  const rows = db.select({ categoryId: posts.categoryId }).from(posts).all();
  const out: Record<number, number> = {};
  for (const r of rows) {
    if (r.categoryId != null) out[r.categoryId] = (out[r.categoryId] ?? 0) + 1;
  }
  return out;
}
