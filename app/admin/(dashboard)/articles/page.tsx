import Link from 'next/link';
import Form from 'next/form';
import { FiArchive, FiArrowDown, FiArrowUp, FiCopy, FiEdit3, FiEye, FiEyeOff, FiPlus, FiRotateCcw, FiSend, FiStar } from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { countByStatus, listArticles, listPostsByIds, type ArticleQuery, type ArticleSort } from '@/lib/repositories/posts';
import { listCategories } from '@/lib/repositories/categories';
import { getBlogSettings } from '@/lib/blog-settings';
import { loadCheckContext, proofSummary } from '@/lib/studio/proofs';
import { CONTENT_TYPE_LABELS } from '@/lib/studio/content-types';
import { contentTypes, postStatuses, type ContentType, type PostStatus } from '@/lib/studio/enums';
import { can, type WorkflowIntent } from '@/lib/studio/workflow';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { BulkBar } from '@/components/studio/BulkBar';
import { DeleteArticleButton } from '@/components/studio/DeleteArticleButton';
import { FilterDisclosure } from '@/components/studio/FilterDisclosure';
import { PendingSubmit } from '@/components/studio/PendingSubmit';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import {
  EmptyState,
  Notice,
  PageHeader,
  ProofMarks,
  StatusChip,
  buttonClass,
  formatDate,
  inputClass,
  labelText,
  ledgerCell,
  ledgerHead,
  relativeTime,
  selectClass,
} from '@/components/studio/ui';
import { cn } from '@/lib/utils';
import { bulkArticlesAction, duplicateArticleAction, quickTransitionAction } from './actions';

export const metadata = { title: 'Articles' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

const TABS: { key: string; label: string }[] = [
  { key: '', label: 'All' },
  { key: 'draft', label: 'Drafts' },
  { key: 'review', label: 'In review' },
  { key: 'ready', label: 'Ready' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'published', label: 'Published' },
  { key: 'archived', label: 'Archived' },
];

const SORTS: { key: ArticleSort; label: string }[] = [
  { key: 'updated', label: 'Last updated' },
  { key: 'created', label: 'Date created' },
  { key: 'published', label: 'Date published' },
  { key: 'title', label: 'Title' },
];

const QUICK: Partial<Record<PostStatus, { intent: WorkflowIntent; label: string; icon: IconType }[]>> = {
  draft: [{ intent: 'publish', label: 'Publish', icon: FiSend }],
  in_review: [{ intent: 'publish', label: 'Publish', icon: FiSend }],
  ready: [{ intent: 'publish', label: 'Publish', icon: FiSend }],
  scheduled: [{ intent: 'unschedule', label: 'Unschedule', icon: FiRotateCcw }],
  published: [
    { intent: 'unpublish', label: 'Unpublish', icon: FiEyeOff },
    { intent: 'archive', label: 'Archive', icon: FiArchive },
  ],
  archived: [{ intent: 'restore', label: 'Restore to draft', icon: FiRotateCcw }],
};

const QUICK_MESSAGES: Partial<Record<WorkflowIntent, string>> = {
  publish: 'It goes live at once if it passes its checks. Blocking proof marks stop it.',
  unschedule: 'It returns to draft and will not publish at its scheduled time.',
  unpublish: 'It leaves the public site and returns to draft. Its address stops working until you publish again.',
  archive: 'It leaves the public site but is kept, with its history, for restoring later.',
  restore: 'It returns to draft so you can edit and publish it again.',
};

function parseQuery(params: Params, pageSize: number): ArticleQuery {
  const status = first(params.status);
  const category = first(params.category);
  const type = first(params.type);
  const updated = Number(first(params.updated));
  const sort = first(params.sort) as ArticleSort;
  const dir = first(params.dir);
  return {
    q: first(params.q).slice(0, 120) || undefined,
    status: status === 'review' || (postStatuses as readonly string[]).includes(status) ? (status as ArticleQuery['status']) : undefined,
    categoryId: category === 'none' ? 'none' : Number.isInteger(Number(category)) && Number(category) > 0 ? Number(category) : undefined,
    contentType: (contentTypes as readonly string[]).includes(type) ? (type as ContentType) : undefined,
    updatedWithin: [7, 30, 365].includes(updated) ? updated : undefined,
    sort: SORTS.some((s) => s.key === sort) ? sort : 'updated',
    dir: dir === 'asc' || dir === 'desc' ? dir : sort === 'title' ? 'asc' : 'desc',
    page: Math.max(1, Number(first(params.page)) || 1),
    pageSize,
  };
}

function hrefWith(params: Params, patch: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const value = first(v);
    if (value && k !== 'notice' && k !== 'tone') sp.set(k, value);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === '') sp.delete(k);
    else sp.set(k, String(v));
  }
  const s = sp.toString();
  return `/admin/articles${s ? `?${s}` : ''}`;
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const [user, settings] = await Promise.all([requireStudioUser(), getBlogSettings()]);
  const canDelete = can(user.role, 'content.delete');
  const query = parseQuery(params, settings.pageSize);
  const [list, counts, categories, ctx] = await Promise.all([
    listArticles(query),
    countByStatus(),
    listCategories(),
    loadCheckContext(),
  ]);
  const full = new Map((await listPostsByIds(list.rows.map((r) => r.id))).map((r) => [r.id, r]));

  const totalAll = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabCount = (key: string) =>
    key === '' ? totalAll : key === 'review' ? counts.in_review + counts.changes_requested : counts[key as PostStatus] ?? 0;
  const activeTab = first(params.status);
  const filtered = Boolean(query.q || query.categoryId || query.contentType || query.updatedWithin);
  const activeFilters = [query.categoryId, query.contentType, query.updatedWithin, query.sort !== 'updated' ? query.sort : undefined].filter(
    (v) => v !== undefined,
  ).length;
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const returnTo = hrefWith(params, {});
  const notice = first(params.notice);

  const sortHeader = (key: ArticleSort, label: string, className?: string) => {
    const active = query.sort === key;
    const nextDir = active && query.dir === 'desc' ? 'asc' : active ? 'desc' : key === 'title' ? 'asc' : 'desc';
    const Arrow = query.dir === 'asc' ? FiArrowUp : FiArrowDown;
    return (
      <th scope="col" className={cn(ledgerHead, className)} aria-sort={active ? (query.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
        <Link href={hrefWith(params, { sort: key, dir: nextDir, page: undefined })} className="inline-flex items-center gap-1 hover:text-ink">
          {label}
          {active && <Arrow aria-hidden className="h-3 w-3" />}
        </Link>
      </th>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Articles"
        description={`${list.total} ${list.total === 1 ? 'article' : 'articles'}${filtered || activeTab ? ' match' : ''}`}
      />

      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref={hrefWith(params, {})}>
          {notice}
        </Notice>
      )}

      <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto border-b border-border pb-px">
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Link
              key={tab.key || 'all'}
              href={hrefWith(params, { status: tab.key || undefined, page: undefined })}
              aria-current={active ? 'page' : undefined}
              className={cn(
                '-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors',
                active ? 'border-accent text-ink' : 'border-transparent text-ink-secondary hover:text-ink',
              )}
            >
              {tab.label}
              <span className="font-mono text-xs tabular-nums text-ink-muted">{tabCount(tab.key)}</span>
            </Link>
          );
        })}
      </nav>

      {/* A client navigation: the list stays in place under the proof line while it refilters. Keyed
          by the address, so its fields start again from the filters actually applied. */}
      <Form
        key={returnTo}
        action="/admin/articles"
        prefetch={false}
        className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] lg:items-end"
      >
        {activeTab && <input type="hidden" name="status" value={activeTab} />}
        <div className="col-span-2 space-y-1.5 lg:col-span-1">
          <label htmlFor="filter-q" className={labelText}>
            Search
          </label>
          <input id="filter-q" name="q" type="search" defaultValue={query.q ?? ''} placeholder="Title, slug or text" className={cn(inputClass, 'h-9')} />
        </div>
        <FilterDisclosure active={activeFilters}>
        <div className="space-y-1.5">
          <label htmlFor="filter-category" className={labelText}>
            Category
          </label>
          <select id="filter-category" name="category" defaultValue={first(params.category)} className={selectClass}>
            <option value="">Any</option>
            <option value="none">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="filter-type" className={labelText}>
            Type
          </label>
          <select id="filter-type" name="type" defaultValue={query.contentType ?? ''} className={selectClass}>
            <option value="">Any</option>
            {contentTypes.map((t) => (
              <option key={t} value={t}>
                {CONTENT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="filter-updated" className={labelText}>
            Updated
          </label>
          <select id="filter-updated" name="updated" defaultValue={query.updatedWithin ? String(query.updatedWithin) : ''} className={selectClass}>
            <option value="">Any time</option>
            <option value="7">Past 7 days</option>
            <option value="30">Past 30 days</option>
            <option value="365">Past year</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="filter-sort" className={labelText}>
            Sort
          </label>
          <select id="filter-sort" name="sort" defaultValue={query.sort} className={selectClass}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        </FilterDisclosure>
        <div className="flex gap-2 lg:col-span-1">
          <button type="submit" className={buttonClass('secondary')}>
            Apply
          </button>
          {filtered && (
            <Link href={hrefWith({ status: activeTab }, {})} className={buttonClass('quiet')}>
              Clear
            </Link>
          )}
        </div>
      </Form>

      {list.rows.length === 0 ? (
        totalAll === 0 ? (
          <EmptyState
            title="No articles yet"
            action={
              <Link href="/admin/articles/new" className={buttonClass('secondary')}>
                <FiPlus aria-hidden className="h-4 w-4" />
                New article
              </Link>
            }
          >
            Start with a content type and the Studio lays out a matching outline for you.
          </EmptyState>
        ) : (
          <EmptyState
            title="Nothing matches"
            action={
              <Link href="/admin/articles" className={buttonClass('secondary')}>
                Show all articles
              </Link>
            }
          >
            No article fits these filters. Loosen the search or choose another status.
          </EmptyState>
        )
      ) : (
        <div className="group/list">
          <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-sm">
            <caption className="sr-only">Articles, {query.sort === 'title' ? 'by title' : `by ${query.sort} date`}</caption>
            <thead>
              <tr>
                <th scope="col" className={cn(ledgerHead, 'w-9 pr-2')}>
                  <label htmlFor="select-all" className="sr-only">
                    Select all articles on this page
                  </label>
                  <input id="select-all" type="checkbox" className="h-4 w-4 accent-[var(--color-accent)]" />
                </th>
                {sortHeader('title', 'Title', 'w-full pr-4')}
                <th scope="col" className={cn(ledgerHead, 'hidden whitespace-nowrap pr-4 md:table-cell')}>
                  Status
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 md:table-cell')}>
                  Proofs
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 lg:table-cell')}>
                  Category
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 text-right xl:table-cell')}>
                  Words
                </th>
                {sortHeader(query.sort === 'published' ? 'published' : query.sort === 'created' ? 'created' : 'updated', query.sort === 'published' ? 'Published' : query.sort === 'created' ? 'Created' : 'Updated', 'hidden pr-4 md:table-cell')}
                <th scope="col" className={cn(ledgerHead, 'text-right')}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.rows.map((row) => {
                const fullRow = full.get(row.id);
                const marks = fullRow ? proofSummary(fullRow, ctx) : { errors: 0, warnings: 0 };
                const when = query.sort === 'published' ? row.publishedAt : query.sort === 'created' ? row.createdAt : row.updatedAt;
                return (
                  <tr key={row.id} className="group hover:bg-surface">
                    <td className={cn(ledgerCell, 'pr-2')}>
                      <label htmlFor={`select-${row.id}`} className="sr-only">
                        Select “{row.title || 'Untitled'}”
                      </label>
                      <input id={`select-${row.id}`} type="checkbox" name="ids" value={row.id} form="bulk-form" className="bulk-select h-4 w-4 accent-[var(--color-accent)]" />
                    </td>
                    <td className={cn(ledgerCell, 'max-w-0 pr-4')}>
                      <div className="flex items-center gap-1.5">
                        {row.pinned && <FiStar aria-label="Featured" className="h-3.5 w-3.5 shrink-0 fill-foil text-[var(--color-night)]" />}
                        <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} className="truncate font-medium text-ink transition-colors hover:text-accent">
                          {row.title || 'Untitled'}
                        </Link>
                      </div>
                      <div className="mt-0.5 flex min-w-0 items-center gap-2 overflow-hidden text-xs text-ink-muted">
                        <span className="truncate font-mono">/{row.slug}</span>
                        <span aria-hidden>·</span>
                        <span className="shrink-0">{CONTENT_TYPE_LABELS[row.contentType]}</span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 md:hidden">
                        <StatusChip status={row.status} />
                        <ProofMarks errors={marks.errors} warnings={marks.warnings} showClear={false} />
                        <span className="text-xs text-ink-muted">{relativeTime(row.updatedAt)}</span>
                      </div>
                    </td>
                    <td className={cn(ledgerCell, 'hidden whitespace-nowrap pr-4 md:table-cell')}>
                      <StatusChip status={row.status} />
                      {row.status === 'scheduled' && row.scheduledFor && (
                        <div className="mt-1 font-mono text-xs text-ink-muted">{formatDate(row.scheduledFor)}</div>
                      )}
                    </td>
                    <td className={cn(ledgerCell, 'hidden pr-4 md:table-cell')}>
                      <ProofMarks errors={marks.errors} warnings={marks.warnings} />
                    </td>
                    <td className={cn(ledgerCell, 'hidden max-w-[10rem] truncate pr-4 text-ink-secondary lg:table-cell')}>
                      {row.categoryName ?? <span className="text-ink-muted">—</span>}
                    </td>
                    <td className={cn(ledgerCell, 'hidden pr-4 text-right font-mono text-xs tabular-nums text-ink-secondary xl:table-cell')}>
                      {row.wordCount.toLocaleString('en-GB')}
                      <div className="text-ink-muted">{row.readingTime} min</div>
                    </td>
                    <td className={cn(ledgerCell, 'hidden whitespace-nowrap pr-4 font-mono text-xs text-ink-secondary md:table-cell')}>
                      <time dateTime={when?.toISOString()} title={when?.toLocaleString('en-GB')}>
                        {when ? relativeTime(when) : '—'}
                      </time>
                    </td>
                    <td className={cn(ledgerCell, 'whitespace-nowrap text-right')}>
                      <div className="inline-flex items-center gap-0.5">
                        <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} aria-label={`Edit “${row.title || 'Untitled'}”`} title="Edit" className={buttonClass('quiet', 'icon-sm')}>
                          <FiEdit3 aria-hidden className="h-4 w-4" />
                        </Link>
                        <a
                          href={`/admin/preview?slug=${encodeURIComponent(row.slug)}`}
                          target="_blank"
                          rel="noopener"
                          aria-label={`Preview “${row.title || 'Untitled'}”`}
                          title="Preview"
                          className={buttonClass('quiet', 'icon-sm')}
                        >
                          <FiEye aria-hidden className="h-4 w-4" />
                        </a>
                        <form action={duplicateArticleAction.bind(null, row.id)} className="hidden sm:block">
                          <PendingSubmit
                            aria-label={`Duplicate “${row.title || 'Untitled'}”`}
                            pendingName={`Duplicating “${row.title || 'Untitled'}”…`}
                            title="Duplicate"
                            className={buttonClass('quiet', 'icon-sm')}
                          >
                            <FiCopy aria-hidden className="h-4 w-4" />
                          </PendingSubmit>
                        </form>
                        {(QUICK[row.status] ?? []).map((q) => (
                          <form key={q.intent} action={quickTransitionAction} className="hidden sm:block">
                            <input type="hidden" name="id" value={row.id} />
                            <input type="hidden" name="intent" value={q.intent} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <ConfirmSubmit
                              title={`${q.label} “${row.title || 'Untitled'}”?`}
                              message={QUICK_MESSAGES[q.intent]}
                              confirmLabel={q.label}
                              danger={q.intent !== 'publish' && q.intent !== 'restore'}
                              aria-label={`${q.label} “${row.title || 'Untitled'}”`}
                              className={buttonClass('quiet', 'icon-sm')}
                            >
                              <q.icon aria-hidden className="h-4 w-4" />
                            </ConfirmSubmit>
                          </form>
                        ))}
                        {canDelete && (
                          <DeleteArticleButton
                            id={row.id}
                            title={row.title}
                            slug={row.slug}
                            status={row.status}
                            everPublished={row.publishedAt !== null}
                            returnTo={returnTo}
                            className="hidden sm:inline-flex"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          <BulkBar action={bulkArticlesAction} returnTo={returnTo} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4 text-sm">
          {list.page > 1 ? (
            <Link href={hrefWith(params, { page: list.page - 1 })} className={buttonClass('secondary', 'sm')}>
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="font-mono text-xs text-ink-muted">
            Page {list.page} of {pages}
          </span>
          {list.page < pages ? (
            <Link href={hrefWith(params, { page: list.page + 1 })} className={buttonClass('secondary', 'sm')}>
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
