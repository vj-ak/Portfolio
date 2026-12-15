import { cn } from '@/lib/utils';

export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center rounded-sm border border-border px-2.5 py-1 font-mono text-eyebrow uppercase text-ink-secondary [overflow-wrap:anywhere]',
        className,
      )}
    >
      {children}
    </span>
  );
}
