import Image from 'next/image';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MaskLines, Reveal } from '@/components/motion/Reveal';

export async function Hero() {
  const settings = await getSettings();
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-var(--header-height)-var(--banner-height))] items-center pt-[calc(var(--header-height)+var(--banner-height))]"
    >
      <Container className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-eyebrow uppercase tracking-wider text-ink-secondary">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                {settings.hero.availability}
                <span aria-hidden className="h-px w-8 bg-border" />
                {settings.role}
              </p>
            </Reveal>

            <h1 className="mt-6 font-display text-display text-ink">
              <MaskLines lines={settings.hero.headline} />
            </h1>

            <Reveal delay={0.35} className="mt-8 max-w-measure">
              <p className="text-lead text-ink-secondary">{settings.hero.intro}</p>
            </Reveal>

            <Reveal delay={0.45} className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton href="/#work" variant="primary">
                View work
              </MagneticButton>
              <MagneticButton href="/#contact" variant="ghost">
                Get in touch
              </MagneticButton>
              <a
                href={settings.resume}
                download
                className="font-mono text-caption uppercase tracking-wider text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
              >
                Résumé ↓
              </a>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.2} y={24}>
              <figure className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-surface">
                  <Image
                    src="/images/profile.webp"
                    alt="Portrait of Vijay Akash M"
                    fill
                    priority
                    sizes="(max-width: 1024px) 80vw, 400px"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
                  {settings.heroMeta.map((m) => (
                    <div key={m.label} className="flex flex-col gap-0.5">
                      <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                        {m.label}
                      </span>
                      <span className="text-caption text-ink">{m.value}</span>
                    </div>
                  ))}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
