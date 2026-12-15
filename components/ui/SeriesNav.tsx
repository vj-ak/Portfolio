import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { MetaList } from '@/components/ui/MetaList';

/** Where an article sits in its series: the series' published parts in order, and its own index. */
export type SeriesPlace = {
  name: string;
  slug: string;
  parts: { title: string; slug: string }[];
  index: number;
};

export function seriesHref(slug: string): string {
  return `/writing/series/${slug}/`;
}

// Matches the ledger's NextRow: relation in the meta column (1–3), destination from column 4.
const row = 'grid items-baseline gap-x-4 gap-y-1 border-t border-border py-5 md:grid-cols-12 lg:gap-x-8';
const meta = 'min-w-0 font-mono text-eyebrow uppercase text-ink-muted md:col-span-3';

/** "Part 2 of 4 in <series>", set under an article's meta row. */
export function SeriesLine({ place, className }: { place: SeriesPlace; className?: string }) {
  return (
    <p className={cn('text-caption text-ink-secondary', className)}>
      Part {place.index + 1} of {place.parts.length} in{' '}
      <Link
        href={seriesHref(place.slug)}
        data-page-title={place.name}
        className="text-accent underline decoration-1 underline-offset-[3px] [overflow-wrap:anywhere] hover:decoration-2"
      >
        {place.name}
      </Link>
    </p>
  );
}

/**
 * The series after an article, as a ruled ledger: every published part in order, this article
 * marked as the reader's place, and its neighbours labelled and linked as the previous and next parts.
 */
export function SeriesNav({ place, className }: { place: SeriesPlace; className?: string }) {
  const { name, slug, parts, index } = place;
  return (
    <nav aria-labelledby="article-series" className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <h2 id="article-series" className="min-w-0 font-display text-title text-ink">
          {name}
        </h2>
        <Link
          href={seriesHref(slug)}
          data-page-title={name}
          className="tap-target group relative inline-flex shrink-0 items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
        >
          Series overview
          <FiArrowRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      </div>

      <ol className="mt-8">
        {parts.map((part, i) => {
          if (i === index) {
            return (
              <li key={part.slug}>
                <div aria-current="page" className={row}>
                  <MetaList className={meta}>
                    <span>Part {i + 1}</span>
                    <span className="text-accent">Current</span>
                  </MetaList>
                  <span className="min-w-0 font-display text-h3 text-ink [overflow-wrap:anywhere] md:col-span-9">
                    {part.title}
                  </span>
                </div>
              </li>
            );
          }
          const relation = i === index - 1 ? 'prev' : i === index + 1 ? 'next' : undefined;
          return (
            <li key={part.slug}>
              <Link href={`/writing/${part.slug}/`} rel={relation} data-page-title={part.title} className={cn(row, 'group')}>
                <MetaList className={meta}>
                  <span>Part {i + 1}</span>
                  {relation && <span>{relation === 'prev' ? 'Previous' : 'Next'}</span>}
                </MetaList>
                <span className="flex min-w-0 items-center justify-between gap-4 md:col-span-9">
                  <span className="min-w-0 font-display text-h3 text-ink transition-colors [overflow-wrap:anywhere] group-hover:text-accent">
                    {part.title}
                  </span>
                  <FiArrowRight
                    aria-hidden
                    className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="border-t border-border" />
    </nav>
  );
}
