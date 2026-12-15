import Image from 'next/image';
import type { CSSProperties } from 'react';
import { FiDownload } from 'react-icons/fi';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { MetaList } from '@/components/ui/MetaList';
import { MaskStatement } from '@/components/motion/Reveal';

const delay = (s: number, y?: number) =>
  ({ animationDelay: `${s}s`, ...(y ? { '--rise-y': `${y}px` } : {}) }) as CSSProperties;

export async function Hero() {
  const settings = await getSettings();
  // A cleared headline in the CMS would leave an empty h1; fall back to the name.
  const headline = settings.hero.headline.filter((line) => line.trim());
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100svh-var(--header-height)-var(--banner-height))] items-center pt-[calc(var(--header-height)+var(--banner-height))]"
    >
      <div
        aria-hidden="true"
        className="home-intro fixed inset-0 z-[90] place-items-center overflow-hidden px-6"
      >
        <div className="w-full max-w-[30rem]">
          <div className="text-balance font-display text-h1 [overflow-wrap:anywhere]">{settings.name}</div>
          <div className="relative mt-6 pt-5">
            <svg
              aria-hidden="true"
              className="home-intro-rule absolute inset-x-0 top-0 h-8 w-full -translate-y-1/2"
              viewBox="0 0 480 32"
              preserveAspectRatio="none"
              fill="none"
              strokeLinejoin="round"
            >
              <path
                d="M0 16H304l19-4 16 9 15-17-3 12 18-5-9 10 15-5h105 M339 21l4 7 10-6 M369 11l10-6 9 3"
                stroke="var(--color-spark)"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="m323 12 16 9 15-17-3 12 18-5-9 10 15-5"
                stroke="var(--color-foil)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <p className="font-mono text-eyebrow uppercase">Engineering portfolio</p>
          </div>
        </div>
      </div>
      <Container className="py-12 lg:py-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <h1 className="font-display text-display text-ink">
              <MaskStatement lines={headline.length > 0 ? headline : [settings.name]} />
            </h1>

            <div className="rise-in mt-8 max-w-measure" style={delay(0.35)}>
              <p className="text-lead text-ink-secondary">{settings.hero.intro}</p>
            </div>

            <div className="rise-in" style={delay(0.4)}>
              <MetaList
                separator="rule"
                className="mt-6 font-mono text-eyebrow uppercase text-ink-secondary"
              >
                <span>{settings.role}</span>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {settings.hero.availability}
                </span>
              </MetaList>
            </div>

            <div className="rise-in mt-10 flex flex-wrap items-center gap-4" style={delay(0.45)}>
              <MagneticButton href="/#work" variant="primary">
                View work
              </MagneticButton>
              <MagneticButton href="/#contact" variant="primary">
                Get in touch
              </MagneticButton>
              {settings.resume && (
                <a
                  href={settings.resume}
                  download
                  className="tap-target relative inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary underline-offset-4 hover:text-ink hover:underline"
                >
                  Résumé (PDF)
                  <FiDownload aria-hidden className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rise-in" style={delay(0.2, 24)}>
              {/* Below lg the portrait sits beside its facts instead of filling the screen. */}
              <figure className="hero-portrait grid gap-4 sm:grid-cols-[5fr_7fr] sm:items-end sm:gap-x-8 lg:block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border bg-surface">
                  {/* Eager and high priority, not `priority`: see FigureFrame for why. */}
                  <Image
                    src="/images/profile.webp"
                    alt="Portrait of Vijay Akash M"
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 640px) calc(100vw - 3rem), (max-width: 1024px) 40vw, 440px"
                    className="object-cover object-top"
                  />
                </div>
                <figcaption className="grid grid-cols-2 gap-x-6 gap-y-3 lg:mt-4">
                  {settings.heroMeta.map((m) => (
                    <div key={m.label} className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                        {m.label}
                      </span>
                      <span className="text-caption text-ink">{m.value}</span>
                    </div>
                  ))}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
