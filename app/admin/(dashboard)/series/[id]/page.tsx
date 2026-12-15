import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FiArrowDown, FiArrowLeft, FiArrowUp, FiExternalLink, FiPlus, FiX } from 'react-icons/fi';
import { requireStudioUser } from '@/lib/auth/studio-user';
import {
  getSeries,
  listArticlesWithoutSeries,
  listSeriesParts,
  type SeriesCandidate,
} from '@/lib/repositories/series';
import {
  EmptyState,
  Notice,
  PageHeader,
  Section,
  StatusChip,
  buttonClass,
  labelText,
  ledgerCell,
  ledgerHead,
  navLinkClass,
  selectClass,
} from '@/components/studio/ui';
import type { PostStatus } from '@/lib/studio/enums';
import { STATUS_LABELS } from '@/lib/studio/workflow';
import { cn } from '@/lib/utils';
import {
  addSeriesPartAction,
  deleteSeriesAction,
  removeSeriesPartAction,
  reorderSeriesAction,
  updateSeriesAction,
} from '../actions';
import { SeriesForm } from '../SeriesForm';
import { DeleteSeriesButton, SubmitButton } from '../SeriesControls';
import { VisibilityChip } from '../VisibilityChip';

export const metadata = { title: 'Series' };

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// Articles offered as new parts, grouped by how close they are to readers.
const CANDIDATE_ORDER: PostStatus[] = ['published', 'scheduled', 'ready', 'in_review', 'changes_requested', 'draft', 'archived'];

function titleOf(row: { title: string }): string {
  return row.title.trim() || 'Untitled article';
}

function groupCandidates(rows: SeriesCandidate[]): { status: PostStatus; items: SeriesCandidate[] }[] {
  return CANDIDATE_ORDER.map((status) => ({ status, items: rows.filter((r) => r.status === status) })).filter(
    (group) => group.items.length > 0,
  );
}

function MoveButton({
  seriesId,
  ids,
  index,
  direction,
  title,
}: {
  seriesId: number;
  ids: number[];
  index: number;
  direction: 'up' | 'down';
  title: string;
}) {
  const postId = ids[index];
  const to = direction === 'up' ? index - 1 : index + 1;
  const possible = to >= 0 && to < ids.length;
  const order = [...ids];
  if (possible) [order[index], order[to]] = [order[to], order[index]];
  const Icon = direction === 'up' ? FiArrowUp : FiArrowDown;
  return (
    <form action={reorderSeriesAction}>
      <input type="hidden" name="seriesId" value={seriesId} />
      <input type="hidden" name="postId" value={postId} />
      <input type="hidden" name="order" value={order.join(',')} />
      <SubmitButton
        id={`move-${direction}-${postId}`}
        keepFocus
        fallbackFocusId={`move-${direction === 'up' ? 'down' : 'up'}-${postId}`}
        disabled={!possible}
        title={direction === 'up' ? 'Move up' : 'Move down'}
        aria-label={`Move “${title}” ${direction}`}
        className={buttonClass('quiet', 'icon')}
      >
        <Icon aria-hidden className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}

export default async function SeriesDetailPage({ params, searchParams }: Props) {
  await requireStudioUser('taxonomy.manage');
  const [{ id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = Number(rawId);
  const series = Number.isInteger(id) && id > 0 ? await getSeries(id) : undefined;
  if (!series) {
    redirect(`/admin/series?${new URLSearchParams({ notice: 'That series no longer exists.', tone: 'error' })}`);
  }

  const [parts, candidates] = await Promise.all([listSeriesParts(series.id), listArticlesWithoutSeries()]);
  const ids = parts.map((p) => p.id);
  const publishedParts = parts.filter((p) => p.status === 'published').length;
  const live = series.isPublished && publishedParts > 0;
  const publicPath = `/writing/series/${series.slug}`;
  const nextPosition = parts.reduce((last, p) => Math.max(last, p.position ?? 0), 0) + 1;
  const notice = one(query.notice);
  const path = <span className="break-all font-mono text-xs text-ink">{publicPath}</span>;

  return (
    <div className="space-y-8">
      <PageHeader
        title={series.name}
        description={
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <VisibilityChip isPublished={series.isPublished} />
            <span>
              {!series.isPublished ? (
                <>Hidden from the site. Tick Published under Details to show it at {path}.</>
              ) : live ? (
                <>Live at {path}.</>
              ) : (
                <>Not on the site until one of its parts is published. Its page will be {path}.</>
              )}
            </span>
          </div>
        }
        actions={
          <>
            <Link href="/admin/series" className={navLinkClass}>
              <FiArrowLeft aria-hidden className="h-4 w-4" />
              All series
            </Link>
            {live && (
              <a href={publicPath} target="_blank" rel="noopener" className={buttonClass('secondary')}>
                <FiExternalLink aria-hidden className="h-4 w-4" />
                View on site
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </>
        }
      />

      {notice && (
        <Notice tone={one(query.tone) === 'error' ? 'error' : 'ok'} dismissHref={`/admin/series/${series.id}`}>
          {notice}
        </Notice>
      )}

      <div className="grid items-start gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Section
          id="parts"
          title="Parts"
          className="min-w-0"
          action={
            parts.length > 0 && (
              <span className="font-mono text-xs tabular-nums text-ink-muted">
                {publishedParts} of {parts.length} published
              </span>
            )
          }
        >
          {parts.length > 0 ? (
            <table className="w-full border-collapse">
              <caption className="sr-only">Parts of {series.name}, in reading order</caption>
              <thead>
                <tr>
                  <th scope="col" className={cn(ledgerHead, 'pr-3')}>
                    Part
                  </th>
                  <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                    Article
                  </th>
                  <th scope="col" className={cn(ledgerHead, 'hidden pr-4 sm:table-cell')}>
                    Status
                  </th>
                  <th scope="col" className={ledgerHead}>
                    <span className="sr-only">Order</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {parts.map((part, index) => {
                  const title = titleOf(part);
                  return (
                    <tr key={part.id}>
                      <td className={cn(ledgerCell, 'pr-3 font-mono text-sm tabular-nums text-ink-secondary')}>
                        {part.position ?? index + 1}
                      </td>
                      <td className={cn(ledgerCell, 'w-full max-w-0 pr-4 text-sm')}>
                        <Link
                          href={`/admin/articles/${part.id}`}
                          data-page-title={part.title}
                          className="font-medium text-ink transition-colors hover:text-accent"
                        >
                          {title}
                        </Link>
                        <p className="mt-0.5 truncate font-mono text-xs text-ink-muted">/{part.slug}</p>
                        <StatusChip status={part.status} className="mt-1.5 sm:hidden" />
                      </td>
                      <td className={cn(ledgerCell, 'hidden pr-4 sm:table-cell')}>
                        <StatusChip status={part.status} />
                      </td>
                      <td className={cn(ledgerCell, 'whitespace-nowrap')}>
                        <div className="flex items-center justify-end gap-1">
                          <MoveButton seriesId={series.id} ids={ids} index={index} direction="up" title={title} />
                          <MoveButton seriesId={series.id} ids={ids} index={index} direction="down" title={title} />
                          <form action={removeSeriesPartAction}>
                            <input type="hidden" name="seriesId" value={series.id} />
                            <input type="hidden" name="postId" value={part.id} />
                            <SubmitButton
                              aria-label={`Remove “${title}” from the series`}
                              title="Remove from the series"
                              className={buttonClass('quiet', 'sm', 'ml-1 max-sm:h-9 max-sm:w-9 max-sm:px-0')}
                            >
                              <FiX aria-hidden className="h-4 w-4 sm:hidden" />
                              <span className="hidden sm:inline">Remove</span>
                            </SubmitButton>
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <EmptyState title="No parts yet">
              Add articles below in the order readers should take them. You can change the order at any time.
            </EmptyState>
          )}

          <div className="mt-8">
            {candidates.length > 0 ? (
              <form action={addSeriesPartAction} className="space-y-1.5">
                <input type="hidden" name="seriesId" value={series.id} />
                <label htmlFor="add-part" className={labelText}>
                  Add an article
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    id="add-part"
                    name="postId"
                    required
                    defaultValue=""
                    aria-describedby="add-part-hint"
                    className={cn(selectClass, 'sm:flex-1')}
                  >
                    <option value="" disabled>
                      Choose an article…
                    </option>
                    {groupCandidates(candidates).map((group) => (
                      <optgroup key={group.status} label={STATUS_LABELS[group.status]}>
                        {group.items.map((article) => (
                          <option key={article.id} value={article.id}>
                            {titleOf(article)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <SubmitButton id="add-part-submit" className={buttonClass('secondary')}>
                    <FiPlus aria-hidden className="h-4 w-4" />
                    Add as part {nextPosition}
                  </SubmitButton>
                </div>
                <p id="add-part-hint" className="text-xs text-ink-muted">
                  Lists articles that are not in a series yet. A new part joins at the end; move it into place above.
                </p>
              </form>
            ) : (
              <p className="text-sm text-ink-secondary">
                {parts.length > 0
                  ? 'Every other article already belongs to a series. To bring one here, remove it from its current series first, or '
                  : 'No article is free to add: each one belongs to another series, or none exist yet. '}
                <Link
                  href="/admin/articles/new"
                  className="text-ink underline decoration-border underline-offset-4 transition-colors hover:decoration-accent"
                >
                  {parts.length > 0 ? 'start a new article' : 'Start a new article'}
                </Link>
                .
              </p>
            )}
          </div>
        </Section>

        <div className="max-w-2xl space-y-12 xl:max-w-none">
          <Section id="details" title="Details">
            <div className="pt-4">
              <SeriesForm
                key={[series.name, series.slug, series.description, series.coverImage, series.isPublished].join('\u0000')}
                mode="edit"
                action={updateSeriesAction.bind(null, series.id)}
                initial={{
                  name: series.name,
                  slug: series.slug,
                  description: series.description,
                  coverImage: series.coverImage,
                  isPublished: series.isPublished,
                }}
              />
            </div>
          </Section>

          <Section id="delete-series" title="Delete series">
            <p className="mt-3 text-sm text-ink-secondary">
              {parts.length > 0
                ? `${parts.length === 1 ? 'Its article stays in Articles and simply leaves' : `Its ${parts.length} articles stay in Articles and simply leave`} the series.`
                : 'No articles are in this series.'}{' '}
              {series.isPublished ? 'The series page comes off the site.' : ''}
            </p>
            <div className="mt-4">
              <DeleteSeriesButton
                action={deleteSeriesAction.bind(null, series.id)}
                name={series.name}
                parts={parts.length}
              />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
