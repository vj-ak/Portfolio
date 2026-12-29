import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft, FiGithub, FiExternalLink } from 'react-icons/fi';
import { getProject, getProjects } from '@/lib/repositories/projects';
import { projectHeader } from '@/lib/page-header';
import { relatedReading } from '@/lib/related-reading';
import { site } from '@/lib/site';
import { breadcrumbSchema, creativeWorkSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { cn, technologyLabel } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { pill } from '@/components/ui/pill';
import { Tag } from '@/components/ui/Tag';
import { MetaList } from '@/components/ui/MetaList';
import { StatBlock } from '@/components/ui/StatBlock';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { ArchitectureDiagram } from '@/components/ui/ArchitectureDiagram';
import { NextRow } from '@/components/ui/NextRow';
import { Reveal } from '@/components/motion/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getProject(slug);
  if (!item) return {};
  const url = `/work/${item.slug}`;
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: item.title,
      description: item.summary,
      images: [{ url: item.image, alt: item.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: item.title,
      description: item.summary,
      images: [item.image],
    },
  };
}

function Block({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <div className="site-grid gap-y-4 border-t border-border py-12">
        <h2 className="font-display text-subheading text-ink lg:col-span-3">
          {label}
        </h2>
        <div className="site-subgrid min-w-0 lg:col-span-9">{children}</div>
      </div>
    </Reveal>
  );
}

/** A run of related blocks (context, build, outcome) closed by its own rule. */
function BlockGroup({ children }: { children: ReactNode[] }) {
  const blocks = children.filter(Boolean);
  if (blocks.length === 0) return null;
  return (
    <div>
      {blocks}
      <div className="border-t border-border" />
    </div>
  );
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getProject(slug);
  if (!item) notFound();

  const projects = await getProjects();
  const index = projects.findIndex((w) => w.slug === item.slug);
  const next = projects[(index + 1) % projects.length];
  const hasNext = Boolean(next) && next.slug !== item.slug;
  const relatedPost = relatedReading[item.slug];
  const settings = await getSettings();

  return (
    <article className="pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-12">
        <Reveal>
          <Link
            href="/#work"
            className="tap-target group relative inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary transition-colors pointer:text-ink"
          >
            <FiArrowLeft className="h-4 w-4 arrow arrow--back" />
            Selected work
          </Link>
        </Reveal>

        <header className="site-grid mt-12 gap-y-6">
          <div className="min-w-0 lg:col-span-8">
            <h1 className="max-w-[24ch] text-balance font-display text-heading text-ink [overflow-wrap:anywhere]">{item.title}</h1>
            <p className="mt-4 max-w-measure text-body text-ink-secondary">{item.summary}</p>
            <MetaList className="mt-4 font-mono text-label uppercase tracking-wider text-ink-muted">
              <span>{item.year}</span>
              <span className="text-accent">{item.category}</span>
              <span>{item.role}</span>
            </MetaList>
          </div>
          {(item.links?.github || item.links?.live) && (
            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:items-end lg:justify-end">
              {item.links?.github && (
                <a
                  href={item.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(pill.ghost, 'tap-target relative')}
                >
                  <FiGithub aria-hidden className="h-4 w-4" />
                  Source code
                </a>
              )}
              {item.links?.live && (
                <a
                  href={item.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(pill.ghost, 'tap-target relative')}
                >
                  <FiExternalLink aria-hidden className="h-4 w-4" />
                  Live site
                </a>
              )}
            </div>
          )}
        </header>

        <Reveal className="mt-12" y={24}>
          <FigureFrame
            src={item.image}
            alt={item.imageAlt}
            aspect="aspect-[16/9]"
            priority
            sizes="(max-width: 1023px) calc(100vw - 2.5rem), (max-width: 1440px) calc(100vw - 9rem), 1296px"
          />
        </Reveal>

        {/* Context, build, outcome: blocks within a group sit 48px either side of a rule. */}
        <div className="mt-12 flex flex-col gap-12">
          <BlockGroup>
            {[
              item.problem && (
                <Block key="problem" label="The problem">
                  {textBlock(item.problem)}
                </Block>
              ),
              item.challenge && (
                <Block key="challenge" label="The challenge">
                  {textBlock(item.challenge)}
                </Block>
              ),
            ]}
          </BlockGroup>

          <BlockGroup>
            {[
              item.approach && (
                <Block key="approach" label="Approach">
                  <ol className="flex flex-col gap-6">
                    {item.approach.map((step, i) => (
                      <li key={i} className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline gap-x-2">
                        <span className="font-mono text-label text-accent">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <p className="max-w-measure text-body text-ink-secondary">{step}</p>
                      </li>
                    ))}
                  </ol>
                </Block>
              ),
              item.architecture && (
                <Block key="architecture" label="Architecture">
                  <p className="max-w-measure text-body text-ink-secondary">
                    {item.architecture.summary}
                  </p>
                  {item.architecture.diagram && (
                    <ArchitectureDiagram diagram={item.architecture.diagram} className="mt-6" />
                  )}
                </Block>
              ),
              item.screens && item.screens.length > 0 && (
                <Block key="screens" label="Screens">
                  <div className="grid gap-12">
                    {item.screens.map((s, i) => (
                      <FigureFrame
                        key={i}
                        src={s.src}
                        alt={s.alt}
                        caption={s.caption}
                        figure={`Fig. ${String(i + 1).padStart(2, '0')}`}
                        aspect="aspect-[16/10]"
                        sizes="(max-width: 1023px) calc(100vw - 2.5rem), 966px"
                      />
                    ))}
                  </div>
                </Block>
              ),
              <Block key="technology" label="Technology">
                <ul className="flex flex-wrap gap-2">
                  {item.tech.map((t) => (
                    <li key={t} className="max-w-full">
                      <Tag>{technologyLabel(t)}</Tag>
                    </li>
                  ))}
                </ul>
              </Block>,
            ]}
          </BlockGroup>

          <BlockGroup>
            {[
              item.impact && (
                <Block key="impact" label="Impact">
                  <div className="site-subgrid gap-y-6">
                    {item.impact.map((m) => (
                      <StatBlock key={m.label} value={m.value} label={m.label} className="sm:col-span-1 lg:col-span-3" />
                    ))}
                  </div>
                </Block>
              ),
              item.timeline && (
                <Block key="timeline" label="Timeline">
                  <ol className="site-subgrid gap-y-4">
                    {item.timeline.map((t) => (
                      <li key={t.phase} className="site-subgrid items-baseline gap-y-1">
                        <span className="min-w-0 font-mono text-label uppercase tracking-wider text-accent sm:col-span-1 lg:col-span-2 [overflow-wrap:anywhere]">
                          {t.phase}
                        </span>
                        <span className="min-w-0 max-w-measure text-body text-ink-secondary sm:col-span-3 lg:col-span-7">{t.detail}</span>
                      </li>
                    ))}
                  </ol>
                </Block>
              ),
              item.lessons && (
                <Block key="lessons" label="Lessons">
                  <ul className="flex flex-col gap-4">
                    {item.lessons.map((l) => (
                      <li
                        key={l}
                        className="relative max-w-measure pl-6 text-body text-ink-secondary"
                      >
                        <span className="absolute left-0 top-[0.85em] h-px w-2.5 bg-accent" />
                        {l}
                      </li>
                    ))}
                  </ul>
                </Block>
              ),
            ]}
          </BlockGroup>
        </div>

        <nav aria-label="Next steps" className="mt-12">
          {hasNext && (
            <Reveal>
              <NextRow href={`/work/${next.slug}`} label="Next project" title={next.title} page={projectHeader(next)} />
            </Reveal>
          )}
          {relatedPost && (
            <Reveal>
              <NextRow
                href={`/writing/${relatedPost.slug}`}
                label="Related reading"
                title={relatedPost.title}
              />
            </Reveal>
          )}
          <Reveal>
            <NextRow href="/#contact" label="Discuss this project" title="Get in touch" />
          </Reveal>
          <div className="border-t border-border" />
        </nav>
      </Container>

      <JsonLd data={creativeWorkSchema(settings, item)} />
      <JsonLd
        data={breadcrumbSchema(settings, [
          { name: 'Home', url: '/' },
          { name: 'Work', url: '/#work' },
          { name: item.title, url: `/work/${item.slug}` },
        ])}
      />
    </article>
  );
}

function textBlock(text: string) {
  return <p className="max-w-measure text-body text-ink-secondary">{text}</p>;
}
