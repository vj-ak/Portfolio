import Link from 'next/link';
import { FiArrowRight, FiCheckCircle, FiEdit3 } from 'react-icons/fi';
import {
  countByStatus,
  latestUnpublished,
  listArticlesForChecks,
  listRecentlyPublished,
  listRecentlyUpdated,
  listScheduled,
} from '@/lib/repositories/posts';
import { recentActivity } from '@/lib/repositories/activity';
import { loadCheckContext, proofSummary } from '@/lib/studio/proofs';
import { activityHref, describeActivityAction } from '@/lib/studio/activity';
import {
  PageHeader,
  ProofMarks,
  Section,
  StatusChip,
  formatDate,
  navLinkClass,
  relativeTime,
} from '@/components/studio/ui';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Desk' };

export const dynamic = 'force-dynamic';

const dayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const pressDay = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const pressTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

const sectionLink = 'inline-flex items-center gap-1 text-xs text-ink-secondary transition-colors hover:text-ink';

export default async function DeskPage() {
  const [counts, scheduled, updated, published, activity, candidates, ctx, continueWith] = await Promise.all([
    countByStatus(),
    listScheduled(),
    listRecentlyUpdated(6),
    listRecentlyPublished(5),
    recentActivity(8),
    listArticlesForChecks(),
    loadCheckContext(),
    latestUnpublished(),
  ]);

  const proofs = candidates
    .map((row) => ({ row, ...proofSummary(row, ctx) }))
    .filter((p) => p.errors > 0 || p.warnings > 0)
    .sort((a, b) => b.errors - a.errors || b.warnings - a.warnings || b.row.updatedAt.getTime() - a.row.updatedAt.getTime());

  const ledger = [
    { label: 'Drafts', value: counts.draft, href: '/admin/articles?status=draft' },
    {
      label: 'In review',
      value: counts.in_review + counts.changes_requested,
      href: '/admin/articles?status=review',
      note: counts.changes_requested ? `${counts.changes_requested} need changes` : undefined,
    },
    { label: 'Ready', value: counts.ready, href: '/admin/articles?status=ready' },
    { label: 'Scheduled', value: counts.scheduled, href: '/admin/articles?status=scheduled', foil: true },
    { label: 'Published', value: counts.published, href: '/admin/articles?status=published' },
  ];

  return (
    <div className="space-y-10">
      <PageHeader
        title="Desk"
        description={<time dateTime={new Date().toISOString().slice(0, 10)}>{dayFmt.format(new Date())}</time>}
        actions={
          continueWith ? (
            <Link href={`/admin/articles/${continueWith.id}`} data-page-title={continueWith.title} className={cn(navLinkClass, 'max-w-[22rem]')}>
              <FiEdit3 aria-hidden className="h-4 w-4 shrink-0" />
              <span className="truncate">Continue “{continueWith.title || 'Untitled'}”</span>
              <FiArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
            </Link>
          ) : null
        }
      />

      <nav aria-label="Articles by status" className="border-y border-border">
        <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-1 py-2.5">
          {ledger.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className="group inline-flex items-baseline gap-2 rounded-sm py-1.5 font-mono tabular-nums transition-colors"
              >
                {item.foil && <span aria-hidden className="h-2 w-2 self-center rounded-full border border-[var(--color-night)] bg-foil" />}
                <span className="text-eyebrow uppercase tracking-wider text-ink-muted transition-colors group-hover:text-ink">
                  {item.label}
                </span>
                <span className="text-base font-medium text-ink">{item.value}</span>
                {item.note && <span className="font-sans text-xs text-accent">{item.note}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <Section
          id="proofs"
          title="Proofs to clear"
          className="lg:col-span-7"
          action={
            <Link href="/admin/articles" className={sectionLink}>
              All articles <FiArrowRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {proofs.length === 0 ? (
            <p className="flex items-center gap-2 py-6 text-sm text-ink-secondary">
              <FiCheckCircle aria-hidden className="h-4 w-4 text-ink-muted" />
              Nothing to clear. Every article passes its checks.
            </p>
          ) : (
            <ul>
              {proofs.slice(0, 6).map(({ row, errors, warnings, checks }) => {
                const lead = checks.find((c) => c.severity === 'error') ?? checks[0];
                return (
                  <li key={row.id} className="flex items-start gap-4 border-b border-border py-3">
                    <div className="w-14 shrink-0 pt-0.5">
                      <ProofMarks errors={errors} warnings={warnings} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} className="block truncate text-sm font-medium text-ink transition-colors hover:text-accent">
                        {row.title || 'Untitled'}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-ink-secondary">
                        {lead.message}
                        {checks.length > 1 && <span className="text-ink-muted"> · {checks.length - 1} more</span>}
                      </p>
                    </div>
                    <StatusChip status={row.status} className="mt-0.5 hidden sm:inline-flex" />
                  </li>
                );
              })}
              {proofs.length > 6 && (
                <li className="pt-3 text-xs text-ink-muted">
                  {proofs.length - 6} more {proofs.length - 6 === 1 ? 'article carries' : 'articles carry'} marks.
                </li>
              )}
            </ul>
          )}
        </Section>

        <div className="space-y-10 lg:col-span-5">
          <Section
            id="press"
            title="On the press"
            action={
              <Link href="/admin/calendar" className={sectionLink}>
                Calendar <FiArrowRight aria-hidden className="h-3.5 w-3.5" />
              </Link>
            }
          >
            {scheduled.length === 0 ? (
              <p className="py-6 text-sm text-ink-secondary">
                Nothing is scheduled. Open a ready article and choose Schedule to queue it here.
              </p>
            ) : (
              <ol>
                {scheduled.map((row) => (
                  <li key={row.id} className="flex items-baseline gap-4 border-b border-border py-3">
                    <time dateTime={row.scheduledFor?.toISOString()} className="w-28 shrink-0 font-mono text-xs uppercase tracking-wider text-ink-secondary">
                      {row.scheduledFor ? pressDay.format(row.scheduledFor) : '—'}
                      <span className="block text-ink-muted">{row.scheduledFor ? pressTime.format(row.scheduledFor) : ''}</span>
                    </time>
                    <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} className="min-w-0 flex-1 truncate text-sm text-ink transition-colors hover:text-accent">
                      {row.title || 'Untitled'}
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Section>

          <Section id="published" title="Recently published">
            {published.length === 0 ? (
              <p className="py-6 text-sm text-ink-secondary">No articles are published yet.</p>
            ) : (
              <ul>
                {published.map((row) => (
                  <li key={row.id} className="flex items-baseline justify-between gap-4 border-b border-border py-2.5">
                    <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} className="min-w-0 truncate text-sm text-ink transition-colors hover:text-accent">
                      {row.title || 'Untitled'}
                    </Link>
                    <time dateTime={row.publishedAt?.toISOString()} className="shrink-0 font-mono text-xs text-ink-muted">
                      {formatDate(row.publishedAt)}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <Section id="updated" title="Recently updated" className="lg:col-span-7">
          {updated.length === 0 ? (
            <p className="py-6 text-sm text-ink-secondary">
              No articles yet.{' '}
              <Link href="/admin/articles/new" className="text-accent underline-offset-2 hover:underline">
                Start the first one.
              </Link>
            </p>
          ) : (
            <ul>
              {updated.map((row) => (
                <li key={row.id} className="flex items-center gap-4 border-b border-border py-2.5">
                  <Link href={`/admin/articles/${row.id}`} data-page-title={row.title} className="min-w-0 flex-1 truncate text-sm text-ink transition-colors hover:text-accent">
                    {row.title || 'Untitled'}
                  </Link>
                  <StatusChip status={row.status} className="hidden sm:inline-flex" />
                  <time dateTime={row.updatedAt.toISOString()} title={row.updatedAt.toLocaleString('en-GB')} className="w-20 shrink-0 text-right font-mono text-xs text-ink-muted">
                    {relativeTime(row.updatedAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section
          id="activity"
          title="Activity"
          className="lg:col-span-5"
          action={
            <Link href="/admin/activity" className={sectionLink}>
              All activity <FiArrowRight aria-hidden className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {activity.length === 0 ? (
            <p className="py-6 text-sm text-ink-secondary">Publishing and editing events will be listed here.</p>
          ) : (
            <ul>
              {activity.map((event) => {
                const href = activityHref(event.entityType, event.entityId);
                return (
                  <li key={event.id} className="flex items-baseline gap-3 border-b border-border py-2.5 text-sm">
                    <span className="min-w-0 flex-1 truncate text-ink-secondary">
                      {describeActivityAction(event.action)}{' '}
                      {href ? (
                        <Link href={href} className="text-ink transition-colors hover:text-accent">
                          {event.entityLabel || 'an item'}
                        </Link>
                      ) : (
                        <span className="text-ink">{event.entityLabel}</span>
                      )}
                    </span>
                    <time dateTime={event.createdAt.toISOString()} title={event.createdAt.toLocaleString('en-GB')} className="shrink-0 font-mono text-xs text-ink-muted">
                      {relativeTime(event.createdAt)}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}
