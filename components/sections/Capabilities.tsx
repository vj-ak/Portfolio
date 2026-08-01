import { listCapabilities } from '@/lib/repositories/capabilities';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/motion/Reveal';

export async function Capabilities() {
  const capabilities = await listCapabilities();
  return (
    <section id="capabilities" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <SectionHeader
          num="04"
          title="How I work"
          intro="Not a tool checklist — the areas I reach for, and what I use them to do."
        />

        <div className="mt-16 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {capabilities.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.05}>
              <div className="border-t border-border pt-6">
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-caption text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-h3 text-ink">{group.title}</h3>
                </div>
                <p className="mt-3 max-w-measure text-body text-ink-secondary">{group.blurb}</p>
                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="font-mono text-caption text-ink-muted transition-colors hover:text-ink"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
