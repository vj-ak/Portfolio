'use client';

import { FiArrowLeft } from 'react-icons/fi';
import { fillExperience } from '@/lib/career';
import { homeHeader, type PageHeader } from '@/lib/page-header';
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
      <span className="inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary">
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
  if (!title) return <Lines widths={widths} className="font-display text-heading" />;
  return (
    <div className="text-balance font-display text-heading [overflow-wrap:anywhere]">
      <TextBone>{title}</TextBone>
    </div>
  );
}

/** A meta row in the real MetaList, its items set invisibly over bars so it wraps as the page's does. */
function MetaRow({ items, className }: { items: string[]; className: string }) {
  return (
    <MetaList className={cn('font-mono text-label uppercase tracking-wider text-transparent', className)}>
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
    <div className="site-grid gap-y-2 border-t border-border py-6">
      <div className="min-w-0 font-display text-subheading lg:col-span-9 lg:col-start-4">
        <Bone w={title} />
      </div>
      <div className="min-w-0 font-mono text-label lg:col-span-3 lg:col-start-1 lg:row-span-3 lg:row-start-1">
        <Bone w="9rem" />
      </div>
      <Lines widths={excerpt} className="min-w-0 max-w-measure text-body lg:col-span-9 lg:col-start-4" />
      {tags && (
        <div className="flex flex-wrap gap-x-4 font-mono text-label lg:col-span-9 lg:col-start-4 lg:mt-1">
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
  const { title, lead } = homeHeader(settings.name, settings.hero.headline);
  return (
    <Skeleton label="Loading the home page…">
      <section className="relative">
        <div className="flex min-h-svh items-center pt-[calc(var(--header-height)+var(--banner-height))]">
          <Container className="py-12">
            <div className="site-grid gap-y-6 lg:items-start">
              <div className="hero-heading relative z-10 min-w-0 lg:col-span-6 lg:col-start-1 lg:row-start-1">
                <div className="text-balance font-display text-headline [overflow-wrap:anywhere]">
                  <TextBone>{title}</TextBone>
                </div>
                {lead && (
                  <p className="mt-4 max-w-[16em] text-balance font-display text-heading">
                    <TextBone>{lead}</TextBone>
                  </p>
                )}
              </div>
              <div className="relative z-10 min-w-0 lg:col-span-6">
                <p className="max-w-measure text-body">
                  <TextBone>{settings.hero.intro}</TextBone>
                </p>
                <div className="mt-6 flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap sm:items-center lg:mt-12">
                  <span className={cn(pill.ghost, 'bone-box font-medium text-transparent')}>View work</span>
                  <div className="flex flex-wrap items-center gap-6 font-mono text-label uppercase tracking-wider">
                    <TextBone>Get in touch</TextBone>
                    {settings.resume && <TextBone>Résumé (PDF)</TextBone>}
                  </div>
                </div>
              </div>
              <div className="hero-portrait bone-well lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center" />
            </div>
          </Container>
        </div>
        <Container className="pb-12">
          <div className="border-t border-border pt-6">
            <MetaList separator="rule" className="font-mono text-label uppercase tracking-wider">
              <TextBone>{settings.role}</TextBone>
              <span className="inline-flex items-center gap-2">
                <span className="bone-box h-1.5 w-1.5 rounded-full" />
                <TextBone>{settings.hero.availability}</TextBone>
              </span>
            </MetaList>
            <div className="site-grid mt-6 gap-y-4">
              {settings.heroMeta.map((fact) => (
                <div key={fact.label} className="col-span-2 flex min-w-0 flex-col gap-1 sm:col-span-1 lg:col-span-3">
                  <span className="font-mono text-label uppercase tracking-wider">
                    <TextBone>{fact.label}</TextBone>
                  </span>
                  <span className="text-body">
                    <TextBone>{fillExperience(fact.value)}</TextBone>
                  </span>
                </div>
              ))}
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
      <Container className="py-12">
        <BackLink label="Home" />
        <header className="mt-12">
          <div className="font-display text-heading text-ink">Writing</div>
          <div className="mt-4 max-w-measure text-body">
            <Bone w="80%" />
          </div>
        </header>
        <div className="mt-12">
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
      <Container className="py-12">
        <div className="site-grid">
          <div className="min-w-0 lg:col-span-8">
            <BackLink label="All writing" />
            <header className="mt-12">
              <Title title={header?.title} widths={['94%', '52%']} />
              {header?.lead && (
                <p className="mt-4 max-w-measure text-body">
                  <TextBone>{header.lead}</TextBone>
                </p>
              )}
              <MetaRow items={header?.meta ?? TYPICAL_ARTICLE_META} className={header?.lead ? 'mt-6' : 'mt-4'} />
              {topics.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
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
        </div>
      </Container>
    </Skeleton>
  );
}

function CaseStudySkeleton({ header }: { header: PageHeader | null }) {
  const actions = header?.actions ?? [];
  return (
    <Skeleton label="Loading the case study…" className={page}>
      <Container className="py-12">
        <BackLink label="Selected work" />
        <header className="site-grid mt-12 gap-y-6">
          <div className="min-w-0 lg:col-span-8">
            <Title title={header?.title} widths={['88%', '42%']} />
            {header ? (
              <p className="mt-4 max-w-measure text-body">
                <TextBone>{header.lead ?? ''}</TextBone>
              </p>
            ) : (
              <Lines widths={['100%', '96%', '54%']} className="mt-4 max-w-measure text-body" />
            )}
            <MetaRow items={header?.meta ?? TYPICAL_PROJECT_META} className="mt-4" />
          </div>
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:items-end lg:justify-end">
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
        <div className="mt-12">
          {[
            { label: '7rem', lines: ['100%', '97%', '58%'] },
            { label: '8.5rem', lines: ['100%', '92%', '99%', '44%'] },
          ].map(({ label, lines }) => (
            <div key={label} className="site-grid gap-y-4 border-t border-border py-12">
              <div className="font-display text-subheading lg:col-span-3">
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
      <Container className="py-12">
        <BackLink label="All writing" />
        <header className="mt-12">
          <Title title={header?.title} widths={['62%']} />
          <div className="mt-4 font-mono text-label">
            <Bone w="9rem" />
          </div>
        </header>
        <div className="mt-12">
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
      <Container className="py-12">
        <BackLink label="Home" />
        <header className="mt-12">
          <div className="font-display text-heading">
            <Bone w="60%" />
          </div>
          <Lines widths={['100%', '70%']} className="mt-4 max-w-measure text-body" />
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
