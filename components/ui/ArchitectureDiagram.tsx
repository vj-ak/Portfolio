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
  const nodes = diagram.pipeline.length;
  // The flow runs as a row only at the panel width that fits this many nodes (globals.css);
  // longer pipelines always stack.
  const fit = nodes <= 4 ? 'arch-pipeline--fit-4' : nodes === 5 ? 'arch-pipeline--fit-5' : '';
  return (
    // Described in full by the preceding summary paragraph; decorative here.
    <div
      aria-hidden="true"
      className={cn('arch-diagram rounded-lg border border-border bg-surface p-6 sm:p-8', className)}
    >
      <ol className={cn('arch-pipeline', fit)}>
        {diagram.pipeline.map((node, i) => {
          const isAi = node.kind === 'ai';
          return (
            <li key={i} className="arch-step">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-md border border-border bg-bg px-4 py-4">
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
                <span className="text-body font-medium leading-snug text-ink [text-wrap:balance]">{node.label}</span>
                {node.sub && (
                  <span className="font-mono text-caption text-ink-secondary">{node.sub}</span>
                )}
              </div>
              {i < diagram.pipeline.length - 1 && (
                <span className="arch-link text-ink-muted">
                  <FiChevronRight className="h-4 w-4" />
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
                className="flex min-w-0 max-w-full flex-col gap-0.5 rounded-md border border-border bg-bg px-3 py-2"
              >
                <span className="text-caption text-ink [overflow-wrap:anywhere]">{store.label}</span>
                {store.sub && (
                  <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted [overflow-wrap:anywhere]">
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
