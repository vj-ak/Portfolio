import { listCapabilities } from '@/lib/repositories/capabilities';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Reveal } from '@/components/motion/Reveal';

export async function Capabilities() {
  const capabilities = await listCapabilities();
  if (capabilities.length === 0) return null;
  return (
    <Section id="capabilities" rhythm="continue">
      <Container>
        <SectionHeader
          title="How I work"
          intro="Not a tool checklist — the areas I reach for, and what I use them to do."
        />

        <div className="mt-16">
          {capabilities.map((group, i) => (
            <Reveal key={group.title} delay={i * 0.05}>
              <div className="grid gap-x-4 gap-y-3 border-t border-border py-6 md:grid-cols-12 lg:gap-x-8">
                <h3 className="font-display text-h3 text-ink md:col-span-3">{group.title}</h3>
                <div className="min-w-0 md:col-span-9">
                  <p className="max-w-measure text-body text-ink-secondary">{group.blurb}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="min-w-0 font-mono text-caption text-ink-muted [overflow-wrap:anywhere]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Section>
  );
}
