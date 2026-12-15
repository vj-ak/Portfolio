import Link from 'next/link';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { listActivity } from '@/lib/repositories/activity';
import { activityHref, describeActivityAction } from '@/lib/studio/activity';
import type { ActivityRow } from '@/lib/db/schema';
import {
  EmptyState,
  Notice,
  PageHeader,
  buttonClass,
  formatDateTime,
  ledgerCell,
  ledgerHead,
  relativeTime,
} from '@/components/studio/ui';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Activity' };

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const PAGE_SIZE = 50;

const FILTERS = [
  { type: '', label: 'All' },
  { type: 'article', label: 'Articles' },
  { type: 'series', label: 'Series' },
  { type: 'category', label: 'Categories' },
  { type: 'tag', label: 'Tags' },
  { type: 'media', label: 'Media' },
  { type: 'settings', label: 'Settings' },
  { type: 'session', label: 'Sessions' },
] as const;

const TYPE_LABELS: Record<string, string> = {
  article: 'Article',
  series: 'Series',
  category: 'Category',
  tag: 'Tag',
  media: 'Media',
  settings: 'Settings',
  session: 'Session',
};

const fullFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'medium' });
const ISO_INSTANT = /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})/g;

function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? (type ? type[0].toUpperCase() + type.slice(1) : 'Other');
}

/** Machine timestamps in a detail ("Scheduled for 2026-12-20T03:30:00.000Z") read as dates. */
function readableDetail(detail: string): string {
  return detail.replace(ISO_INSTANT, (iso) => {
    const at = new Date(iso);
    return Number.isNaN(at.getTime()) ? iso : formatDateTime(at);
  });
}

function entityName(row: ActivityRow): string {
  const label = row.entityLabel.trim();
  if (label) return label;
  if (row.entityType === 'article') return 'an untitled article';
  if (row.entityType === 'series') return 'a series';
  return '';
}

function pageHref(type: string, page = 1): string {
  const params = new URLSearchParams();
  if (type) params.set('type', type);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/admin/activity?${query}` : '/admin/activity';
}

export default async function ActivityPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStudioUser();
  const params = await searchParams;
  const requested = one(params.type) ?? '';
  const type = FILTERS.some((f) => f.type === requested) ? requested : '';

  let page = Math.min(Math.max(1, Math.floor(Number(one(params.page))) || 1), 100_000);
  let { rows, total } = await listActivity({ entityType: type || undefined, page, pageSize: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > pages) {
    page = pages;
    ({ rows, total } = await listActivity({ entityType: type || undefined, page, pageSize: PAGE_SIZE }));
  }

  const now = Date.now();
  // Links to anything deleted on this page would only lead to a missing page.
  const gone = new Set(
    rows.filter((r) => r.action === 'deleted' && r.entityId !== null).map((r) => `${r.entityType}:${r.entityId}`),
  );
  const notice = one(params.notice);
  const first = total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const last = Math.min(total, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Activity"
        description="Publishing and administrative events across the Studio, newest first."
      />

      {notice && (
        <Notice tone={one(params.tone) === 'error' ? 'error' : 'ok'} dismissHref={pageHref(type, page)}>
          {notice}
        </Notice>
      )}

      <nav aria-label="Filter by type">
        <ul className="flex flex-wrap gap-1">
          {FILTERS.map((filter) => {
            const active = filter.type === type;
            return (
              <li key={filter.label}>
                <Link
                  href={pageHref(filter.type)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-8 items-center rounded-md border px-3 text-sm transition-colors',
                    active
                      ? 'border-border bg-elevated font-medium text-ink'
                      : 'border-transparent text-ink-secondary hover:bg-surface hover:text-ink',
                  )}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {total === 0 ? (
        <div className="border-y border-border">
          {type ? (
            <EmptyState
              title={`No ${typeLabel(type).toLowerCase()} activity yet`}
              action={
                <Link href={pageHref('')} className={buttonClass('secondary')}>
                  Show all activity
                </Link>
              }
            >
              Events appear here as they happen.
            </EmptyState>
          ) : (
            <EmptyState title="Nothing logged yet">
              Publishing and scheduling, saves, series changes, uploads, settings and sign-ins are recorded here as they
              happen.
            </EmptyState>
          )}
        </div>
      ) : (
        <div>
          <table className="w-full border-collapse">
            <caption className="sr-only">
              {type ? `${typeLabel(type)} activity` : 'All activity'}, newest first, page {page} of {pages}
            </caption>
            <thead>
              <tr>
                <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                  When
                </th>
                <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                  Event
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 sm:table-cell')}>
                  Type
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden sm:table-cell')}>
                  By
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const name = entityName(row);
                const href = gone.has(`${row.entityType}:${row.entityId}`)
                  ? null
                  : activityHref(row.entityType, row.entityId);
                const detail = readableDetail(row.detail.trim());
                return (
                  <tr key={row.id}>
                    <td
                      className={cn(
                        ledgerCell,
                        'whitespace-nowrap pr-4 align-top font-mono text-xs leading-5 tabular-nums text-ink-secondary',
                      )}
                    >
                      <time dateTime={row.createdAt.toISOString()} title={fullFormat.format(row.createdAt)}>
                        {relativeTime(row.createdAt, now)}
                      </time>
                    </td>
                    <td className={cn(ledgerCell, 'w-full max-w-0 pr-4 align-top')}>
                      <p className="break-words text-sm leading-5 text-ink-secondary">
                        {describeActivityAction(row.action)}
                        {name && ' '}
                        {name &&
                          (href ? (
                            <Link href={href} className="font-medium text-ink transition-colors hover:text-accent">
                              {name}
                            </Link>
                          ) : (
                            <span className="font-medium text-ink">{name}</span>
                          ))}
                      </p>
                      {detail && <p className="mt-0.5 break-words text-xs text-ink-muted">{detail}</p>}
                      <p className="mt-1 font-mono text-eyebrow uppercase tracking-wider text-ink-muted sm:hidden">
                        {typeLabel(row.entityType)}
                        {row.actor ? ` · ${row.actor}` : ''}
                      </p>
                    </td>
                    <td
                      className={cn(
                        ledgerCell,
                        'hidden whitespace-nowrap pr-4 align-top font-mono text-eyebrow uppercase leading-5 tracking-wider text-ink-muted sm:table-cell',
                      )}
                    >
                      {typeLabel(row.entityType)}
                    </td>
                    <td
                      className={cn(
                        ledgerCell,
                        'hidden whitespace-nowrap align-top text-sm leading-5 text-ink-secondary sm:table-cell',
                      )}
                    >
                      {row.actor || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 pt-4">
            <p className="font-mono text-xs tabular-nums text-ink-muted">
              {first}–{last} of {total}
            </p>
            {pages > 1 && (
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link href={pageHref(type, page - 1)} rel="prev" className={buttonClass('secondary', 'sm')}>
                    <FiChevronLeft aria-hidden className="h-4 w-4" />
                    Newer
                  </Link>
                ) : (
                  <span aria-hidden className={buttonClass('secondary', 'sm', 'pointer-events-none opacity-50')}>
                    <FiChevronLeft className="h-4 w-4" />
                    Newer
                  </span>
                )}
                <span className="px-1 font-mono text-xs tabular-nums text-ink-muted">
                  Page {page} of {pages}
                </span>
                {page < pages ? (
                  <Link href={pageHref(type, page + 1)} rel="next" className={buttonClass('secondary', 'sm')}>
                    Older
                    <FiChevronRight aria-hidden className="h-4 w-4" />
                  </Link>
                ) : (
                  <span aria-hidden className={buttonClass('secondary', 'sm', 'pointer-events-none opacity-50')}>
                    Older
                    <FiChevronRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
