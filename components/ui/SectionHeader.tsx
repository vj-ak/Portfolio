import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from '@/components/motion/Reveal';

export function SectionHeader({
  id,
  title,
  intro,
  className,
}: {
  id?: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
}) {
  return (
    <header id={id} className={cn('flex flex-col gap-4', className)}>
      <Reveal>
        <h2 className="max-w-[20ch] font-display text-h2 text-ink">{title}</h2>
      </Reveal>
      {intro ? (
        <Reveal delay={0.05}>
          <p className="max-w-measure text-lead text-ink-secondary">{intro}</p>
        </Reveal>
      ) : null}
    </header>
  );
}
