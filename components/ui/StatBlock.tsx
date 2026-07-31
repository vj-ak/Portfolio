import { cn } from '@/lib/utils';

export function StatBlock({
  value,
  label,
  className,
}: {
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <span className="font-display text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] leading-none text-ink">
        {value}
      </span>
      <span className="max-w-[22ch] text-caption text-ink-secondary">{label}</span>
    </div>
  );
}
