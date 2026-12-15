import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Home-page section on the two-step vertical rhythm: a `chapter` opens a new part of the page
 * (96px, 128px from lg) and `continue` follows a related section (64px, 80px from lg).
 * Sections carry top space only, so neighbours never add their gaps together, and the
 * negative scroll margin lands an anchor jump on the heading, 48px under the top bar,
 * instead of on the empty space above it.
 */
const RHYTHM = {
  chapter: 'pt-24 -scroll-mt-16 lg:pt-32 lg:-scroll-mt-24',
  continue: 'pt-16 -scroll-mt-8 lg:pt-20 lg:-scroll-mt-12',
} as const;

export function Section({
  id,
  rhythm = 'chapter',
  className,
  children,
}: {
  id: string;
  rhythm?: keyof typeof RHYTHM;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn(RHYTHM[rhythm], className)}>
      {children}
    </section>
  );
}
