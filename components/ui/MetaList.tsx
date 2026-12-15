import { Children, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const GUTTER = {
  dot: { row: '-ms-[2.5em]', item: 'ps-[2.5em]' },
  rule: { row: '-ms-12', item: 'ps-12' },
};

/**
 * A wrapping row of metadata with separators between items. Each separator
 * sits in its item's leading (inline-start) gutter, and the row is shifted into
 * a clipped wrapper, so the separator at the start of every line falls outside
 * the clip and a wrapped row never ends or starts on a dangling separator, in
 * either text direction. Items longer than the row wrap inside themselves.
 */
export function MetaList({
  children,
  separator = 'dot',
  className,
}: {
  children: ReactNode;
  separator?: 'dot' | 'rule';
  className?: string;
}) {
  const items = Children.toArray(children).filter((child) => child !== '');
  const gutter = GUTTER[separator];

  return (
    <div className={cn('overflow-hidden', className)}>
      <div className={cn('flex flex-wrap items-center gap-y-1', gutter.row)}>
        {items.map((item, i) => (
          <span key={i} className={cn('relative max-w-full [overflow-wrap:anywhere]', gutter.item)}>
            {separator === 'dot' ? (
              <span aria-hidden className="absolute start-0 top-0 w-[2.5em] text-center">
                ·
              </span>
            ) : (
              <span aria-hidden className="absolute start-3 top-1/2 h-px w-6 bg-border" />
            )}
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
