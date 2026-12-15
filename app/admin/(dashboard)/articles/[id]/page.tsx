import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { getBlogSettings } from '@/lib/blog-settings';
import { getSettings } from '@/lib/settings';
import type { CategoryRow } from '@/lib/db/schema';
import { docFromRow, getPostById, listPublishedSlugs } from '@/lib/repositories/posts';
import { listCategories } from '@/lib/repositories/categories';
import { listSeries } from '@/lib/repositories/series';
import { listMedia } from '@/lib/repositories/media';
import { listTagCounts } from '@/lib/repositories/tags';
import { getAutosave } from '@/lib/repositories/autosaves';
import { listRevisions } from '@/lib/repositories/revisions';
import { listActivity } from '@/lib/repositories/activity';
import { listRedirectsForPost } from '@/lib/repositories/redirects';
import { docFromSnapshot, sameDoc } from '@/lib/studio/article';
import { isPublicBound } from '@/lib/studio/workflow';
import type { ArticleState } from '@/lib/studio/editor-types';
import { ArticleEditor, type ArticleEditorProps } from '@/components/studio/editor/ArticleEditor';
import type { CategoryOption } from '@/components/studio/editor/MarginPanels';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const id = parseId((await params).id);
  const row = id ? await getPostById(id) : undefined;
  return { title: row ? row.title || 'Untitled' : 'Article' };
}

/** Categories in tree order, children indented under their parents. */
function categoryOptions(rows: CategoryRow[]): CategoryOption[] {
  const byParent = new Map<number | null, CategoryRow[]>();
  for (const row of rows) {
    const parent = row.parentId !== null && rows.some((r) => r.id === row.parentId) ? row.parentId : null;
    byParent.set(parent, [...(byParent.get(parent) ?? []), row]);
  }
  const out: CategoryOption[] = [];
  const seen = new Set<number>();
  const walk = (parent: number | null, depth: number) => {
    const children = [...(byParent.get(parent) ?? [])].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
    for (const c of children) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      out.push({ id: c.id, label: `${'— '.repeat(depth)}${c.name}${c.isActive ? '' : ' (inactive)'}` });
      walk(c.id, depth + 1);
    }
  };
  walk(null, 0);
  for (const c of rows) if (!seen.has(c.id)) out.push({ id: c.id, label: c.name });
  return out;
}

export default async function ArticleEditorPage({ params }: Params) {
  const id = parseId((await params).id);
  if (!id) notFound();
  const user = await requireStudioUser('articles.edit');
  const row = await getPostById(id);
  if (!row) notFound();

  const [settings, site, categories, series, media, tags, publishedSlugs, autosave, revisions, activity, redirects] =
    await Promise.all([
      getBlogSettings(),
      getSettings(),
      listCategories(),
      listSeries(),
      listMedia(),
      listTagCounts(),
      listPublishedSlugs(),
      getAutosave(id),
      listRevisions(id),
      listActivity({ entityType: 'article', entityId: id, pageSize: 20 }),
      listRedirectsForPost(id),
    ]);

  const rowDoc = docFromRow(row);
  let initialDoc = rowDoc;
  let unapplied = false;
  let keptAside: ArticleEditorProps['keptAside'] = null;
  if (autosave) {
    const held = docFromSnapshot(autosave.snapshot);
    if (!sameDoc(held, rowDoc)) {
      // Held edits open in the manuscript only while they still belong to the live article.
      if (!autosave.legacy && isPublicBound(row.status) && autosave.updatedAt >= row.updatedAt) {
        initialDoc = held;
        unapplied = true;
      } else {
        keptAside = { doc: held, savedAt: autosave.updatedAt.toISOString() };
      }
    }
  }

  const state: ArticleState = {
    status: row.status,
    version: row.version,
    slug: row.slug,
    publishedAt: row.publishedAt?.toISOString() ?? null,
    scheduledFor: row.scheduledFor?.toISOString() ?? null,
    reviewNote: row.reviewNote,
    words: row.wordCount,
    readingTime: row.readingTime,
    savedAt: (unapplied && autosave ? autosave.updatedAt : row.updatedAt).toISOString(),
  };

  return (
    <ArticleEditor
      key={id}
      id={id}
      role={user.role}
      siteUrl={site.url}
      initialDoc={initialDoc}
      rowDoc={rowDoc}
      initialState={state}
      unapplied={unapplied}
      keptAside={keptAside}
      categories={categoryOptions(categories)}
      series={series.map((s) => ({ id: s.id, name: s.name, parts: s.articles }))}
      media={media
        .filter((m) => m.mime.startsWith('image/'))
        .map((m) => ({ filename: m.filename, originalName: m.originalName, alt: m.alt }))}
      tagSuggestions={tags.map((t) => t.tag)}
      publishedSlugs={[...publishedSlugs]}
      redirects={redirects}
      revisions={revisions.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))}
      activity={activity.rows.map((a) => ({
        id: a.id,
        action: a.action,
        actor: a.actor,
        detail: a.detail,
        createdAt: a.createdAt.toISOString(),
      }))}
      settings={{
        autosaveDelayMs: settings.autosaveDelayMs,
        readingSpeed: settings.readingSpeed,
        requireCover: settings.requireCover,
        requireExcerpt: settings.requireExcerpt,
      }}
    />
  );
}
