import Link from 'next/link';
import { FiStar } from 'react-icons/fi';
import { articleHeader, pageHeaderData } from '@/lib/page-header';
import type { Post } from '@/lib/types';
import { readingTime } from '@/lib/utils';
import { MetaList } from '@/components/ui/MetaList';

/**
 * One row of a writing ledger. The title leads in reading order; from lg the meta row moves
 * into the ledger's left column (3/9) while the title, excerpt and topics share the content column.
 */
export function WritingRow({ post, heading: Heading = 'h3' }: { post: Post; heading?: 'h2' | 'h3' }) {
  return (
    <Link
      href={`/writing/${post.slug}`}
      {...pageHeaderData(articleHeader(post))}
      className="site-grid group gap-y-2 border-t border-border py-6"
    >
      <Heading className="min-w-0 max-w-measure font-display text-subheading text-ink transition-colors group-pointer:text-accent lg:col-span-9 lg:col-start-4">
        {post.title}
      </Heading>
      <MetaList className="min-w-0 font-mono text-label uppercase tracking-wider text-ink-muted lg:col-span-3 lg:col-start-1 lg:row-span-3 lg:row-start-1">
        {post.pinned && (
          <span className="inline-flex items-center gap-1 text-ink">
            <FiStar aria-hidden className="h-3.5 w-3.5 fill-foil text-foil-contrast" strokeWidth={1.5} />
            Featured
          </span>
        )}
        <span>{post.date}</span>
        <span>{post.readingTime || readingTime(post.content)} min read</span>
      </MetaList>
      <p className="min-w-0 max-w-measure text-body text-ink-secondary lg:col-span-9 lg:col-start-4">
        {post.excerpt}
      </p>
      <div className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 lg:col-span-9 lg:col-start-4 lg:mt-1">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="min-w-0 font-mono text-label uppercase tracking-wider text-ink-muted [overflow-wrap:anywhere]"
          >
            {tag}
          </span>
        ))}
      </div>
    </Link>
  );
}
