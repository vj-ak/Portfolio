import Link from 'next/link';
import { FiChevronLeft, FiChevronRight, FiGlobe } from 'react-icons/fi';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { listCalendar, listScheduled, type ArticleListRow } from '@/lib/repositories/posts';
import { EmptyState, Notice, PageHeader, Section, buttonClass, labelText, ledgerHead } from '@/components/studio/ui';
import { cn } from '@/lib/utils';

export const metadata = { title: 'Calendar' };

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const WEEKDAYS = [
  ['Mon', 'Monday'],
  ['Tue', 'Tuesday'],
  ['Wed', 'Wednesday'],
  ['Thu', 'Thursday'],
  ['Fri', 'Friday'],
  ['Sat', 'Saturday'],
  ['Sun', 'Sunday'],
] as const;

// Like every Studio date, the calendar reads in the server's time zone; the header names it.
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });
const shortMonthFormat = new Intl.DateTimeFormat('en-GB', { month: 'short' });

/** "Tue 15 Dec, 09:00", with the year added when it is not this year's. */
function upcomingLabel(at: Date, now: Date): string {
  const date = [weekdayFormat.format(at), at.getDate(), shortMonthFormat.format(at)];
  if (at.getFullYear() !== now.getFullYear()) date.push(at.getFullYear());
  return `${date.join(' ')}, ${timeFormat.format(at)}`;
}

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** The first day of `?month=YYYY-MM`, or of the current month. */
function monthFrom(value: string | undefined, now: Date): Date {
  const match = /^(\d{4})-(\d{2})$/.exec(value ?? '');
  const year = Number(match?.[1]);
  const month = Number(match?.[2]);
  if (match && year >= 1970 && month >= 1 && month <= 12) return new Date(year, month - 1, 1);
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

/** Where an article sits on the calendar: when it will publish, or when it did. */
function dateOf(row: ArticleListRow): Date | null {
  return row.status === 'scheduled' ? row.scheduledFor : row.publishedAt;
}

function timeZoneName(at: Date): string {
  return (
    new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' })
      .formatToParts(at)
      .find((part) => part.type === 'timeZoneName')?.value ?? 'server time'
  );
}

function titleOf(row: { title: string }): string {
  return row.title.trim() || 'Untitled article';
}

/** Scheduled work in Gold Foil with its time; published work in ink with a globe. */
function Entry({ row, roomy = false }: { row: ArticleListRow; roomy?: boolean }) {
  const at = dateOf(row);
  const title = titleOf(row);
  const href = `/admin/articles/${row.id}`;
  const clamp = roomy ? '' : 'line-clamp-3';

  if (row.status === 'scheduled' && at) {
    return (
      <Link
        href={href}
        data-page-title={row.title}
        title={`${title}, scheduled for ${timeFormat.format(at)}`}
        className={cn(
          'group flex items-baseline gap-1.5 rounded-sm bg-foil px-1.5 py-1 leading-snug text-foil-contrast',
          roomy ? 'text-sm' : 'text-xs',
        )}
      >
        <time dateTime={at.toISOString()} className="shrink-0 font-mono tabular-nums">
          {timeFormat.format(at)}
        </time>
        <span className={cn('min-w-0 break-words group-hover:underline', clamp)}>{title}</span>
        <span className="sr-only">(scheduled)</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      data-page-title={row.title}
      title={title}
      className={cn(
        'group flex items-start gap-1.5 rounded-sm px-1.5 py-1 leading-snug text-ink transition-colors hover:bg-ink/5',
        roomy ? 'text-sm' : 'text-xs',
      )}
    >
      <FiGlobe
        aria-hidden
        className={cn('shrink-0 text-ink-secondary', roomy ? 'mt-[0.2rem] h-3.5 w-3.5' : 'mt-[0.1rem] h-3 w-3')}
      />
      <span className={cn('min-w-0 break-words group-hover:underline', clamp)}>{title}</span>
      <span className="sr-only">(published)</span>
    </Link>
  );
}

export default async function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  await requireStudioUser('articles.view');
  const params = await searchParams;
  const now = new Date();
  const first = monthFrom(one(params.month), now);
  const year = first.getFullYear();
  const month = first.getMonth();

  // A Monday-first grid of whole weeks around the month.
  const lead = (first.getDay() + 6) % 7;
  const cells = Math.ceil((lead + new Date(year, month + 1, 0).getDate()) / 7) * 7;
  const days = Array.from({ length: cells }, (_, i) => new Date(year, month, 1 - lead + i));
  const weeks = Array.from({ length: cells / 7 }, (_, w) => days.slice(w * 7, w * 7 + 7));

  const [entries, scheduled] = await Promise.all([
    listCalendar(days[0], new Date(year, month, 1 - lead + cells)),
    listScheduled(),
  ]);

  const byDay = new Map<string, ArticleListRow[]>();
  for (const row of entries) {
    const at = dateOf(row);
    if (!at) continue;
    const key = dayKey(at);
    byDay.set(key, [...(byDay.get(key) ?? []), row]);
  }
  const inMonth = (d: Date) => d.getFullYear() === year && d.getMonth() === month;
  const monthEntries = entries.filter((row) => {
    const at = dateOf(row);
    return at !== null && inMonth(at);
  });
  const scheduledCount = monthEntries.filter((row) => row.status === 'scheduled').length;
  const publishedCount = monthEntries.length - scheduledCount;
  const todayKey = dayKey(now);
  // Below md the grid gives way to this agenda: days with articles, plus today as a landmark.
  const agenda = days.filter(
    (d) => inMonth(d) && (byDay.has(dayKey(d)) || (monthEntries.length > 0 && dayKey(d) === todayKey)),
  );

  const monthLabel = monthFormat.format(first);
  const previous = new Date(year, month - 1, 1);
  const next = new Date(year, month + 1, 1);
  const isThisMonth = monthKey(first) === monthKey(now);
  const notice = one(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Calendar"
        description={`What is scheduled and what went live, day by day. Times are in ${timeZoneName(now)}.`}
      />

      {notice && (
        <Notice
          tone={one(params.tone) === 'error' ? 'error' : 'ok'}
          dismissHref={isThisMonth ? '/admin/calendar' : `/admin/calendar?month=${monthKey(first)}`}
        >
          {notice}
        </Notice>
      )}

      <section aria-labelledby="calendar-month" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border pb-3">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="calendar-month" className="text-lg font-semibold text-ink">
              {monthLabel}
            </h2>
            <p className="font-mono text-xs tabular-nums text-ink-muted">
              {scheduledCount} scheduled · {publishedCount} published
            </p>
          </div>
          <nav aria-label="Months" className="flex items-center gap-1">
            <Link
              href={`/admin/calendar?month=${monthKey(previous)}`}
              aria-label={`Previous month, ${monthFormat.format(previous)}`}
              title="Previous month"
              className={buttonClass('quiet', 'icon')}
            >
              <FiChevronLeft aria-hidden className="h-4 w-4" />
            </Link>
            <Link href="/admin/calendar" className={buttonClass('secondary', 'sm')}>
              Today
            </Link>
            <Link
              href={`/admin/calendar?month=${monthKey(next)}`}
              aria-label={`Next month, ${monthFormat.format(next)}`}
              title="Next month"
              className={buttonClass('quiet', 'icon')}
            >
              <FiChevronRight aria-hidden className="h-4 w-4" />
            </Link>
          </nav>
        </div>

        {monthEntries.length === 0 && (
          <EmptyState
            title={`Nothing on the calendar in ${monthLabel}`}
            action={
              <Link href="/admin/articles?status=ready" className={buttonClass('secondary')}>
                Articles ready to schedule
              </Link>
            }
          >
            To schedule an article, open it and set a time under Publishing in its margin. Scheduled articles appear here in gold,
            and published ones with a globe.
          </EmptyState>
        )}

        <table className="hidden w-full table-fixed border-collapse md:table">
          <caption className="sr-only">{monthLabel}, Monday to Sunday</caption>
          <thead>
            <tr>
              {WEEKDAYS.map(([short, long]) => (
                <th key={short} scope="col" className={cn(ledgerHead, 'px-2')}>
                  <abbr title={long} className="no-underline">
                    {short}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={dayKey(week[0])}>
                {week.map((day) => {
                  const key = dayKey(day);
                  const isToday = key === todayKey;
                  const outside = !inMonth(day);
                  const items = byDay.get(key) ?? [];
                  return (
                    <td
                      key={key}
                      aria-current={isToday ? 'date' : undefined}
                      className={cn(
                        'h-24 border-b border-l border-border p-1.5 align-top first:border-l-0',
                        outside && 'bg-ink/[0.03]',
                      )}
                    >
                      <time
                        dateTime={key}
                        className={cn(
                          'inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full px-1 font-mono text-xs tabular-nums',
                          isToday ? 'bg-ink text-bg' : outside ? 'text-ink-muted' : 'text-ink-secondary',
                        )}
                      >
                        <span className="sr-only">
                          {dayFormat.format(day)}
                          {isToday ? ', today' : ''}
                        </span>
                        <span aria-hidden>{day.getDate()}</span>
                      </time>
                      {items.length > 0 && (
                        <ul className="mt-1 space-y-1">
                          {items.map((row) => (
                            <li key={row.id}>
                              <Entry row={row} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        {agenda.length > 0 && (
          <ol aria-label={`${monthLabel}, day by day`} className="md:hidden">
            {agenda.map((day) => {
              const key = dayKey(day);
              const isToday = key === todayKey;
              const items = byDay.get(key) ?? [];
              return (
                <li
                  key={key}
                  aria-current={isToday ? 'date' : undefined}
                  className="flex gap-4 border-b border-border py-3 first:pt-0"
                >
                  <h3 className="w-12 shrink-0 text-center">
                    <time dateTime={key}>
                      <span className="sr-only">
                        {dayFormat.format(day)}
                        {isToday ? ', today' : ''}
                      </span>
                      <span aria-hidden className="block font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                        {weekdayFormat.format(day)}
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          'mt-0.5 inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-1 font-mono text-sm tabular-nums',
                          isToday ? 'bg-ink text-bg' : 'text-ink',
                        )}
                      >
                        {day.getDate()}
                      </span>
                    </time>
                  </h3>
                  {items.length > 0 ? (
                    <ul className="min-w-0 flex-1 space-y-1.5">
                      {items.map((row) => (
                        <li key={row.id}>
                          <Entry row={row} roomy />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="min-w-0 flex-1 py-1 text-sm text-ink-muted">Nothing scheduled today.</p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <Section
        id="upcoming"
        title="Upcoming"
        action={<span className="font-mono text-xs tabular-nums text-ink-muted">{scheduled.length} scheduled</span>}
      >
        {scheduled.length > 0 ? (
          <ol>
            {scheduled.map((row) => {
              const at = row.scheduledFor;
              return (
                <li
                  key={row.id}
                  className="flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  {at ? (
                    <time
                      dateTime={at.toISOString()}
                      className="shrink-0 font-mono text-xs tabular-nums text-ink-secondary sm:w-44"
                    >
                      {upcomingLabel(at, now)}
                    </time>
                  ) : (
                    <span className="shrink-0 font-mono text-xs text-ink-muted sm:w-44">No time set</span>
                  )}
                  <Link
                    href={`/admin/articles/${row.id}`}
                    data-page-title={row.title}
                    className="min-w-0 break-words text-sm font-medium text-ink transition-colors hover:text-accent"
                  >
                    {titleOf(row)}
                  </Link>
                  {row.categoryName && <span className={cn(labelText, 'shrink-0 sm:ml-auto')}>{row.categoryName}</span>}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="py-4 text-sm text-ink-secondary">
            Nothing is scheduled. Open an article that is ready and set a time under Publishing in its margin.
          </p>
        )}
      </Section>
    </div>
  );
}
