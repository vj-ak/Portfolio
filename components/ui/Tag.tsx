import { cn } from '@/lib/utils';

export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-sm border border-border px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-ink-secondary',
        className,
      )}
    >
      {children}
    </span>
  );
}
