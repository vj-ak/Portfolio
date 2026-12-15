import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Reveal } from '@/components/motion/Reveal';
import { DeferredItalic } from '@/components/site/DeferredItalic';

export async function About() {
  const settings = await getSettings();
  return (
    <Section id="about">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
          <div className="min-w-0 lg:col-span-6">
            <Reveal>
              <h2 className="font-display text-h2 text-ink">{settings.about.lead}</h2>
            </Reveal>

            <div className="mt-4 flex max-w-measure flex-col gap-5 text-lead text-ink-secondary">
              {settings.about.body.map((para, i) => (
                <Reveal key={i} delay={0.1 + i * 0.05}>
                  <p>{para}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2}>
              <blockquote className="mt-10 border-l-2 border-accent pl-6 font-display-italic text-h3 italic text-ink">
                “{settings.about.quote}”
              </blockquote>
            </Reveal>
            {/* Fetches the quote's italic face after the page settles; other pages never load it. */}
            <DeferredItalic />
          </div>

          <div className="min-w-0 lg:col-span-5 lg:col-start-8">
            {settings.aboutFacts.length > 0 && (
              <Reveal delay={0.15}>
                <dl className="flex flex-col border-b border-border">
                  {settings.aboutFacts.map((fact) => (
                    <div
                      key={fact.label}
                      className="flex items-baseline justify-between gap-6 border-t border-border py-4"
                    >
                      <dt className="shrink-0 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                        {fact.label}
                      </dt>
                      <dd className="min-w-0 text-right text-caption text-ink">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
