'use client';

import { useLayoutEffect, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { holdProgress } from './progress';

/**
 * A page set in blind while it loads: its own rules, frames and fields stand in place and type is
 * drawn with `Bone`. Assistive technology hears what is loading instead of meeting the bars. With
 * `hold`, the navigation line keeps running until it is gone: for work that goes on preparing a
 * page after it has landed, such as the manuscript editor's first mount. The hold is taken in the
 * commit that brings the page, before the line next checks whether it may finish.
 */
export function Skeleton({
  label,
  hold = false,
  className,
  children,
}: {
  label: string;
  hold?: boolean;
  className?: string;
  children: ReactNode;
}) {
  useLayoutEffect(() => (hold ? holdProgress() : undefined), [hold]);
  return (
    <div className="skeleton">
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  );
}

/**
 * One line of type. It takes the text style of the element around it, so it stands exactly one
 * line tall. Use rem widths inside flex rows, where a percentage has nothing to measure against.
 */
export function Bone({ w = '100%', className }: { w?: string; className?: string }) {
  return (
    <span className={cn('block', className)}>
      <span className="bone" style={{ width: w }} />
    </span>
  );
}

/** A paragraph: one bone per line, the last usually short. */
export function Lines({ widths, className }: { widths: string[]; className?: string }) {
  return (
    <div className={className}>
      {widths.map((w, i) => (
        <Bone key={i} w={w} />
      ))}
    </div>
  );
}

/**
 * Text the client already knows before its page arrives (the homepage's own settings), set in its
 * real lines as transparent ink over a bar, so the skeleton wraps exactly as the page will.
 */
export function TextBone({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('bone-text', className)}>{children}</span>;
}
