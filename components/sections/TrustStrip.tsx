import { getGlanceFigures } from '@/lib/glance';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { StatBlock } from '@/components/ui/StatBlock';
import { Reveal } from '@/components/motion/Reveal';
import { LiveExperience } from './LiveExperience';

/**
 * On the home page's scroll stage this section holds for a screen while its figures take turns, each
 * with its own note beside it (ScrollStage). Standing still, it is a row of figures: the first note
 * leads and the others sit under their figures, which is also how screen readers get them.
 */
export async function TrustStrip() {
  const figures = await getGlanceFigures();
  if (figures.length === 0) return null;
  const lead = figures[0].note;
  return (
    <section
      aria-label="At a glance"
      className={cn('border-y border-border bg-surface', figures.length > 1 && 'glance')}
    >
      <Container className="glance-pin py-12">
        <div className="site-grid gap-y-6 lg:items-center">
          <Reveal className="glance-notes lg:col-span-4">
            {figures.map((figure, i) => {
              const note = figure.note ?? lead;
              return (
                <div key={figure.label} aria-hidden={i > 0 || undefined} className="glance-note">
                  {note && (
                    <>
                      <p className="font-mono text-label uppercase tracking-wider text-ink-muted">{note.caption}</p>
                      <p className="glance-now mt-2 max-w-[24ch] text-body text-ink">{note.text}</p>
                    </>
                  )}
                </div>
              );
            })}
          </Reveal>

          <div className="glance-steps site-subgrid gap-y-6 lg:col-span-8">
            {figures.map((figure, i) => (
              <Reveal key={figure.label} delay={i * 0.06} className="col-span-2 sm:col-span-1 lg:col-span-2">
                {figure.value === null ? (
                  <LiveExperience label={figure.label} startedAt={Date.now()} />
                ) : (
                  <StatBlock value={figure.value} label={figure.label} className="glance-step" />
                )}
                {i > 0 && figure.note && (
                  <p className="glance-detail mt-2 max-w-[28ch] text-label text-ink-muted">{figure.note.text}</p>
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
