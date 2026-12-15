import Link from 'next/link';
import { articleHeader, pageHeaderData } from '@/lib/page-header';
import type { Post } from '@/lib/types';
import { readingTime } from '@/lib/utils';
import { MetaList } from '@/components/ui/MetaList';

/**
 * One part of a series ledger, built like WritingRow: the title leads in reading order, then its
 * place in the series, date and reading time, which move into the ledger's left column from lg.
 * `post` fills in the details; without it the row still names and links the part.
 */
export function SeriesPartRow({
  number,
  title,
  slug,
  post,
}: {
  number: number;
  title: string;
  slug: string;
  post?: Post;
}) {
  return (
    <Link
      href={`/writing/${slug}/`}
      {...pageHeaderData(post ? articleHeader(post) : { title })}
      className="group grid gap-y-3 border-t border-border py-6 lg:grid-cols-12 lg:gap-x-8"
    >
      <h2 className="min-w-0 font-display text-h3 text-ink transition-colors group-hover:text-accent lg:col-span-9 lg:col-start-4">
        {title}
      </h2>
      <MetaList className="min-w-0 font-mono text-eyebrow uppercase text-ink-muted lg:col-span-3 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <span>Part {number}</span>
        {post && <span>{post.date}</span>}
        {post && <span>{post.readingTime || readingTime(post.content)} min read</span>}
      </MetaList>
      {post?.excerpt && (
        <p className="min-w-0 max-w-measure text-body text-ink-secondary lg:col-span-9 lg:col-start-4">
          {post.excerpt}
        </p>
      )}
    </Link>
  );
}
