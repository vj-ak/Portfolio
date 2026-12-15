import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { pageHeaderData, type PageHeader } from '@/lib/page-header';

/**
 * A ruled "where next" row (next project, related reading): the relation sits in the ledger's
 * meta column and the destination beside it. Stack rows and close the list with a rule. `page`
 * carries the destination's header for its skeleton, when the caller knows it.
 */
export function NextRow({ href, label, title, page }: { href: string; label: string; title: string; page?: PageHeader }) {
  return (
    <Link
      href={href}
      {...pageHeaderData(page ?? { title })}
      className="group grid items-baseline gap-x-4 gap-y-1 border-t border-border py-6 md:grid-cols-12 lg:gap-x-8"
    >
      <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted md:col-span-3">
        {label}
      </span>
      <span className="flex min-w-0 items-center justify-between gap-4 md:col-span-9">
        <span className="min-w-0 font-display text-h3 text-ink transition-colors [overflow-wrap:anywhere] group-hover:text-accent">
          {title}
        </span>
        <FiArrowRight
          aria-hidden
          className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
        />
      </span>
    </Link>
  );
}
