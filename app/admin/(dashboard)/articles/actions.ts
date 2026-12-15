'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getStudioUser, requireStudioUser, type StudioUser } from '@/lib/auth/studio-user';
import {
  GATED_INTENTS,
  INTENT_LABELS,
  STATUS_LABELS,
  can,
  intentPath,
  isPublicBound,
  workflowIntents,
  type WorkflowIntent,
} from '@/lib/studio/workflow';
import { contentTypes, type PostStatus } from '@/lib/studio/enums';
import { EMPTY_DOC, docFromSnapshot } from '@/lib/studio/article';
import { blockingChecks, runChecks } from '@/lib/studio/checks';
import { templateHtml } from '@/lib/studio/content-types';
import { slugProblem, toSlug } from '@/lib/studio/slug';
import { revalidatePublicArticle } from '@/lib/studio/revalidate';
import { loadCheckContext } from '@/lib/studio/proofs';
import { articleDocSchema, fieldErrorsFrom } from '@/lib/validation/article';
import { sanitizePostHtml } from '@/lib/sanitize';
import { getBlogSettings } from '@/lib/blog-settings';
import {
  bulkArchive,
  bulkSetCategory,
  createArticle,
  deleteArticle,
  docFromRow,
  duplicateArticle,
  getPostById,
  listPublishedSlugs,
  saveArticle,
  slugExists,
  transitionArticle,
  type SaveOutcome,
} from '@/lib/repositories/posts';
import { getCategory, listCategories } from '@/lib/repositories/categories';
import { getSeries, removeFromSeries } from '@/lib/repositories/series';
import { clearAutosave, upsertAutosave } from '@/lib/repositories/autosaves';
import { getRevision, listRevisions } from '@/lib/repositories/revisions';
import { listActivity, recordActivity } from '@/lib/repositories/activity';
import type { PostRow } from '@/lib/db/schema';
import type { ArticleDoc } from '@/lib/post-types';
import type {
  ArticleState,
  HistoryResult,
  RestoreResult,
  RevisionResult,
  SaveMode,
  SaveResult,
  TransitionResult,
} from '@/lib/studio/editor-types';

const SIGNED_OUT = {
  ok: false as const,
  reason: 'unauthorized' as const,
  message: 'Your session has ended. Sign in again in a new tab; your work stays here.',
};
const NOT_FOUND = { ok: false as const, reason: 'not_found' as const, message: 'This article no longer exists.' };

const STEP_LABEL: Record<PostStatus, string> = {
  draft: 'Before returning to draft',
  in_review: 'Before review',
  changes_requested: 'Before changes were requested',
  ready: 'Before approval',
  scheduled: 'Before scheduling',
  published: 'Before publishing',
  archived: 'Before archiving',
};

function stateOf(row: PostRow): ArticleState {
  return {
    status: row.status,
    version: row.version,
    slug: row.slug,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    scheduledFor: row.scheduledFor?.toISOString() ?? null,
    reviewNote: row.reviewNote,
    words: row.wordCount,
    readingTime: row.readingTime,
    savedAt: row.updatedAt.toISOString(),
  };
}

function invalid(fieldErrors: Record<string, string>, message = 'Some fields need attention.') {
  return { ok: false as const, reason: 'invalid' as const, message, fieldErrors };
}

function conflict(version: number, updatedAt: Date) {
  return {
    ok: false as const,
    reason: 'conflict' as const,
    message: 'This article was changed somewhere else. Your edits are kept here.',
    version,
    updatedAt: updatedAt.toISOString(),
  };
}

function dedupe(list: string[]): string[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Validates and cleans an incoming document on the server (SRS 17). */
async function prepareDoc(raw: unknown): Promise<{ doc: ArticleDoc } | { fieldErrors: Record<string, string> }> {
  const parsed = articleDocSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: fieldErrorsFrom(parsed.error) };
  const doc: ArticleDoc = {
    ...parsed.data,
    title: parsed.data.title.trim(),
    content: sanitizePostHtml(parsed.data.content),
    tags: dedupe(parsed.data.tags),
    secondaryKeywords: dedupe(parsed.data.secondaryKeywords),
    references: parsed.data.references.filter((r) => r.url || r.title),
  };
  if (doc.categoryId !== null && !(await getCategory(doc.categoryId))) {
    return { fieldErrors: { categoryId: 'That category no longer exists.' } };
  }
  if (doc.seriesId !== null && !(await getSeries(doc.seriesId))) {
    return { fieldErrors: { seriesId: 'That series no longer exists.' } };
  }
  if (doc.seriesId === null) doc.seriesPosition = null;
  return { doc };
}

function saveFailure(outcome: Exclude<SaveOutcome, { ok: true }>) {
  if (outcome.reason === 'conflict') return conflict(outcome.version, outcome.updatedAt);
  if (outcome.reason === 'slug_taken') return invalid({ slug: 'Another article already uses this slug.' });
  return NOT_FOUND;
}

// ---------------------------------------------------------------- editor actions (return results)

/**
 * Autosave or explicit save from the editor. Drafts autosave straight into the article; edits to
 * a published or scheduled article wait in a buffer until the owner saves them. `overwrite` marks
 * a save the owner chose to make over a newer version after a conflict.
 */
export async function saveArticleAction(
  id: number,
  raw: ArticleDoc,
  baseVersion: number,
  mode: SaveMode,
  options: { overwrite?: boolean } = {},
): Promise<SaveResult> {
  const user = await getStudioUser();
  if (!user) return SIGNED_OUT;
  if (!can(user.role, 'articles.edit')) return { ...SIGNED_OUT, message: 'You cannot edit articles.' };

  const existing = await getPostById(id);
  if (!existing) return NOT_FOUND;

  const prepared = await prepareDoc(raw);
  if ('fieldErrors' in prepared) return invalid(prepared.fieldErrors);
  let doc = prepared.doc;

  let slugDeferred = false;
  let slugIssue = slugProblem(doc.slug);
  if (!slugIssue && (await slugExists(doc.slug, id))) slugIssue = 'Another article already uses this slug.';
  if (slugIssue) {
    if (mode === 'save') return invalid({ slug: slugIssue });
    doc = { ...doc, slug: existing.slug };
    slugDeferred = true;
  }

  // Updating a live or scheduled article republishes it, so it passes the same gate as publishing.
  if (mode === 'save' && isPublicBound(existing.status)) {
    const blocking = blockingChecks(runChecks(doc, await loadCheckContext()));
    if (blocking.length) {
      const what = existing.status === 'published' ? 'the live article' : 'the scheduled article';
      return invalid(
        {},
        `${blocking.length} proof ${blocking.length === 1 ? 'mark blocks' : 'marks block'} updating ${what}: ${blocking[0].message}`,
      );
    }
  }

  if (mode === 'autosave' && isPublicBound(existing.status)) {
    if (existing.version !== baseVersion) return conflict(existing.version, existing.updatedAt);
    const savedAt = await upsertAutosave(id, {
      ...doc,
      status: existing.status,
      scheduledFor: existing.scheduledFor?.toISOString() ?? null,
    });
    return { ok: true, target: 'buffer', version: existing.version, savedAt: savedAt.toISOString(), slugIssue };
  }

  const outcome = saveArticle(id, doc, baseVersion, {
    actor: user.name,
    revision: mode === 'autosave' ? 'checkpoint' : 'always',
    label: options.overwrite ? 'Before an overwrite' : mode === 'autosave' ? 'Autosave checkpoint' : 'Saved',
  });
  if (!outcome.ok) return saveFailure(outcome);
  const { row, previousSlug } = outcome;

  if (mode === 'save') {
    await clearAutosave(id);
    recordActivity({
      actor: user.name,
      action: row.status === 'published' ? 'updated' : 'saved',
      entityType: 'article',
      entityId: id,
      entityLabel: row.title,
      detail: previousSlug !== row.slug ? `Slug /${previousSlug} → /${row.slug}` : '',
    });
    if (row.status === 'published') revalidatePublicArticle(row.slug, previousSlug);
  }

  return {
    ok: true,
    target: 'article',
    version: row.version,
    savedAt: row.updatedAt.toISOString(),
    slug: row.slug,
    words: row.wordCount,
    readingTime: row.readingTime,
    slugDeferred,
    slugIssue,
  };
}

type TransitionPayload = { doc?: ArticleDoc; baseVersion: number; scheduledFor?: string; note?: string };

/** Runs one workflow intent, saving the document first when one is supplied. */
async function performTransition(
  user: StudioUser,
  id: number,
  intent: WorkflowIntent,
  payload: TransitionPayload,
): Promise<TransitionResult> {
  if (!workflowIntents.includes(intent)) return invalid({}, 'Unknown action.');
  let row = await getPostById(id);
  if (!row) return NOT_FOUND;

  const path = intentPath(intent, row.status, user.role);
  if (!path) {
    return invalid({}, `“${INTENT_LABELS[intent]}” is not available while the article is ${STATUS_LABELS[row.status].toLowerCase()}.`);
  }

  let scheduledFor: Date | null = null;
  if (intent === 'schedule') {
    const when = new Date(payload.scheduledFor ?? '');
    if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() + 60_000) {
      return invalid({ scheduledFor: 'Choose a date and time at least a minute from now.' });
    }
    scheduledFor = when;
  }
  const note = (payload.note ?? '').trim();
  if (intent === 'request_changes' && !note) return invalid({ note: 'Say what needs to change.' });

  // Validate everything before writing anything, so a refused action leaves the article untouched.
  let prepared: ArticleDoc | null = null;
  if (payload.doc) {
    const result = await prepareDoc(payload.doc);
    if ('fieldErrors' in result) return invalid(result.fieldErrors);
    const slugIssue = slugProblem(result.doc.slug);
    if (slugIssue) return invalid({ slug: slugIssue });
    prepared = result.doc;
  }
  if (row.version !== payload.baseVersion) return conflict(row.version, row.updatedAt);

  if (GATED_INTENTS.includes(intent)) {
    const candidate = prepared ?? docFromRow(row);
    const [settings, categories, publishedSlugs] = await Promise.all([
      getBlogSettings(),
      listCategories(),
      listPublishedSlugs(),
    ]);
    const blocking = blockingChecks(
      runChecks(candidate, {
        policy: { requireCover: settings.requireCover, requireExcerpt: settings.requireExcerpt },
        slugTaken: await slugExists(candidate.slug, id),
        categoryIds: new Set(categories.map((c) => c.id)),
        publishedSlugs,
      }),
    );
    if (blocking.length) {
      const action = intent === 'publish' ? 'publishing' : intent === 'schedule' ? 'scheduling' : 'approval';
      return {
        ok: false,
        reason: 'blocked',
        message: `${blocking.length} proof ${blocking.length === 1 ? 'mark blocks' : 'marks block'} ${action}.`,
        checks: blocking,
      };
    }
  }

  let version = payload.baseVersion;
  if (prepared) {
    const outcome = saveArticle(id, prepared, version, { actor: user.name, revision: 'always', label: 'Saved' });
    if (!outcome.ok) return saveFailure(outcome);
    row = outcome.row;
    version = row.version;
    await clearAutosave(id);
  }

  const from = row.status;
  for (const step of path) {
    const outcome = transitionArticle(id, step, {
      baseVersion: version,
      actor: user.name,
      label: STEP_LABEL[step],
      scheduledFor,
      reviewNote: note,
    });
    if (!outcome.ok) return outcome.reason === 'conflict' ? conflict(outcome.version, outcome.updatedAt) : NOT_FOUND;
    row = outcome.row;
    version = row.version;
  }

  const trail = [from, ...path].map((s) => STATUS_LABELS[s]).join(' → ');
  recordActivity({
    actor: user.name,
    action: intent,
    entityType: 'article',
    entityId: id,
    entityLabel: row.title,
    detail: [trail, scheduledFor ? `for ${scheduledFor.toISOString()}` : '', note ? `“${note}”` : ''].filter(Boolean).join(' '),
  });
  if (from === 'published' || row.status === 'published' || row.status === 'scheduled') revalidatePublicArticle(row.slug);
  revalidatePath('/admin/articles');
  return { ok: true, ...stateOf(row) };
}

export async function transitionArticleAction(
  id: number,
  intent: WorkflowIntent,
  payload: TransitionPayload,
): Promise<TransitionResult> {
  const user = await getStudioUser();
  if (!user) return SIGNED_OUT;
  return performTransition(user, id, intent, payload);
}

/** Loads one stored revision for preview and comparison. */
export async function getRevisionAction(id: number, revisionId: number): Promise<RevisionResult> {
  const user = await getStudioUser();
  if (!user) return SIGNED_OUT;
  const rev = await getRevision(revisionId);
  if (!rev || rev.postId !== id) return NOT_FOUND;
  return { ok: true, snapshot: rev.snapshot, version: rev.version, label: rev.label, createdAt: rev.createdAt.toISOString() };
}

/** Restores a revision's content and metadata as a new save; history is never rewritten (SRS 12). */
export async function restoreRevisionAction(id: number, revisionId: number, baseVersion: number): Promise<RestoreResult> {
  const user = await getStudioUser();
  if (!user) return SIGNED_OUT;
  const [rev, existing] = await Promise.all([getRevision(revisionId), getPostById(id)]);
  if (!rev || rev.postId !== id || !existing) return NOT_FOUND;

  const doc = docFromSnapshot(rev.snapshot);
  if (slugProblem(doc.slug) || (await slugExists(doc.slug, id))) doc.slug = existing.slug;
  if (doc.categoryId !== null && !(await getCategory(doc.categoryId))) doc.categoryId = null;
  if (doc.seriesId !== null && !(await getSeries(doc.seriesId))) {
    doc.seriesId = null;
    doc.seriesPosition = null;
  }
  doc.content = sanitizePostHtml(doc.content);

  const label = rev.version ? `version ${rev.version}` : 'an earlier revision';
  const outcome = saveArticle(id, doc, baseVersion, {
    actor: user.name,
    revision: 'always',
    label: `Before restoring ${label}`,
  });
  if (!outcome.ok) return saveFailure(outcome);
  await clearAutosave(id);
  recordActivity({
    actor: user.name,
    action: 'revision_restored',
    entityType: 'article',
    entityId: id,
    entityLabel: outcome.row.title,
    detail: `Restored ${label}`,
  });
  if (outcome.row.status === 'published') revalidatePublicArticle(outcome.row.slug, outcome.previousSlug);
  return { ok: true, snapshot: { ...docFromRow(outcome.row), status: outcome.row.status, scheduledFor: stateOf(outcome.row).scheduledFor }, ...stateOf(outcome.row) };
}

export async function discardBufferAction(id: number): Promise<{ ok: boolean }> {
  const user = await getStudioUser();
  if (!user) return { ok: false };
  await clearAutosave(id);
  return { ok: true };
}

/** Fresh revision and activity lists for the editor's History tab. */
export async function loadHistoryAction(id: number): Promise<HistoryResult> {
  const user = await getStudioUser();
  if (!user) return SIGNED_OUT;
  const [revisions, activity] = await Promise.all([
    listRevisions(id),
    listActivity({ entityType: 'article', entityId: id, pageSize: 20 }),
  ]);
  return {
    ok: true,
    revisions: revisions.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    activity: activity.rows.map((a) => ({
      id: a.id,
      action: a.action,
      actor: a.actor,
      detail: a.detail,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}

/**
 * Permanently deletes an article with its history (SRS 6: explicit confirmation and authorisation).
 * `confirmation` must be the article's permalink. A live or scheduled article leaves the site in
 * the same step. From the list, `returnTo` sends the owner back there with the outcome as a notice.
 */
export async function deleteArticleAction(id: number, confirmation: string, returnTo?: string): Promise<{ error: string }> {
  const user = await requireStudioUser('content.delete');
  const back = returnTo === undefined ? null : listUrl(returnTo);
  const fail = (error: string) => (back ? redirect(withNotice(back, error, 'error')) : { error });

  const row = Number.isInteger(id) && id > 0 ? await getPostById(id) : undefined;
  if (!row) return fail('This article no longer exists.');
  if (typeof confirmation !== 'string' || confirmation.trim() !== row.slug) {
    return fail('The permalink did not match, so nothing was deleted.');
  }

  const wasPublic = row.status === 'published' || row.status === 'scheduled';
  // A part leaving its series closes the gap it would leave in the reading order.
  if (row.seriesId !== null) removeFromSeries(id, row.seriesId);
  deleteArticle(id);
  recordActivity({
    actor: user.name,
    action: 'deleted',
    entityType: 'article',
    entityId: id,
    entityLabel: row.title || row.slug,
    detail: wasPublic ? `Was ${STATUS_LABELS[row.status].toLowerCase()} at /${row.slug}` : '',
  });
  if (wasPublic) revalidatePublicArticle(row.slug);
  revalidatePath('/admin/articles');
  const message = `Deleted “${row.title || row.slug}”${wasPublic ? ' and took it off the site' : ''}.`;
  redirect(withNotice(back ?? '/admin/articles', message));
}

// ---------------------------------------------------------------- list and creation actions (forms)

function listUrl(returnTo: FormDataEntryValue | null): string {
  const value = typeof returnTo === 'string' ? returnTo : '';
  return value.startsWith('/admin/articles') && !value.startsWith('//') ? value : '/admin/articles';
}

function withNotice(url: string, message: string, tone: 'ok' | 'error' = 'ok'): string {
  const u = new URL(url, 'http://studio.local');
  u.searchParams.set('notice', message);
  u.searchParams.set('tone', tone);
  return `${u.pathname}${u.search}`;
}

export async function createArticleAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser('articles.create');
  const settings = await getBlogSettings();
  const rawType = String(formData.get('contentType') ?? '');
  const contentType = (contentTypes as readonly string[]).includes(rawType)
    ? (rawType as ArticleDoc['contentType'])
    : settings.defaultContentType;
  const title = String(formData.get('title') ?? '').trim().slice(0, 250);

  let base = toSlug(title);
  if (!base || slugProblem(base)) base = `draft-${Date.now().toString(36)}`;
  let slug = base;
  for (let n = 2; await slugExists(slug); n++) slug = `${base}-${n}`;

  const categoryId =
    settings.defaultCategoryId !== null && (await getCategory(settings.defaultCategoryId)) ? settings.defaultCategoryId : null;
  const row = createArticle({
    ...EMPTY_DOC,
    title,
    slug,
    contentType,
    categoryId,
    content: formData.get('template') === 'blank' ? '' : templateHtml(contentType),
  });
  recordActivity({ actor: user.name, action: 'created', entityType: 'article', entityId: row.id, entityLabel: row.title || row.slug });
  redirect(`/admin/articles/${row.id}`);
}

export async function duplicateArticleAction(id: number): Promise<void> {
  const user = await requireStudioUser('articles.create');
  const copy = duplicateArticle(id);
  if (!copy) redirect(withNotice('/admin/articles', 'That article no longer exists.', 'error'));
  recordActivity({ actor: user.name, action: 'duplicated', entityType: 'article', entityId: copy.id, entityLabel: copy.title, detail: `From article ${id}` });
  redirect(`/admin/articles/${copy.id}`);
}

/** Row action from the list: runs an intent against the saved article and returns to the list. */
export async function quickTransitionAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser();
  const id = Number(formData.get('id'));
  const intent = String(formData.get('intent')) as WorkflowIntent;
  const back = listUrl(formData.get('returnTo'));
  const row = Number.isInteger(id) ? await getPostById(id) : undefined;
  if (!row) redirect(withNotice(back, 'That article no longer exists.', 'error'));
  const result = await performTransition(user, id, intent, { baseVersion: row.version });
  if (!result.ok) {
    const detail = result.reason === 'blocked' ? `${result.message} Open the article to clear them.` : result.message;
    redirect(withNotice(back, `“${row.title || row.slug}”: ${detail}`, 'error'));
  }
  redirect(withNotice(back, `“${row.title || row.slug}” is now ${STATUS_LABELS[result.status].toLowerCase()}.`));
}

export async function bulkArticlesAction(formData: FormData): Promise<void> {
  const user = await requireStudioUser();
  const back = listUrl(formData.get('returnTo'));
  const ids = formData
    .getAll('ids')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  if (!ids.length) redirect(withNotice(back, 'Select at least one article.', 'error'));

  const op = String(formData.get('op'));
  if (op === 'archive') {
    if (!can(user.role, 'articles.publish')) redirect(withNotice(back, 'You cannot archive articles.', 'error'));
    const { archived, skipped } = bulkArchive(ids, user.name);
    for (const row of archived) {
      recordActivity({ actor: user.name, action: 'archive', entityType: 'article', entityId: row.id, entityLabel: row.title, detail: 'Bulk archive' });
    }
    if (archived.length) revalidatePublicArticle(...archived.map((r) => r.slug));
    const skippedNote = skipped ? ` ${skipped} skipped: only published articles can be archived.` : '';
    redirect(withNotice(back, `Archived ${archived.length} ${archived.length === 1 ? 'article' : 'articles'}.${skippedNote}`, archived.length ? 'ok' : 'error'));
  }
  if (op === 'category') {
    const raw = String(formData.get('categoryId') ?? '');
    const categoryId = raw === 'none' ? null : Number(raw);
    if (categoryId !== null && (!Number.isInteger(categoryId) || !(await getCategory(categoryId)))) {
      redirect(withNotice(back, 'Choose a category to assign.', 'error'));
    }
    const changed = bulkSetCategory(ids, categoryId);
    recordActivity({ actor: user.name, action: 'categorised', entityType: 'article', entityLabel: `${changed} articles`, detail: categoryId === null ? 'Removed category' : `Category ${categoryId}` });
    redirect(withNotice(back, `Updated the category on ${changed} ${changed === 1 ? 'article' : 'articles'}.`));
  }
  redirect(withNotice(back, 'Choose a bulk action.', 'error'));
}
