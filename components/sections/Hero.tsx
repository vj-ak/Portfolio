import type { CSSProperties } from 'react';
import Link from 'next/link';
import { fillExperience } from '@/lib/career';
import { homeHeader } from '@/lib/page-header';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { MetaList } from '@/components/ui/MetaList';
import { pill } from '@/components/ui/pill';
import { IntroMark } from '@/components/motion/IntroMark';
import { HeadlineLetters } from '@/components/motion/Reveal';
import { HeroPortrait } from './HeroPortrait';
import { WorkFan } from './WorkFan';

// The statement, introduction and actions follow the name, all within 1.2s.
const wait = (ms: number) => ({ '--wait': `${ms}ms` }) as CSSProperties;

const textLink =
  'tap-target relative font-mono text-label uppercase tracking-wider text-ink-secondary underline decoration-ink-muted underline-offset-4 transition-colors pointer:text-ink';

export async function Hero() {
  const settings = await getSettings();
  const { title, lead } = homeHeader(settings.name, settings.hero.headline);
  return (
    <section id="top" className="relative overflow-x-clip">
      <div
        aria-hidden="true"
        className="home-intro fixed inset-0 z-[90] items-center overflow-hidden"
      >
        <Container>
          <div className="site-grid items-center gap-y-6">
            <IntroMark />
            <div className="home-intro-copy col-span-2 row-start-1 min-w-0 lg:col-span-6">
              <div className="home-intro-name text-balance font-display text-headline [overflow-wrap:anywhere]">{settings.name}</div>
              <div className="relative mt-[min(1.5rem,6svh)] pt-[min(1.5rem,6svh)]">
                <svg
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[min(2rem,9svh)] w-full -translate-y-1/2"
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
                <p className="font-mono text-label uppercase tracking-wider">Engineering portfolio</p>
              </div>
            </div>
          </div>
        </Container>
      </div>
      <div className="flex min-h-svh items-center pt-[calc(var(--header-height)+var(--banner-height))]">
        <Container className="py-12">
          <div className="site-grid gap-y-6 lg:items-start">
            <div className="hero-heading relative z-10 min-w-0 lg:col-span-6 lg:col-start-1 lg:row-start-1">
              <h1 aria-label={title} data-name={settings.name ? '' : undefined} className="font-display text-headline text-ink">
                <HeadlineLetters text={title} />
              </h1>
              {lead && (
                <p
                  className="rise-in mt-4 max-w-[16em] text-balance font-display text-heading text-ink-secondary"
                  style={wait(480)}
                >
                  {lead}
                </p>
              )}
            </div>

            <div className="relative z-10 min-w-0 lg:col-span-6">
              <p className="rise-in max-w-measure text-body text-ink-secondary" style={wait(860)}>
                {settings.hero.intro}
              </p>

              <div
                id="hero-actions"
                className="rise-in mt-6 flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap sm:items-center lg:mt-12"
                style={wait(920)}
              >
                <Link href="/#work" className={pill.primary}>
                  View work
                </Link>
                <div className="flex flex-wrap items-center gap-6">
                  <Link href="/#contact" className={textLink}>
                    Get in touch
                  </Link>
                  {settings.resume && (
                    <a href={settings.resume} download className={textLink}>
                      Résumé (PDF)
                    </a>
                  )}
                </div>
              </div>
            </div>

            <HeroPortrait backdrop={<WorkFan />} />
          </div>
        </Container>
      </div>

      <Container className="pb-12">
        <div className="border-t border-border pt-6">
          <MetaList separator="rule" className="font-mono text-label uppercase tracking-wider text-ink-secondary">
            <span>{settings.role}</span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
              {settings.hero.availability}
            </span>
          </MetaList>
          <dl className="site-grid mt-6 gap-y-4">
            {settings.heroMeta.map((m) => (
              <div key={m.label} className="col-span-2 flex min-w-0 flex-col gap-1 sm:col-span-1 lg:col-span-3">
                <dt className="font-mono text-label uppercase tracking-wider text-ink-muted">
                  {m.label}
                </dt>
                <dd className="text-body text-ink">{fillExperience(m.value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
