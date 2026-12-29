import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Home-page section, opening 96px below the one before it. Sections carry top space only, so
 * neighbours never add their gaps together, and the negative scroll margin cancels it, so an
 * anchor jump lands on the heading, 48px under the top bar (`scroll-padding-top`).
 */
export function Section({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn('pt-24 -scroll-mt-24', className)}>
      {children}
    </section>
  );
}
