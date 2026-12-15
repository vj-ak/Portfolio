'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { recordActivity } from '@/lib/repositories/activity';
import {
  addToSeries,
  createSeries,
  deleteSeries,
  getSeries,
  listSeriesParts,
  removeFromSeries,
  reorderSeriesParts,
  seriesSlugExists,
  updateSeries,
  type SeriesInput,
  type SeriesPart,
} from '@/lib/repositories/series';
import { slugProblem, toSlug } from '@/lib/studio/slug';
import type { SeriesRow } from '@/lib/db/schema';

export type SeriesFormValues = {
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  isPublished: boolean;
};

export type SeriesFormErrors = Partial<Record<keyof SeriesFormValues | 'form', string>>;

/** What the series form gets back when the server refuses it (or has nothing to do); success redirects. */
export type SeriesFormState = { values: SeriesFormValues; errors: SeriesFormErrors; message?: string } | null;

const NAME_MAX = 120;
const DESCRIPTION_MAX = 500;
const COVER_MAX = 500;
const LIST_PATH = '/admin/series';

/** Empty, a site path such as /media/cover.webp, or a full http(s) address; never another scheme. */
function isSafeImageUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  while (current instanceof Error) {
    if (/UNIQUE constraint failed/i.test(current.message)) return true;
    current = current.cause;
  }
  return false;
}

function withNotice(path: string, message: string, tone: 'ok' | 'error' = 'ok'): string {
  return `${path}?${new URLSearchParams({ notice: message, tone }).toString()}`;
}

function toId(value: FormDataEntryValue | null): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function titleOf(row: { title: string }): string {
  return row.title.trim() || 'Untitled article';
}

function publishedSlugs(parts: SeriesPart[]): string[] {
  return parts.filter((p) => p.status === 'published').map((p) => p.slug);
}

/** The Studio pages, the writing index, the series page and every live part's article page. */
function revalidateSeries(id: number | null, seriesSlugs: string[], articleSlugs: string[] = []): void {
  revalidatePath(LIST_PATH);
  if (id !== null) revalidatePath(`${LIST_PATH}/${id}`);
  revalidatePath('/writing');
  for (const slug of new Set(seriesSlugs)) if (slug) revalidatePath(`/writing/series/${slug}`);
  for (const slug of new Set(articleSlugs)) if (slug) revalidatePath(`/writing/${slug}`);
}

function readValues(formData: FormData): SeriesFormValues {
  const text = (key: string) => String(formData.get(key) ?? '').trim();
  return {
    name: text('name'),
    slug: text('slug'),
    description: text('description'),
    coverImage: text('coverImage'),
    isPublished: formData.get('isPublished') === 'on',
  };
}

async function validate(
  values: SeriesFormValues,
  exceptId?: number,
): Promise<{ input: SeriesInput } | { errors: SeriesFormErrors }> {
  const errors: SeriesFormErrors = {};
  if (!values.name) errors.name = 'Give the series a name.';
  else if (values.name.length > NAME_MAX) errors.name = `Keep the name under ${NAME_MAX} characters.`;

  // An empty slug is derived from the name; a typed one is normalised the same way.
  const slug = toSlug(values.slug || values.name);
  if (values.slug || values.name) {
    const problem = slug
      ? slugProblem(slug)
      : values.slug
        ? 'Use letters or numbers in the slug.'
        : 'The name has no letters or numbers to make a slug from. Type a slug.';
    if (problem) errors.slug = problem;
    else if (await seriesSlugExists(slug, exceptId)) errors.slug = `Another series already uses /${slug}. Choose another slug.`;
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`;
  }
  if (values.coverImage.length > COVER_MAX || !isSafeImageUrl(values.coverImage)) {
    errors.coverImage = 'Use a Media address such as /media/cover.webp, or a full https:// address.';
  }

  if (Object.keys(errors).length) return { errors };
  return {
    input: {
      name: values.name,
      slug,
      description: values.description,
      coverImage: values.coverImage,
      isPublished: values.isPublished,
    },
  };
}

function slugTaken(values: SeriesFormValues, slug: string): SeriesFormState {
  return { values, errors: { slug: `Another series already uses /${slug}. Choose another slug.` } };
}

// ---------------------------------------------------------------- the series itself

export async function createSeriesAction(_prev: SeriesFormState, formData: FormData): Promise<SeriesFormState> {
  const user = await requireStudioUser('taxonomy.manage');
  const values = readValues(formData);
  const result = await validate(values);
  if ('errors' in result) return { values, errors: result.errors };

  let row: SeriesRow;
  try {
    row = await createSeries(result.input);
  } catch (error) {
    if (isUniqueViolation(error)) return slugTaken(values, result.input.slug);
    throw error;
  }

  recordActivity({
    actor: user.name,
    action: 'created',
    entityType: 'series',
    entityId: row.id,
    entityLabel: row.name,
    detail: row.isPublished ? 'Published' : 'Hidden',
  });
  revalidateSeries(row.id, [row.slug]);
  redirect(withNotice(`${LIST_PATH}/${row.id}`, `Created “${row.name}”. Add its first part below.`));
}

export async function updateSeriesAction(
  id: number,
  _prev: SeriesFormState,
  formData: FormData,
): Promise<SeriesFormState> {
  const user = await requireStudioUser('taxonomy.manage');
  const existing = await getSeries(id);
  if (!existing) redirect(withNotice(LIST_PATH, 'That series no longer exists.', 'error'));

  const values = readValues(formData);
  const result = await validate(values, id);
  if ('errors' in result) return { values, errors: result.errors };
  const next = result.input;
  const back = `${LIST_PATH}/${id}`;

  const changed: string[] = [];
  if (next.name !== existing.name) changed.push(`name (was “${existing.name}”)`);
  if (next.slug !== existing.slug) changed.push(`slug /${existing.slug} → /${next.slug}`);
  if (next.description !== existing.description) changed.push('description');
  if (next.coverImage !== existing.coverImage) changed.push('cover image');
  const visibilityChanged = next.isPublished !== existing.isPublished;
  if (!changed.length && !visibilityChanged) {
    return { values: { ...next }, errors: {}, message: 'Nothing has changed, so there was nothing to save.' };
  }

  let row: SeriesRow | undefined;
  try {
    row = await updateSeries(id, next);
  } catch (error) {
    if (isUniqueViolation(error)) return slugTaken(values, next.slug);
    throw error;
  }
  if (!row) redirect(withNotice(LIST_PATH, 'That series no longer exists.', 'error'));

  const parts = await listSeriesParts(id);
  const live = parts.some((p) => p.status === 'published');
  recordActivity({
    actor: user.name,
    action: 'saved',
    entityType: 'series',
    entityId: id,
    entityLabel: row.name,
    detail: [
      changed.length ? `Changed ${changed.join(', ')}` : '',
      visibilityChanged ? (row.isPublished ? 'Now published' : 'Now hidden') : '',
    ]
      .filter(Boolean)
      .join('. '),
  });
  revalidateSeries(id, [row.slug, existing.slug], publishedSlugs(parts));

  let outcome = '';
  if (visibilityChanged && !row.isPublished) outcome = ' It is now hidden from the site.';
  else if (visibilityChanged && live) outcome = ` It is live at /writing/series/${row.slug}.`;
  else if (visibilityChanged) outcome = ' It appears on the site once one of its parts is published.';
  redirect(withNotice(back, `Saved “${row.name}”.${outcome}`));
}

/** Deletes the series; its articles stay and simply leave it. */
export async function deleteSeriesAction(id: number): Promise<void> {
  const user = await requireStudioUser('taxonomy.manage');
  const existing = await getSeries(id);
  if (!existing) redirect(withNotice(LIST_PATH, 'That series was already deleted.', 'error'));

  const parts = await listSeriesParts(id);
  await deleteSeries(id);
  const count = parts.length;
  recordActivity({
    actor: user.name,
    action: 'deleted',
    entityType: 'series',
    entityId: id,
    entityLabel: existing.name,
    detail: count ? `${count} ${count === 1 ? 'article left' : 'articles left'} the series` : '',
  });
  revalidateSeries(null, [existing.slug], publishedSlugs(parts));
  const kept = count ? ` ${count === 1 ? 'Its article is' : `Its ${count} articles are`} still in Articles.` : '';
  redirect(withNotice(LIST_PATH, `Deleted “${existing.name}”.${kept}`));
}

// ---------------------------------------------------------------- parts

async function seriesFromForm(formData: FormData): Promise<SeriesRow> {
  const id = toId(formData.get('seriesId'));
  const row = id ? await getSeries(id) : undefined;
  if (!row) redirect(withNotice(LIST_PATH, 'That series no longer exists.', 'error'));
  return row;
}

/** Applies the new order posted by a Move up or Move down button. */
export async function reorderSeriesAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser('taxonomy.manage');
  const series = await seriesFromForm(formData);
  const back = `${LIST_PATH}/${series.id}`;
  const order = String(formData.get('order') ?? '')
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

  if (!reorderSeriesParts(series.id, order)) redirect(withNotice(back, 'The order is unchanged.'));

  const parts = await listSeriesParts(series.id);
  const movedId = toId(formData.get('postId'));
  const index = parts.findIndex((p) => p.id === movedId);
  const summary =
    index >= 0
      ? `Moved “${titleOf(parts[index])}” to part ${parts[index].position ?? index + 1}`
      : 'Changed the order of the parts';
  recordActivity({
    actor: user.name,
    action: 'reordered',
    entityType: 'series',
    entityId: series.id,
    entityLabel: series.name,
    detail: summary,
  });
  revalidateSeries(series.id, [series.slug], publishedSlugs(parts));
  redirect(withNotice(back, `${summary}.`));
}

export async function addSeriesPartAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser('taxonomy.manage');
  const series = await seriesFromForm(formData);
  const back = `${LIST_PATH}/${series.id}`;
  const postId = toId(formData.get('postId'));
  if (!postId) redirect(withNotice(back, 'Choose an article to add.', 'error'));

  const outcome = addToSeries(postId, series.id);
  if (!outcome.ok) {
    if (outcome.reason === 'in_series') {
      const other = outcome.seriesId === series.id ? series : await getSeries(outcome.seriesId);
      redirect(
        withNotice(
          back,
          outcome.seriesId === series.id
            ? 'That article is already a part of this series.'
            : `That article is already a part of “${other?.name ?? 'another series'}”. Remove it there first.`,
          'error',
        ),
      );
    }
    if (outcome.reason === 'no_series') redirect(withNotice(LIST_PATH, 'That series no longer exists.', 'error'));
    redirect(withNotice(back, 'That article no longer exists.', 'error'));
  }

  const { row } = outcome;
  const summary = `“${titleOf(row)}” as part ${row.seriesPosition}`;
  recordActivity({
    actor: user.name,
    action: 'part_added',
    entityType: 'series',
    entityId: series.id,
    entityLabel: series.name,
    detail: summary,
  });
  const parts = await listSeriesParts(series.id);
  revalidateSeries(series.id, [series.slug], publishedSlugs(parts));
  redirect(withNotice(back, `Added ${summary}.`));
}

export async function removeSeriesPartAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser('taxonomy.manage');
  const series = await seriesFromForm(formData);
  const back = `${LIST_PATH}/${series.id}`;
  const postId = toId(formData.get('postId'));
  const row = postId ? removeFromSeries(postId, series.id) : undefined;
  if (!row) redirect(withNotice(back, 'That article is no longer a part of this series.', 'error'));

  recordActivity({
    actor: user.name,
    action: 'part_removed',
    entityType: 'series',
    entityId: series.id,
    entityLabel: series.name,
    detail: `“${titleOf(row)}”`,
  });
  const parts = await listSeriesParts(series.id);
  const affected = [...publishedSlugs(parts), ...(row.status === 'published' ? [row.slug] : [])];
  revalidateSeries(series.id, [series.slug], affected);
  redirect(withNotice(back, `Removed “${titleOf(row)}” from the series. The article stays in Articles.`));
}
