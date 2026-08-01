import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/motion/Reveal';

export async function About() {
  const settings = await getSettings();
  return (
    <section id="about" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="flex items-center gap-3 font-mono text-eyebrow uppercase text-ink-muted">
                <span className="text-accent">01</span>
                <span aria-hidden className="h-px w-8 bg-border" />
                About
              </span>
            </Reveal>

            <Reveal delay={0.05}>
              <p className="mt-8 max-w-[24ch] font-display text-h1 leading-[1.1] text-ink">
                {settings.about.lead}
              </p>
            </Reveal>

            <div className="mt-8 flex max-w-measure flex-col gap-5 text-lead text-ink-secondary">
              {settings.about.body.map((para, i) => (
                <Reveal key={i} delay={0.1 + i * 0.05}>
                  <p>{para}</p>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.2}>
              <blockquote className="mt-10 border-l-2 border-accent pl-6 font-display text-h3 italic text-ink">
                “{settings.about.quote}”
              </blockquote>
            </Reveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <Reveal delay={0.15}>
              <dl className="flex flex-col">
                {settings.aboutFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-6 border-t border-border py-4"
                  >
                    <dt className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                      {fact.label}
                    </dt>
                    <dd className="text-right text-caption text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
