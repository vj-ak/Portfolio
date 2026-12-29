import { cn } from '@/lib/utils';

// Figure type is for numbers; word values ("Deduplicated") overflow their column at that size.
const FIGURE = /^[~<>]?\d[\d.,]*\s?(?:%|\+|x|×|k|m)?$/i;

export function StatBlock({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  const trimmed = value.trim();
  // Short figures get the Stat size; long ones ("1,250,000+") drop to H3 so they fit a quarter column.
  const isFigure = FIGURE.test(trimmed) && trimmed.length <= 6;
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <span
        className={cn(
          'text-ink',
          isFigure ? 'font-display text-heading tabular-nums' : 'font-display text-subheading tabular-nums [overflow-wrap:anywhere]',
        )}
      >
        {value}
      </span>
      <span className="max-w-[22ch] text-label text-ink-secondary [overflow-wrap:anywhere]">
        {label}
      </span>
    </div>
  );
}
