import type { IconType } from 'react-icons';
import { FiChevronDown, FiChevronRight } from 'react-icons/fi';
import { LuActivity, LuHammer, LuPlug, LuRepeat, LuSearch, LuTarget, LuUsers } from 'react-icons/lu';
import { fdeFlow, fdeLoop, type FlowStep } from '@/lib/data/fde-flow';
import { Reveal } from '@/components/motion/Reveal';

const stepIcons: Record<FlowStep['id'], IconType> = {
  discover: LuSearch,
  scope: LuTarget,
  build: LuHammer,
  integrate: LuPlug,
  pilot: LuUsers,
  operate: LuActivity,
};

const node = 'grid size-11 shrink-0 place-items-center rounded-full border border-ink-muted text-accent';

/**
 * The forward-deployed flow: a row of steps from lg, joined by arrows, with a dashed line carrying the
 * last step back to the first. Below lg it runs down the page and the return is its closing line.
 */
export function DeploymentFlow() {
  return (
    <Reveal className="mt-12">
      <div className="relative lg:pt-12">
        <span aria-hidden="true" className="flow-return">
          <FiChevronDown className="absolute -bottom-1 -left-2 h-4 w-4" />
        </span>

        <ol role="list" className="site-grid">
          {fdeFlow.map((step, i) => {
            const Icon = stepIcons[step.id];
            const last = i === fdeFlow.length - 1;
            return (
              <li
                key={step.id}
                className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 pb-12 lg:col-span-2 lg:row-span-5 lg:grid-cols-1 lg:grid-rows-subgrid lg:pb-0"
              >
                <span aria-hidden="true" className="absolute bottom-0 left-[1.375rem] top-11 w-px bg-ink-muted lg:hidden" />
                {!last && (
                  <span
                    aria-hidden="true"
                    className="flow-link absolute left-11 right-[calc(var(--grid-gap)*-1)] top-[1.375rem] hidden h-px bg-ink-muted lg:block"
                  >
                    <FiChevronRight className="absolute -right-1 -top-2 h-4 w-4 text-ink-muted" />
                  </span>
                )}
                <span className={node}>
                  <Icon aria-hidden="true" focusable="false" className="h-5 w-5" />
                </span>
                <div className="min-w-0 pt-2 lg:contents">
                  <h3 className="font-display text-subheading text-ink lg:mt-4">{step.title}</h3>
                  <p className="mt-2 max-w-measure text-body text-ink lg:text-label">{step.detail}</p>
                  <ul role="list" className="mt-4 flex max-w-measure flex-col gap-2 text-label text-ink-secondary">
                    {step.actions.map((action) => (
                      <li key={action} className="relative pl-4">
                        <span aria-hidden="true" className="absolute left-0 top-[0.75em] h-px w-2 bg-accent" />
                        {action}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 max-w-measure border-t border-border pt-4 text-label text-ink">
                    <span className="mb-1 block font-mono uppercase tracking-wider text-ink-muted">Outcome</span>
                    {step.outcome}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="flow-loop flex items-start gap-4 text-body text-ink lg:text-label">
          <span className={`${node} lg:hidden`}>
            <LuRepeat aria-hidden="true" focusable="false" className="h-5 w-5" />
          </span>
          <span className="pt-2 lg:bg-bg lg:px-4 lg:pt-0">{fdeLoop}</span>
        </p>
      </div>
    </Reveal>
  );
}
