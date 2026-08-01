'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { slugify } from '@/lib/utils';
import {
  categorySlugExists,
  createCategory,
  deleteCategory,
} from '@/lib/repositories/categories';

export type CategoryActionState = { error?: string; ok?: boolean } | null;

export async function createCategoryAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };

  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'Name is required.' };

  const slug = slugify(String(formData.get('slug') ?? '') || name);
  if (!slug) return { error: 'Could not derive a valid slug.' };
  if (await categorySlugExists(slug)) return { error: 'That slug already exists.' };

  const description = String(formData.get('description') ?? '').trim().slice(0, 300);
  await createCategory({ slug, name: name.slice(0, 80), description });
  revalidatePath('/admin/categories');
  return { ok: true };
}

export async function deleteCategoryAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteCategory(id);
  revalidatePath('/admin/categories');
  revalidatePath('/admin/blogs');
}
