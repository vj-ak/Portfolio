import 'server-only';
import { and, asc, count, eq, max, ne, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { posts, series, type SeriesRow } from '@/lib/db/schema';

type Tx = Pick<typeof db, 'select' | 'update'>;

export type SeriesInput = {
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  isPublished: boolean;
};

export type SeriesSummary = SeriesRow & { articles: number; published: number };

export async function listSeries(): Promise<SeriesSummary[]> {
  const rows = db.select().from(series).orderBy(asc(series.name)).all();
  const counts = db
    .select({
      seriesId: posts.seriesId,
      articles: count(),
      published: sql<number>`sum(case when ${posts.status} = 'published' then 1 else 0 end)`,
    })
    .from(posts)
    .where(sql`${posts.seriesId} is not null`)
    .groupBy(posts.seriesId)
    .all();
  const bySeries = new Map(counts.map((c) => [c.seriesId, c]));
  return rows.map((s) => ({
    ...s,
    articles: bySeries.get(s.id)?.articles ?? 0,
    published: Number(bySeries.get(s.id)?.published ?? 0),
  }));
}

export async function getSeries(id: number): Promise<SeriesRow | undefined> {
  return db.select().from(series).where(eq(series.id, id)).get();
}

export async function seriesSlugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: series.id }).from(series).where(eq(series.slug, slug)).get();
  return Boolean(row && row.id !== exceptId);
}

export async function createSeries(input: SeriesInput): Promise<SeriesRow> {
  return db.insert(series).values(input).returning().get();
}

export async function updateSeries(id: number, input: SeriesInput): Promise<SeriesRow | undefined> {
  return db.update(series).set({ ...input, updatedAt: new Date() }).where(eq(series.id, id)).returning().get();
}

export async function deleteSeries(id: number): Promise<void> {
  db.transaction((tx) => {
    tx.update(posts).set({ seriesId: null, seriesPosition: null }).where(eq(posts.seriesId, id)).run();
    tx.delete(series).where(eq(series.id, id)).run();
  });
}

export type SeriesPart = {
  id: number;
  title: string;
  slug: string;
  status: (typeof posts.$inferSelect)['status'];
  position: number | null;
};

export async function listSeriesParts(seriesId: number): Promise<SeriesPart[]> {
  return db
    .select({ id: posts.id, title: posts.title, slug: posts.slug, status: posts.status, position: posts.seriesPosition })
    .from(posts)
    .where(eq(posts.seriesId, seriesId))
    .orderBy(asc(posts.seriesPosition), asc(posts.id))
    .all();
}

/** Renumbers a series' parts 1..n in the given order; ids outside the series are ignored. */
export function reorderSeries(seriesId: number, orderedPostIds: number[]): void {
  db.transaction((tx) => {
    const members = new Set(
      tx.select({ id: posts.id }).from(posts).where(eq(posts.seriesId, seriesId)).all().map((r) => r.id),
    );
    const ordered = orderedPostIds.filter((id) => members.has(id));
    for (const id of members) if (!ordered.includes(id)) ordered.push(id);
    // Clear positions first so the unique (series, position) index never sees a transient clash.
    tx.update(posts).set({ seriesPosition: null }).where(eq(posts.seriesId, seriesId)).run();
    ordered.forEach((id, index) => {
      tx.update(posts).set({ seriesPosition: index + 1 }).where(eq(posts.id, id)).run();
    });
  });
}

/**
 * Places an article in a series at a position, inside the caller's transaction. An article
 * already at that position takes the moving article's old place, or the end of the series.
 */
export function placeInSeries(
  tx: Tx,
  postId: number,
  seriesId: number | null,
  requested: number | null,
): { seriesId: number | null; seriesPosition: number | null } {
  if (seriesId === null) return { seriesId: null, seriesPosition: null };

  const current = tx
    .select({ seriesId: posts.seriesId, position: posts.seriesPosition })
    .from(posts)
    .where(eq(posts.id, postId))
    .get();
  const previousPosition = current?.seriesId === seriesId ? current.position : null;
  const last =
    tx
      .select({ n: max(posts.seriesPosition) })
      .from(posts)
      .where(and(eq(posts.seriesId, seriesId), ne(posts.id, postId)))
      .get()?.n ?? 0;
  const position = requested && requested > 0 ? requested : (previousPosition ?? last + 1);

  tx.update(posts).set({ seriesPosition: null }).where(eq(posts.id, postId)).run();
  const occupant = tx
    .select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.seriesId, seriesId), eq(posts.seriesPosition, position), ne(posts.id, postId)))
    .get();
  if (occupant) {
    const freed = previousPosition && previousPosition !== position ? previousPosition : last + 1;
    tx.update(posts).set({ seriesPosition: freed }).where(eq(posts.id, occupant.id)).run();
  }
  return { seriesId, seriesPosition: position };
}

export type PublicSeries = {
  name: string;
  slug: string;
  description: string;
  parts: { title: string; slug: string; position: number }[];
};

/** A published series with its published parts in order, for public pages. */
export async function getPublicSeries(where: { id: number } | { slug: string }): Promise<PublicSeries | null> {
  const row = db
    .select()
    .from(series)
    .where('id' in where ? eq(series.id, where.id) : eq(series.slug, where.slug))
    .get();
  if (!row || !row.isPublished) return null;
  const parts = db
    .select({ title: posts.title, slug: posts.slug, position: posts.seriesPosition })
    .from(posts)
    .where(and(eq(posts.seriesId, row.id), eq(posts.status, 'published')))
    .orderBy(asc(posts.seriesPosition), asc(posts.id))
    .all()
    .map((p, index) => ({ title: p.title, slug: p.slug, position: p.position ?? index + 1 }));
  return { name: row.name, slug: row.slug, description: row.description, parts };
}

export async function listPublishedSeries(): Promise<SeriesRow[]> {
  return db.select().from(series).where(eq(series.isPublished, true)).orderBy(asc(series.name)).all();
}

// ---------------------------------------------------------------- Studio series management
// Every write below that moves an article bumps its version and updated time, so an editor
// holding the old series position meets a conflict instead of silently writing it back.

type PostRecord = typeof posts.$inferSelect;

export type SeriesCandidate = Pick<PostRecord, 'id' | 'title' | 'slug' | 'status'>;

/** Articles that belong to no series, for a series' "Add an article" control. */
export async function listArticlesWithoutSeries(): Promise<SeriesCandidate[]> {
  return db
    .select({ id: posts.id, title: posts.title, slug: posts.slug, status: posts.status })
    .from(posts)
    .where(sql`${posts.seriesId} is null`)
    .orderBy(sql`lower(${posts.title})`, asc(posts.id))
    .all();
}

function touchSeries(tx: Pick<typeof db, 'update'>, seriesId: number, at: Date): void {
  tx.update(series).set({ updatedAt: at }).where(eq(series.id, seriesId)).run();
}

/**
 * Numbers a series' parts 1..n in `order`; parts missing from it follow in their current order
 * and ids outside the series are ignored. Returns how many parts changed position.
 */
function renumberParts(tx: Tx, seriesId: number, order: number[], at: Date): number {
  const members = tx
    .select({ id: posts.id, position: posts.seriesPosition })
    .from(posts)
    .where(eq(posts.seriesId, seriesId))
    .orderBy(asc(posts.seriesPosition), asc(posts.id))
    .all();
  const previous = new Map(members.map((m) => [m.id, m.position]));
  const ordered = order.filter((id, index) => previous.has(id) && order.indexOf(id) === index);
  for (const m of members) if (!ordered.includes(m.id)) ordered.push(m.id);

  // Clear positions first so the unique (series, position) index never sees a transient clash.
  tx.update(posts).set({ seriesPosition: null }).where(eq(posts.seriesId, seriesId)).run();
  let moved = 0;
  ordered.forEach((id, index) => {
    const position = index + 1;
    if (previous.get(id) === position) {
      tx.update(posts).set({ seriesPosition: position }).where(eq(posts.id, id)).run();
      return;
    }
    moved++;
    tx.update(posts)
      .set({ seriesPosition: position, version: sql`${posts.version} + 1`, updatedAt: at })
      .where(eq(posts.id, id))
      .run();
  });
  return moved;
}

/** Puts a series' parts in the given order as one write. Returns how many parts moved. */
export function reorderSeriesParts(seriesId: number, orderedPostIds: number[]): number {
  return db.transaction((tx) => {
    const at = new Date();
    const moved = renumberParts(tx, seriesId, orderedPostIds, at);
    if (moved) touchSeries(tx, seriesId, at);
    return moved;
  });
}

export type AddToSeriesOutcome =
  | { ok: true; row: PostRecord }
  | { ok: false; reason: 'not_found' | 'no_series' }
  | { ok: false; reason: 'in_series'; seriesId: number };

/** Adds an article that is in no series as the last part of a series. */
export function addToSeries(postId: number, seriesId: number): AddToSeriesOutcome {
  return db.transaction((tx): AddToSeriesOutcome => {
    const post = tx.select({ seriesId: posts.seriesId }).from(posts).where(eq(posts.id, postId)).get();
    if (!post) return { ok: false, reason: 'not_found' };
    if (post.seriesId !== null) return { ok: false, reason: 'in_series', seriesId: post.seriesId };
    if (!tx.select({ id: series.id }).from(series).where(eq(series.id, seriesId)).get()) {
      return { ok: false, reason: 'no_series' };
    }
    const at = new Date();
    const placement = placeInSeries(tx, postId, seriesId, null);
    const row = tx
      .update(posts)
      .set({ ...placement, version: sql`${posts.version} + 1`, updatedAt: at })
      .where(eq(posts.id, postId))
      .returning()
      .get();
    touchSeries(tx, seriesId, at);
    return { ok: true, row };
  });
}

/**
 * Takes an article out of a series and closes the gap it leaves; the article itself stays.
 * Returns the updated article, or undefined when it was not a part of that series.
 */
export function removeFromSeries(postId: number, seriesId: number): PostRecord | undefined {
  return db.transaction((tx) => {
    const post = tx.select({ seriesId: posts.seriesId }).from(posts).where(eq(posts.id, postId)).get();
    if (!post || post.seriesId !== seriesId) return undefined;
    const at = new Date();
    const row = tx
      .update(posts)
      .set({ seriesId: null, seriesPosition: null, version: sql`${posts.version} + 1`, updatedAt: at })
      .where(eq(posts.id, postId))
      .returning()
      .get();
    renumberParts(tx, seriesId, [], at);
    touchSeries(tx, seriesId, at);
    return row;
  });
}
