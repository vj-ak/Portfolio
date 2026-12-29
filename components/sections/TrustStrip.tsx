import { fillExperience, LIVE_EXPERIENCE } from '@/lib/career';
import { getSettings } from '@/lib/settings';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { StatBlock } from '@/components/ui/StatBlock';
import { Reveal } from '@/components/motion/Reveal';
import { LiveExperience } from './LiveExperience';

/** On the home page's scroll stage this section holds for a screen while its figures take turns (ScrollStage). */
export async function TrustStrip() {
  const settings = await getSettings();
  return (
    <section
      aria-label="At a glance"
      className={cn('border-y border-border bg-surface', settings.metrics.length > 1 && 'glance')}
    >
      <Container className="glance-pin py-12">
        <div className="site-grid gap-y-6 lg:items-center">
          <Reveal className="lg:col-span-4">
            <p className="font-mono text-label uppercase tracking-wider text-ink-muted">
              Currently
            </p>
            <p className="glance-now mt-2 max-w-[24ch] text-body text-ink">
              Senior Associate Technology L1 at Publicis Sapient, building systems at scale.
            </p>
          </Reveal>

          <div className="glance-steps site-subgrid gap-y-6 lg:col-span-8">
            {settings.metrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.06} className="col-span-2 sm:col-span-1 lg:col-span-2">
                {m.value.trim() === LIVE_EXPERIENCE ? (
                  <LiveExperience label={m.label} startedAt={Date.now()} />
                ) : (
                  <StatBlock value={fillExperience(m.value)} label={m.label} className="glance-step" />
                )}
              </Reveal>
            ))}
            <span aria-hidden="true" className="glance-line">
              <span />
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
