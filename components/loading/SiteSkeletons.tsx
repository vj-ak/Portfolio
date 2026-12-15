'use client';

import { FiArrowLeft } from 'react-icons/fi';
import type { PageHeader } from '@/lib/page-header';
import { cn } from '@/lib/utils';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { Container } from '@/components/ui/Container';
import { MetaList } from '@/components/ui/MetaList';
import { pill } from '@/components/ui/pill';
import { Tag } from '@/components/ui/Tag';
import { Bone, Lines, Skeleton, TextBone } from './Skeleton';

// Each skeleton is its page set in blind: the same container, paddings, grid lines, rules and
// figure frames, so the page fills in where the skeleton stood instead of jumping into place.
// Chrome shows as itself (the way back, a page's fixed name); only content waits as bars.

const page = 'pt-[calc(var(--header-height)+var(--banner-height))]';

/** The page's way back, exactly as it is drawn (an inline label inside a block, like the link). */
function BackLink({ label }: { label: string }) {
  return (
    <div>
      <span className="inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary">
        <FiArrowLeft aria-hidden className="h-4 w-4" />
        {label}
      </span>
    </div>
  );
}

function Frame({ aspect, className }: { aspect: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg border border-border bg-surface ${aspect} ${className ?? ''}`}>
      <span className="bone-well absolute inset-0" />
    </div>
  );
}

/**
 * A page's H1. When the link that led here carried the page's header (`pageHeaderData`), the title
 * is set in its real lines, balanced and broken as the heading will be, so everything below it
 * stands where it will; otherwise it waits as bars.
 */
function Title({ title, widths }: { title: string | undefined; widths: string[] }) {
  if (!title) return <Lines widths={widths} className="font-display text-h1" />;
  return (
    <div className="text-balance font-display text-h1 [overflow-wrap:anywhere]">
      <TextBone>{title}</TextBone>
    </div>
  );
}

/** A meta row in the real MetaList, its items set invisibly over bars so it wraps as the page's does. */
function MetaRow({ items, className }: { items: string[]; className: string }) {
  return (
    <MetaList className={cn('font-mono text-eyebrow uppercase text-transparent', className)}>
      {items.map((item, i) => (
        <TextBone key={i}>{item}</TextBone>
      ))}
    </MetaList>
  );
}

// What a page's header usually holds, for links that don't carry it: set invisibly, these wrap as
// a typical article's or case study's rows do at every width.
const TYPICAL_ARTICLE_META = ['Dec 23, 2025', '4 min read', 'Technical article'];
const TYPICAL_TOPICS = ['Agentic AI', 'Software engineering', 'Future of work'];
const TYPICAL_PROJECT_META = ['2024', 'Platform engineering', 'Lead engineer'];

/** A ledger row as WritingRow and SeriesPartRow set it: meta in columns 1–3, the rest from column 4. */
function LedgerRow({ title, excerpt, tags = true }: { title: string; excerpt: string[]; tags?: boolean }) {
  return (
    <div className="grid gap-y-3 border-t border-border py-6 lg:grid-cols-12 lg:gap-x-8">
      <div className="min-w-0 font-display text-h3 lg:col-span-9 lg:col-start-4">
        <Bone w={title} />
      </div>
      <div className="min-w-0 font-mono text-eyebrow lg:col-span-3 lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <Bone w="9rem" />
      </div>
      <Lines widths={excerpt} className="min-w-0 max-w-measure text-body lg:col-span-9 lg:col-start-4" />
      {tags && (
        <div className="flex flex-wrap gap-x-4 font-mono text-eyebrow lg:col-span-9 lg:col-start-4 lg:mt-1">
          <Bone w="4rem" />
          <Bone w="5.5rem" />
          <Bone w="3.5rem" />
        </div>
      )}
    </div>
  );
}

function HomeSkeleton() {
  const settings = useSiteSettings();
  const headline = settings.hero.headline.filter((line) => line.trim());
  // As MaskStatement sets it: one balanced block, a dash bound to the word before it.
  const statement = (headline.length > 0 ? headline : [settings.name]).join(' ').replace(/ ([—–])/g, '\u00a0$1');
  return (
    <Skeleton label="Loading the home page…">
      <section className="relative flex min-h-[calc(100svh-var(--header-height)-var(--banner-height))] items-center pt-[calc(var(--header-height)+var(--banner-height))]">
        <Container className="py-12 lg:py-16">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="min-w-0 lg:col-span-7">
              <div className="text-balance font-display text-display">
                <TextBone>{statement}</TextBone>
              </div>
              <div className="mt-8 max-w-measure">
                <p className="text-lead">
                  <TextBone>{settings.hero.intro}</TextBone>
                </p>
              </div>
              <MetaList separator="rule" className="mt-6 font-mono text-eyebrow uppercase">
                <TextBone>{settings.role}</TextBone>
                <span className="inline-flex items-center gap-2">
                  <span className="bone-box h-1.5 w-1.5 rounded-full" />
                  <TextBone>{settings.hero.availability}</TextBone>
                </span>
              </MetaList>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                {['View work', 'Get in touch'].map((label) => (
                  <span key={label} className={cn(pill.ghost, 'bone-box border-transparent font-medium text-transparent')}>
                    {label}
                  </span>
                ))}
                {settings.resume && (
                  <span className="inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider">
                    <TextBone>Résumé (PDF)</TextBone>
                    <span className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="hero-portrait grid gap-4 sm:grid-cols-[5fr_7fr] sm:items-end sm:gap-x-8 lg:block">
                <Frame aspect="aspect-[4/5]" />
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 lg:mt-4">
                  {settings.heroMeta.map((fact) => (
                    <div key={fact.label} className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-mono text-eyebrow uppercase tracking-wider">
                        <TextBone>{fact.label}</TextBone>
                      </span>
                      <span className="text-caption">
                        <TextBone>{fact.value}</TextBone>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </Skeleton>
  );
}

function WritingIndexSkeleton() {
  return (
    <Skeleton label="Loading the writing index…" className={page}>
      <Container className="py-16 lg:py-20">
        <BackLink label="Home" />
        <header className="mt-10 max-w-3xl">
          <div className="font-display text-h1 text-ink">Writing</div>
          <div className="mt-4 max-w-measure text-lead">
            <Bone w="80%" />
          </div>
        </header>
        <div className="mt-16">
          <LedgerRow title="72%" excerpt={['100%', '64%']} />
          <LedgerRow title="58%" excerpt={['100%', '82%']} />
          <LedgerRow title="66%" excerpt={['100%', '48%']} />
          <LedgerRow title="50%" excerpt={['100%', '70%']} />
        </div>
        <div className="border-t border-border" />
      </Container>
    </Skeleton>
  );
}

function ArticleSkeleton({ header }: { header: PageHeader | null }) {
  const topics = header?.tags ?? TYPICAL_TOPICS;
  return (
    <Skeleton label="Loading the article…" className={page}>
      <Container className="py-16 lg:py-20">
        <div className="mx-auto max-w-[44rem]">
          <BackLink label="All writing" />
          <header className="mt-10">
            <Title title={header?.title} widths={['94%', '52%']} />
            {header?.lead && (
              <p className="mt-4 max-w-measure text-lead">
                <TextBone>{header.lead}</TextBone>
              </p>
            )}
            <MetaRow items={header?.meta ?? TYPICAL_ARTICLE_META} className={header?.lead ? 'mt-6' : 'mt-4'} />
            {topics.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {topics.map((topic, i) => (
                  <Tag key={i} className="bone-box border-transparent text-transparent">
                    {topic}
                  </Tag>
                ))}
              </div>
            )}
          </header>
          <Frame aspect="aspect-[16/9]" className="mt-12" />
          <div className="prose-editorial mt-12 max-w-prose">
            <p>
              <Bone />
              <Bone w="97%" />
              <Bone w="99%" />
              <Bone w="62%" />
            </p>
            <p>
              <Bone />
              <Bone w="95%" />
              <Bone w="40%" />
            </p>
            <h2>
              <Bone w="58%" />
            </h2>
            <p>
              <Bone w="98%" />
              <Bone />
              <Bone w="73%" />
            </p>
          </div>
        </div>
      </Container>
    </Skeleton>
  );
}

function CaseStudySkeleton({ header }: { header: PageHeader | null }) {
  const actions = header?.actions ?? [];
  return (
    <Skeleton label="Loading the case study…" className={page}>
      <Container className="py-16 lg:py-20">
        <BackLink label="Selected work" />
        <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="min-w-0 lg:col-span-8">
            <Title title={header?.title} widths={['88%', '42%']} />
            <MetaRow items={header?.meta ?? TYPICAL_PROJECT_META} className="mt-4" />
            {header ? (
              <p className="mt-5 max-w-measure text-lead">
                <TextBone>{header.lead ?? ''}</TextBone>
              </p>
            ) : (
              <Lines widths={['100%', '96%', '54%']} className="mt-5 max-w-measure text-lead" />
            )}
          </div>
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:items-end lg:justify-end">
              {actions.map((action) => (
                <span key={action} className={cn(pill.ghost, 'bone-box border-transparent text-transparent')}>
                  <span className="h-4 w-4" />
                  {action}
                </span>
              ))}
            </div>
          )}
        </header>
        <Frame aspect="aspect-[16/9]" className="mt-12" />
        <div className="mt-16">
          {[
            { label: '7rem', lines: ['100%', '97%', '58%'] },
            { label: '8.5rem', lines: ['100%', '92%', '99%', '44%'] },
          ].map(({ label, lines }) => (
            <div key={label} className="grid gap-4 border-t border-border py-10 lg:grid-cols-12 lg:gap-x-8">
              <div className="font-display text-h3 lg:col-span-3">
                <Bone w={label} />
              </div>
              <Lines widths={lines} className="min-w-0 max-w-measure text-body lg:col-span-9" />
            </div>
          ))}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Skeleton>
  );
}

function SeriesSkeleton({ header }: { header: PageHeader | null }) {
  return (
    <Skeleton label="Loading the series…" className={page}>
      <Container className="py-16 lg:py-20">
        <BackLink label="All writing" />
        <header className="mt-10 max-w-3xl">
          <Title title={header?.title} widths={['62%']} />
          <div className="mt-4 font-mono text-eyebrow">
            <Bone w="9rem" />
          </div>
        </header>
        <div className="mt-16">
          <LedgerRow title="70%" excerpt={['100%', '56%']} tags={false} />
          <LedgerRow title="56%" excerpt={['100%', '78%']} tags={false} />
          <LedgerRow title="64%" excerpt={['100%', '44%']} tags={false} />
        </div>
        <div className="border-t border-border" />
      </Container>
    </Skeleton>
  );
}

function PageSkeleton() {
  return (
    <Skeleton label="Loading the page…" className={page}>
      <Container className="py-16 lg:py-20">
        <BackLink label="Home" />
        <header className="mt-10 max-w-3xl">
          <div className="font-display text-h1">
            <Bone w="60%" />
          </div>
          <Lines widths={['100%', '70%']} className="mt-4 max-w-measure text-lead" />
        </header>
      </Container>
    </Skeleton>
  );
}

/** The skeleton for the page at `path`, with its header when the link that led there carried it. */
export function SiteSkeletonFor({ path, header }: { path: string; header: PageHeader | null }) {
  if (path === '/') return <HomeSkeleton />;
  if (path === '/writing') return <WritingIndexSkeleton />;
  if (path.startsWith('/writing/series/')) return <SeriesSkeleton header={header} />;
  if (path.startsWith('/writing/')) return <ArticleSkeleton header={header} />;
  if (path.startsWith('/work/')) return <CaseStudySkeleton header={header} />;
  return <PageSkeleton />;
}
