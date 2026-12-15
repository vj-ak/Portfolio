import 'server-only';
import { and, asc, count, desc, eq, gte, inArray, isNull, lt, lte, ne, notInArray, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { categories, posts, postStatuses, type ContentType, type PostRow, type PostStatus } from '@/lib/db/schema';
import { readBlogSettingsNow } from '@/lib/blog-settings';
import type { ArticleDoc } from '@/lib/post-types';
import type { Post } from '@/lib/types';
import { computeMetrics } from '@/lib/studio/metrics';
import { addRedirect, clearRedirect } from './redirects';
import { recordRevision, secondsSinceLastRevision } from './revisions';
import { placeInSeries } from './series';

/** Draft autosaves keep a revision at most this often, so history stays useful but not noisy. */
const CHECKPOINT_SECONDS = 10 * 60;

function formatDisplayDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function toPublicPost(row: PostRow): Post {
  const when = row.publishedAt ?? row.createdAt;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    excerpt: row.excerpt,
    date: formatDisplayDate(when),
    isoDate: when.toISOString(),
    tags: row.tags ?? [],
    image: row.image,
    content: row.content,
    pinned: row.pinned,
    updatedDate: formatDisplayDate(row.updatedAt),
    updatedIso: row.updatedAt.toISOString(),
    readingTime: row.readingTime,
    wordCount: row.wordCount,
    contentType: row.contentType,
    difficulty: row.difficulty ?? null,
    language: row.language,
    references: row.references ?? [],
    seriesId: row.seriesId ?? null,
    seriesPosition: row.seriesPosition ?? null,
    seo: {
      title: row.seoTitle ?? '',
      description: row.seoDescription ?? '',
      ogTitle: row.ogTitle ?? '',
      ogDescription: row.ogDescription ?? '',
      ogImage: row.ogImage ?? '',
      canonicalUrl: row.canonicalUrl ?? '',
      noIndex: row.noIndex,
      noFollow: row.noFollow,
      twitterCard: row.twitterCard,
    },
  };
}

// ---------------------------------------------------------------- public reads (published only)

export async function getPublishedPosts(): Promise<Post[]> {
  return db
    .select()
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.pinned), desc(posts.publishedAt))
    .all()
    .map(toPublicPost);
}

export async function getPublishedPost(slug: string): Promise<Post | undefined> {
  const row = db.select().from(posts).where(and(eq(posts.slug, slug), eq(posts.status, 'published'))).get();
  return row ? toPublicPost(row) : undefined;
}

/** Any status; only for authenticated previews. */
export async function getAnyPostBySlug(slug: string): Promise<Post | undefined> {
  const row = db.select().from(posts).where(eq(posts.slug, slug)).get();
  return row ? toPublicPost(row) : undefined;
}

export async function listPublishedSlugs(): Promise<Set<string>> {
  return new Set(
    db.select({ slug: posts.slug }).from(posts).where(eq(posts.status, 'published')).all().map((r) => r.slug),
  );
}

// ---------------------------------------------------------------- Studio reads

export async function getPostById(id: number): Promise<PostRow | undefined> {
  return db.select().from(posts).where(eq(posts.id, id)).get();
}

export async function slugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).get();
  return Boolean(row && row.id !== exceptId);
}

export async function countByStatus(): Promise<Record<PostStatus, number>> {
  const counts = Object.fromEntries(postStatuses.map((s) => [s, 0])) as Record<PostStatus, number>;
  for (const r of db.select({ status: posts.status, n: count() }).from(posts).groupBy(posts.status).all()) {
    counts[r.status] = r.n;
  }
  return counts;
}

export type ArticleSort = 'updated' | 'created' | 'published' | 'title';
export type ArticleStatusFilter = PostStatus | 'review';

export type ArticleQuery = {
  q?: string;
  status?: ArticleStatusFilter;
  categoryId?: number | 'none';
  contentType?: ContentType;
  /** Updated within this many days. */
  updatedWithin?: number;
  sort?: ArticleSort;
  dir?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
};

const listColumns = {
  id: posts.id,
  title: posts.title,
  slug: posts.slug,
  status: posts.status,
  contentType: posts.contentType,
  categoryId: posts.categoryId,
  categoryName: categories.name,
  seriesId: posts.seriesId,
  pinned: posts.pinned,
  wordCount: posts.wordCount,
  readingTime: posts.readingTime,
  image: posts.image,
  createdAt: posts.createdAt,
  updatedAt: posts.updatedAt,
  publishedAt: posts.publishedAt,
  scheduledFor: posts.scheduledFor,
};

export type ArticleListRow = {
  id: number;
  title: string;
  slug: string;
  status: PostStatus;
  contentType: ContentType;
  categoryId: number | null;
  categoryName: string | null;
  seriesId: number | null;
  pinned: boolean;
  wordCount: number;
  readingTime: number;
  image: string;
  createdAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  scheduledFor: Date | null;
};

function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

function articleWhere(query: ArticleQuery): SQL | undefined {
  const conditions: SQL[] = [];
  const q = query.q?.trim();
  if (q) {
    const p = likePattern(q);
    conditions.push(
      sql`(${posts.title} LIKE ${p} ESCAPE '\\' OR ${posts.slug} LIKE ${p} ESCAPE '\\' OR ${posts.excerpt} LIKE ${p} ESCAPE '\\' OR ${posts.content} LIKE ${p} ESCAPE '\\')`,
    );
  }
  if (query.status === 'review') conditions.push(inArray(posts.status, ['in_review', 'changes_requested']));
  else if (query.status) conditions.push(eq(posts.status, query.status));
  if (query.categoryId === 'none') conditions.push(isNull(posts.categoryId));
  else if (typeof query.categoryId === 'number') conditions.push(eq(posts.categoryId, query.categoryId));
  if (query.contentType) conditions.push(eq(posts.contentType, query.contentType));
  if (query.updatedWithin && query.updatedWithin > 0) {
    conditions.push(gte(posts.updatedAt, new Date(Date.now() - query.updatedWithin * 86_400_000)));
  }
  return conditions.length ? and(...conditions) : undefined;
}

/** Search, filter, sort and paginate articles for the Studio list (SRS 6.2). */
export async function listArticles(
  query: ArticleQuery,
): Promise<{ rows: ArticleListRow[]; total: number; page: number; pageSize: number }> {
  const where = articleWhere(query);
  const pageSize = query.pageSize ?? 20;
  const total = db.select({ n: count() }).from(posts).where(where).get()?.n ?? 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, query.page ?? 1), pages);
  const column = {
    updated: posts.updatedAt,
    created: posts.createdAt,
    published: posts.publishedAt,
    title: sql`lower(${posts.title})`,
  }[query.sort ?? 'updated'];
  const rows = db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(where)
    .orderBy(query.dir === 'asc' ? asc(column) : desc(column), desc(posts.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize)
    .all();
  return { rows, total, page, pageSize };
}

export async function listRecentlyUpdated(limit = 5): Promise<ArticleListRow[]> {
  return db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(ne(posts.status, 'archived'))
    .orderBy(desc(posts.updatedAt))
    .limit(limit)
    .all();
}

export async function listRecentlyPublished(limit = 5): Promise<ArticleListRow[]> {
  return db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt))
    .limit(limit)
    .all();
}

export async function listScheduled(): Promise<ArticleListRow[]> {
  return db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(eq(posts.status, 'scheduled'))
    .orderBy(asc(posts.scheduledFor))
    .all();
}

/** The article most recently worked on that is not yet public, for "Continue editing". */
export async function latestUnpublished(): Promise<ArticleListRow | undefined> {
  return db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(notInArray(posts.status, ['published', 'archived', 'scheduled']))
    .orderBy(desc(posts.updatedAt))
    .limit(1)
    .get();
}

/** Scheduled and published articles whose date falls in [from, to), for the calendar. */
export async function listCalendar(from: Date, to: Date): Promise<ArticleListRow[]> {
  return db
    .select(listColumns)
    .from(posts)
    .leftJoin(categories, eq(categories.id, posts.categoryId))
    .where(
      or(
        and(eq(posts.status, 'scheduled'), gte(posts.scheduledFor, from), lt(posts.scheduledFor, to)),
        and(eq(posts.status, 'published'), gte(posts.publishedAt, from), lt(posts.publishedAt, to)),
      ),
    )
    .orderBy(asc(sql`coalesce(${posts.scheduledFor}, ${posts.publishedAt})`))
    .all();
}

/** Every article that can still be published or is live, for Desk-level checks. */
export async function listArticlesForChecks(): Promise<PostRow[]> {
  return db.select().from(posts).where(ne(posts.status, 'archived')).orderBy(desc(posts.updatedAt)).all();
}

export async function listPostsByIds(ids: number[]): Promise<PostRow[]> {
  return ids.length ? db.select().from(posts).where(inArray(posts.id, ids)).all() : [];
}

// ---------------------------------------------------------------- documents

export function docFromRow(row: PostRow): ArticleDoc {
  return {
    title: row.title,
    subtitle: row.subtitle,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    image: row.image,
    tags: row.tags ?? [],
    categoryId: row.categoryId ?? null,
    seriesId: row.seriesId ?? null,
    seriesPosition: row.seriesPosition ?? null,
    contentType: row.contentType,
    difficulty: row.difficulty ?? null,
    language: row.language,
    pinned: row.pinned,
    references: row.references ?? [],
    seoTitle: row.seoTitle ?? '',
    seoDescription: row.seoDescription ?? '',
    focusKeyword: row.focusKeyword ?? '',
    secondaryKeywords: row.secondaryKeywords ?? [],
    canonicalUrl: row.canonicalUrl ?? '',
    noIndex: row.noIndex,
    noFollow: row.noFollow,
    ogTitle: row.ogTitle ?? '',
    ogDescription: row.ogDescription ?? '',
    ogImage: row.ogImage ?? '',
    twitterCard: row.twitterCard,
  };
}

const nullIfEmpty = (v: string): string | null => (v.trim() ? v.trim() : null);

function columnsFromDoc(doc: ArticleDoc, readingSpeed: number) {
  const metrics = computeMetrics(doc.content, readingSpeed);
  return {
    title: doc.title,
    subtitle: doc.subtitle,
    slug: doc.slug,
    excerpt: doc.excerpt,
    content: doc.content,
    image: doc.image,
    tags: doc.tags,
    categoryId: doc.categoryId,
    contentType: doc.contentType,
    difficulty: doc.difficulty,
    language: doc.language,
    pinned: doc.pinned,
    references: doc.references,
    seoTitle: nullIfEmpty(doc.seoTitle),
    seoDescription: nullIfEmpty(doc.seoDescription),
    focusKeyword: nullIfEmpty(doc.focusKeyword),
    secondaryKeywords: doc.secondaryKeywords,
    canonicalUrl: nullIfEmpty(doc.canonicalUrl),
    noIndex: doc.noIndex,
    noFollow: doc.noFollow,
    ogTitle: nullIfEmpty(doc.ogTitle),
    ogDescription: nullIfEmpty(doc.ogDescription),
    ogImage: nullIfEmpty(doc.ogImage),
    twitterCard: doc.twitterCard,
    wordCount: metrics.words,
    readingTime: metrics.readingTime,
  };
}

// ---------------------------------------------------------------- writes

export function createArticle(doc: ArticleDoc): PostRow {
  const settings = readBlogSettingsNow();
  return db.transaction((tx) => {
    const row = tx
      .insert(posts)
      .values({ ...columnsFromDoc(doc, settings.readingSpeed), status: 'draft', publishedAt: null, version: 1 })
      .returning()
      .get();
    clearRedirect(tx, row.slug);
    if (doc.seriesId === null) return row;
    const placement = placeInSeries(tx, row.id, doc.seriesId, doc.seriesPosition);
    return tx.update(posts).set(placement).where(eq(posts.id, row.id)).returning().get();
  });
}

export type ConflictInfo = { version: number; updatedAt: Date };

export type SaveOutcome =
  | { ok: true; row: PostRow; previousSlug: string }
  | { ok: false; reason: 'not_found' }
  | { ok: false; reason: 'slug_taken' }
  | ({ ok: false; reason: 'conflict' } & ConflictInfo);

export type SaveOptions = {
  actor: string;
  /** `checkpoint` keeps a revision only when the last one is old (draft autosaves). */
  revision: 'always' | 'checkpoint' | 'never';
  label?: string;
  summary?: string;
};

/**
 * Writes the document only if the article is still at `baseVersion` (SRS 7.6): a newer save is
 * never silently overwritten. A published article that changes slug keeps a redirect.
 */
export function saveArticle(id: number, doc: ArticleDoc, baseVersion: number, options: SaveOptions): SaveOutcome {
  const settings = readBlogSettingsNow();
  return db.transaction((tx): SaveOutcome => {
    const existing = tx.select().from(posts).where(eq(posts.id, id)).get();
    if (!existing) return { ok: false, reason: 'not_found' };
    if (existing.version !== baseVersion) {
      return { ok: false, reason: 'conflict', version: existing.version, updatedAt: existing.updatedAt };
    }
    if (tx.select({ id: posts.id }).from(posts).where(and(eq(posts.slug, doc.slug), ne(posts.id, id))).get()) {
      return { ok: false, reason: 'slug_taken' };
    }

    const keepRevision =
      options.revision === 'always' ||
      (options.revision === 'checkpoint' && (secondsSinceLastRevision(tx, id) ?? Infinity) >= CHECKPOINT_SECONDS);
    if (keepRevision) {
      recordRevision(tx, existing, {
        label: options.label ?? 'Saved',
        summary: options.summary,
        actor: options.actor,
        limit: settings.revisionLimit,
      });
    }

    const placement = placeInSeries(tx, id, doc.seriesId, doc.seriesPosition);
    const row = tx
      .update(posts)
      .set({
        ...columnsFromDoc(doc, settings.readingSpeed),
        ...placement,
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(and(eq(posts.id, id), eq(posts.version, baseVersion)))
      .returning()
      .get();

    if (existing.slug !== doc.slug) {
      if (existing.status === 'published') addRedirect(tx, existing.slug, id);
      clearRedirect(tx, doc.slug);
    }
    return { ok: true, row, previousSlug: existing.slug };
  });
}

export type TransitionOutcome =
  | { ok: true; row: PostRow; from: PostStatus }
  | { ok: false; reason: 'not_found' }
  | ({ ok: false; reason: 'conflict' } & ConflictInfo);

/**
 * Moves an article to `to`, keeping a revision of the state it leaves. The caller has already
 * validated the transition chain and run the publishing checks.
 */
export function transitionArticle(
  id: number,
  to: PostStatus,
  options: { baseVersion: number; actor: string; label: string; scheduledFor?: Date | null; reviewNote?: string },
): TransitionOutcome {
  const settings = readBlogSettingsNow();
  return db.transaction((tx): TransitionOutcome => {
    const existing = tx.select().from(posts).where(eq(posts.id, id)).get();
    if (!existing) return { ok: false, reason: 'not_found' };
    if (existing.version !== options.baseVersion) {
      return { ok: false, reason: 'conflict', version: existing.version, updatedAt: existing.updatedAt };
    }
    recordRevision(tx, existing, { label: options.label, actor: options.actor, limit: settings.revisionLimit });

    const now = new Date();
    const patch: Partial<typeof posts.$inferInsert> = { status: to, version: existing.version + 1, updatedAt: now };
    if (to === 'published') {
      patch.publishedAt = existing.publishedAt ?? now;
      patch.scheduledFor = null;
    } else if (to === 'scheduled') {
      patch.scheduledFor = options.scheduledFor ?? null;
    } else if (to === 'draft') {
      patch.scheduledFor = null;
    }
    if (to === 'changes_requested') patch.reviewNote = (options.reviewNote ?? '').slice(0, 2000);
    if (to === 'in_review' || to === 'ready' || to === 'published' || to === 'scheduled') patch.reviewNote = '';

    const row = tx.update(posts).set(patch).where(eq(posts.id, id)).returning().get();
    return { ok: true, row, from: existing.status };
  });
}

export function deleteArticle(id: number): PostRow | undefined {
  return db.delete(posts).where(eq(posts.id, id)).returning().get();
}

export function duplicateArticle(id: number): PostRow | undefined {
  const src = db.select().from(posts).where(eq(posts.id, id)).get();
  if (!src) return undefined;
  const base = `${src.slug}-copy`.slice(0, 110);
  let slug = base;
  for (let n = 2; db.select({ id: posts.id }).from(posts).where(eq(posts.slug, slug)).get(); n++) slug = `${base}-${n}`;
  return createArticle({
    ...docFromRow(src),
    title: `${src.title} (copy)`,
    slug,
    pinned: false,
    seriesId: null,
    seriesPosition: null,
  });
}

/** Archives the published articles among `ids`; other statuses cannot move to Archived. */
export function bulkArchive(ids: number[], actor: string): { archived: PostRow[]; skipped: number } {
  const settings = readBlogSettingsNow();
  return db.transaction((tx) => {
    const rows = ids.length ? tx.select().from(posts).where(inArray(posts.id, ids)).all() : [];
    const archived: PostRow[] = [];
    for (const row of rows) {
      if (row.status !== 'published') continue;
      recordRevision(tx, row, { label: 'Before archiving', actor, limit: settings.revisionLimit });
      archived.push(
        tx
          .update(posts)
          .set({ status: 'archived', version: row.version + 1, updatedAt: new Date() })
          .where(eq(posts.id, row.id))
          .returning()
          .get(),
      );
    }
    return { archived, skipped: ids.length - archived.length };
  });
}

export function bulkSetCategory(ids: number[], categoryId: number | null): number {
  if (!ids.length) return 0;
  return db
    .update(posts)
    .set({ categoryId, version: sql`${posts.version} + 1`, updatedAt: new Date() })
    .where(inArray(posts.id, ids))
    .run().changes;
}

/** Publishes scheduled articles whose time has come (SRS 11.3.10); returns what it published. */
export function publishDueScheduledPosts(): PostRow[] {
  const now = new Date();
  return db.transaction((tx) => {
    const due = tx
      .select()
      .from(posts)
      .where(and(eq(posts.status, 'scheduled'), lte(posts.scheduledFor, now)))
      .all();
    return due.map((p) =>
      tx
        .update(posts)
        .set({
          status: 'published',
          publishedAt: p.publishedAt ?? p.scheduledFor ?? now,
          scheduledFor: null,
          version: p.version + 1,
          updatedAt: now,
        })
        .where(eq(posts.id, p.id))
        .returning()
        .get(),
    );
  });
}
