import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { StatBlock } from '@/components/ui/StatBlock';
import { Reveal } from '@/components/motion/Reveal';

export async function TrustStrip() {
  const settings = await getSettings();
  return (
    <section aria-label="At a glance" className="border-y border-border bg-surface/50">
      <Container className="py-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-4">
            <p className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              Currently
            </p>
            <p className="mt-2 max-w-[24ch] text-body text-ink">
              Senior Associate Technology L1 at Publicis Sapient, building systems at scale.
            </p>
          </Reveal>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {settings.metrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.06}>
                <StatBlock value={m.value} label={m.label} />
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
