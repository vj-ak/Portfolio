import Link from 'next/link';
import { FiPlus } from 'react-icons/fi';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { listSeries } from '@/lib/repositories/series';
import {
  EmptyState,
  Notice,
  PageHeader,
  Section,
  buttonClass,
  formatDate,
  ledgerCell,
  ledgerHead,
} from '@/components/studio/ui';
import { cn } from '@/lib/utils';
import { createSeriesAction, type SeriesFormValues } from './actions';
import { SeriesForm } from './SeriesForm';
import { VisibilityChip } from './VisibilityChip';

export const metadata = { title: 'Series' };

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const NEW_SERIES: SeriesFormValues = { name: '', slug: '', description: '', coverImage: '', isPublished: true };

export default async function SeriesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStudioUser('taxonomy.manage');
  const [params, rows] = await Promise.all([searchParams, listSeries()]);
  const notice = one(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Series"
        description="Ordered reading paths through related articles. A series shows on the site once it is published and at least one of its parts is live."
        actions={
          <a href="#new-series-title" className={buttonClass('secondary', 'md', 'xl:hidden')}>
            <FiPlus aria-hidden className="h-4 w-4" />
            New series
          </a>
        }
      />

      {notice && (
        <Notice tone={one(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/series">
          {notice}
        </Notice>
      )}

      <div className="grid items-start gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-label="All series" className="min-w-0">
          {rows.length > 0 ? (
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                    Series
                  </th>
                  <th scope="col" className={cn(ledgerHead, 'hidden whitespace-nowrap pr-4 text-right sm:table-cell')}>
                    Published
                  </th>
                  <th scope="col" className={cn(ledgerHead, 'hidden pr-4 sm:table-cell')}>
                    Visibility
                  </th>
                  <th scope="col" className={cn(ledgerHead, 'hidden text-right md:table-cell')}>
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const notLive = s.isPublished && s.published === 0;
                  return (
                    <tr key={s.id}>
                      <td className={cn(ledgerCell, 'w-full max-w-0 pr-4 text-sm')}>
                        <Link
                          href={`/admin/series/${s.id}`}
                          className="font-medium text-ink transition-colors hover:text-accent"
                        >
                          {s.name}
                        </Link>
                        <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">/{s.slug}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 sm:hidden">
                          <VisibilityChip isPublished={s.isPublished} />
                          <span className="font-mono text-xs tabular-nums text-ink-secondary">
                            {s.published} of {s.articles} published
                          </span>
                        </div>
                        {notLive && <p className="mt-1 text-xs text-ink-muted sm:hidden">Not live: no published part</p>}
                      </td>
                      <td
                        className={cn(
                          ledgerCell,
                          'hidden whitespace-nowrap pr-4 text-right font-mono text-sm tabular-nums sm:table-cell',
                        )}
                      >
                        <span className="text-ink">{s.published}</span>
                        <span className="text-ink-muted"> of {s.articles}</span>
                      </td>
                      <td className={cn(ledgerCell, 'hidden pr-4 sm:table-cell')}>
                        <VisibilityChip isPublished={s.isPublished} />
                        {notLive && (
                          <p className="mt-1 whitespace-nowrap text-xs text-ink-muted">Not live: no published part</p>
                        )}
                      </td>
                      <td
                        className={cn(
                          ledgerCell,
                          'hidden whitespace-nowrap text-right font-mono text-xs text-ink-secondary md:table-cell',
                        )}
                      >
                        <time dateTime={s.updatedAt.toISOString()}>{formatDate(s.updatedAt)}</time>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="border-y border-border">
              <EmptyState title="No series yet">
                A series strings related articles into an ordered path, such as a three-part guide. Name one under New
                series, then add its parts on the series page.
              </EmptyState>
            </div>
          )}
        </section>

        <Section id="new-series" title="New series" className="max-w-2xl xl:max-w-none">
          <div className="pt-4">
            <SeriesForm mode="create" action={createSeriesAction} initial={NEW_SERIES} />
          </div>
        </Section>
      </div>
    </div>
  );
}
