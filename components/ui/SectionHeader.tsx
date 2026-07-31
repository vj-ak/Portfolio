import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from '@/components/motion/Reveal';

export function SectionHeader({
  num,
  id,
  title,
  intro,
  className,
  align = 'left',
}: {
  num: string;
  id?: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
  align?: 'left' | 'right';
}) {
  return (
    <header
      id={id}
      className={cn(
        'flex flex-col gap-4',
        align === 'right' && 'items-end text-right',
        className,
      )}
    >
      <Reveal>
        <span className="flex items-center gap-3 font-mono text-eyebrow uppercase text-ink-muted">
          <span className="text-accent">{num}</span>
          <span aria-hidden className="h-px w-8 bg-border" />
        </span>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="max-w-[20ch] font-display text-h2 text-ink">{title}</h2>
      </Reveal>
      {intro ? (
        <Reveal delay={0.1}>
          <p className="max-w-measure text-lead text-ink-secondary">{intro}</p>
        </Reveal>
      ) : null}
    </header>
  );
}
