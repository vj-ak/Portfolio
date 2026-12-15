'use server';

import { revalidatePath } from 'next/cache';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { recordActivity } from '@/lib/repositories/activity';
import {
  categorySlugExists,
  countPostsPerCategory,
  createCategory,
  deleteCategory,
  getCategory,
  listCategories,
  updateCategory,
  type CategoryInput,
} from '@/lib/repositories/categories';
import { slugProblem, toSlug } from '@/lib/studio/slug';
import type { CategoryRow } from '@/lib/db/schema';
import type {
  CategoryDeleteResult,
  CategoryField,
  CategoryFormState,
} from '@/components/admin/CategoryManager';

const NAME_MAX = 80;
const DESCRIPTION_MAX = 300;
const ORDER_MAX = 9999;

type FieldErrors = Partial<Record<CategoryField, string>>;

function count(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

function revalidateCategories() {
  revalidatePath('/admin/categories');
  revalidatePath('/admin/articles');
  revalidatePath('/writing');
}

function invalid(fieldErrors: FieldErrors): CategoryFormState {
  const n = Object.keys(fieldErrors).length;
  return { ok: false, error: n === 1 ? 'One field needs attention.' : `${n} fields need attention.`, fieldErrors };
}

/** Reads and checks the category form (SRS 8.3). `exceptId` is the category being edited. */
async function readCategory(
  formData: FormData,
  exceptId?: number,
): Promise<{ input: CategoryInput } | { fieldErrors: FieldErrors }> {
  const fieldErrors: FieldErrors = {};

  const name = String(formData.get('name') ?? '').trim().replace(/\s+/g, ' ');
  if (!name) fieldErrors.name = 'Add a name.';
  else if (name.length > NAME_MAX) fieldErrors.name = `Keep the name to ${NAME_MAX} characters or fewer.`;

  const typedSlug = String(formData.get('slug') ?? '').trim();
  const slug = toSlug(typedSlug || name);
  if (typedSlug || name) {
    const problem = slug
      ? slugProblem(slug)
      : typedSlug
        ? 'Use letters or numbers in the slug.'
        : 'The name has no letters or numbers to build a slug from. Type a slug.';
    if (problem) fieldErrors.slug = problem;
    else if (await categorySlugExists(slug, exceptId)) fieldErrors.slug = `Another category already uses /${slug}.`;
  }

  const description = String(formData.get('description') ?? '').trim();
  if (description.length > DESCRIPTION_MAX) {
    fieldErrors.description = `Keep the description to ${DESCRIPTION_MAX} characters or fewer.`;
  }

  const rawParent = String(formData.get('parentId') ?? '').trim();
  let parentId: number | null = null;
  if (rawParent) {
    const id = Number(rawParent);
    if (Number.isInteger(id) && id === exceptId) fieldErrors.parentId = 'A category can’t be its own parent.';
    else if (!Number.isInteger(id) || !(await getCategory(id))) fieldErrors.parentId = 'That parent no longer exists. Choose another.';
    else parentId = id;
  }

  const rawOrder = String(formData.get('sortOrder') ?? '').trim();
  const sortOrder = rawOrder === '' ? 0 : Number(rawOrder);
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > ORDER_MAX) {
    fieldErrors.sortOrder = `Use a whole number from 0 to ${ORDER_MAX}.`;
  }

  if (Object.keys(fieldErrors).length) return { fieldErrors };
  return {
    input: { name, slug, description, parentId, sortOrder, isActive: formData.get('isActive') === 'on' },
  };
}

async function parentName(id: number | null): Promise<string | null> {
  return id === null ? null : ((await getCategory(id))?.name ?? null);
}

/** A write that failed after the checks passed: usually the slug was taken in another tab meanwhile. */
async function saveFailed(slug: string, exceptId?: number): Promise<CategoryFormState> {
  if (await categorySlugExists(slug, exceptId)) return invalid({ slug: `Another category already uses /${slug}.` });
  return { ok: false, error: 'The category couldn’t be saved. Try again.' };
}

export async function createCategoryAction(_prev: CategoryFormState, formData: FormData): Promise<CategoryFormState> {
  const user = await requireStudioUser('taxonomy.manage');
  const read = await readCategory(formData);
  if ('fieldErrors' in read) return invalid(read.fieldErrors);

  let row: CategoryRow;
  try {
    row = await createCategory(read.input);
  } catch {
    return saveFailed(read.input.slug);
  }

  const parent = await parentName(row.parentId);
  recordActivity({
    actor: user.name,
    action: 'created',
    entityType: 'category',
    entityId: row.id,
    entityLabel: row.name,
    detail: [`/${row.slug}`, parent ? `under “${parent}”` : '', row.isActive ? '' : 'inactive'].filter(Boolean).join(', '),
  });
  revalidateCategories();
  return { ok: true, id: row.id, message: `Added “${row.name}”.` };
}

export async function updateCategoryAction(_prev: CategoryFormState, formData: FormData): Promise<CategoryFormState> {
  const user = await requireStudioUser('taxonomy.manage');
  const id = Number(formData.get('id'));
  const existing = Number.isInteger(id) ? await getCategory(id) : undefined;
  if (!existing) return { ok: false, error: 'This category no longer exists. It may have been deleted in another tab.' };

  const read = await readCategory(formData, id);
  if ('fieldErrors' in read) return invalid(read.fieldErrors);

  let row: CategoryRow | undefined;
  try {
    row = await updateCategory(id, read.input);
  } catch {
    return saveFailed(read.input.slug, id);
  }
  // updateCategory refuses a parent inside the category's own branch.
  if (!row) {
    return {
      ok: false,
      error: `“${read.input.name}” can’t sit under one of its own subcategories. Nothing was saved.`,
      fieldErrors: { parentId: 'Choose a parent outside this category’s branch, or None.' },
    };
  }

  const changes: string[] = [];
  if (existing.name !== row.name) changes.push(`Renamed from “${existing.name}”`);
  if (existing.slug !== row.slug) changes.push(`Slug /${existing.slug} → /${row.slug}`);
  if (existing.parentId !== row.parentId) {
    const parent = await parentName(row.parentId);
    changes.push(parent ? `Moved under “${parent}”` : 'Moved to the top level');
  }
  if (existing.sortOrder !== row.sortOrder) changes.push(`Order ${existing.sortOrder} → ${row.sortOrder}`);
  if (existing.isActive !== row.isActive) changes.push(row.isActive ? 'Made active' : 'Made inactive');
  if (existing.description !== row.description) changes.push('Description edited');

  if (changes.length) {
    recordActivity({
      actor: user.name,
      action: 'updated',
      entityType: 'category',
      entityId: id,
      entityLabel: row.name,
      detail: changes.join('; '),
    });
  }
  revalidateCategories();
  return { ok: true, id, message: changes.length ? `Saved “${row.name}”.` : `No changes to “${row.name}”.` };
}

/** Deletes a category: its articles become uncategorised and its subcategories move to the top level. */
export async function deleteCategoryAction(id: number): Promise<CategoryDeleteResult> {
  const user = await requireStudioUser('taxonomy.manage');
  const existing = Number.isInteger(id) ? await getCategory(id) : undefined;
  if (!existing) return { ok: false, error: 'That category was already deleted.' };

  const [counts, all] = await Promise.all([countPostsPerCategory(), listCategories()]);
  const articles = counts[id] ?? 0;
  const children = all.filter((c) => c.parentId === id).length;
  await deleteCategory(id);

  const consequences = [
    articles ? `${count(articles, 'article is', 'articles are')} now uncategorised` : '',
    children ? `${count(children, 'subcategory', 'subcategories')} moved to the top level` : '',
  ].filter(Boolean);
  recordActivity({
    actor: user.name,
    action: 'deleted',
    entityType: 'category',
    entityId: id,
    entityLabel: existing.name,
    detail: consequences.join('; '),
  });
  revalidateCategories();
  return {
    ok: true,
    message: `Deleted “${existing.name}”.${consequences.length ? ` ${consequences.join(' and ')}.` : ''}`,
  };
}
