import { FiChevronRight } from 'react-icons/fi';
import type { ArchitectureDiagram as Diagram } from '@/lib/types';
import { cn } from '@/lib/utils';

const kindLabel: Record<NonNullable<Diagram['pipeline'][number]['kind']>, string> = {
  client: 'Client',
  service: 'Service',
  ai: 'Model',
  data: 'Data',
};

export function ArchitectureDiagram({
  diagram,
  className,
}: {
  diagram: Diagram;
  className?: string;
}) {
  return (
    // Described in full by the preceding summary paragraph; decorative here.
    <div
      aria-hidden="true"
      className={cn('rounded-lg border border-border bg-surface/50 p-6 sm:p-8', className)}
    >
      <ol className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
        {diagram.pipeline.map((node, i) => {
          const isAi = node.kind === 'ai';
          return (
            <li key={i} className="flex flex-col md:flex-1 md:flex-row md:items-stretch">
              <div className="flex flex-1 flex-col gap-1.5 rounded-md border border-border bg-bg px-4 py-4">
                {node.kind && (
                  <span
                    className={cn(
                      'font-mono text-eyebrow uppercase tracking-wider',
                      isAi ? 'text-accent' : 'text-ink-muted',
                    )}
                  >
                    {kindLabel[node.kind]}
                  </span>
                )}
                <span className="text-body font-medium leading-snug text-ink">{node.label}</span>
                {node.sub && (
                  <span className="font-mono text-caption text-ink-secondary">{node.sub}</span>
                )}
              </div>
              {i < diagram.pipeline.length - 1 && (
                <span className="flex items-center justify-center py-1 text-ink-muted md:px-2">
                  <FiChevronRight className="h-4 w-4 rotate-90 md:rotate-0" />
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {diagram.stores && diagram.stores.length > 0 && (
        <div className="mt-6 border-t border-border pt-6">
          <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
            Data &amp; storage
          </span>
          <ul className="mt-4 flex flex-wrap gap-2">
            {diagram.stores.map((store, i) => (
              <li
                key={i}
                className="flex flex-col gap-0.5 rounded-md border border-border bg-bg px-3 py-2"
              >
                <span className="text-caption text-ink">{store.label}</span>
                {store.sub && (
                  <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                    {store.sub}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
