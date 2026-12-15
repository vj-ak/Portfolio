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
import { cn } from '@/lib/utils';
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
      <div className="grid gap-4 border-t border-border py-10 lg:grid-cols-12 lg:gap-x-8">
        <h2 className="font-display text-h3 text-ink lg:col-span-3">
          {label}
        </h2>
        <div className="min-w-0 lg:col-span-9">{children}</div>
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
      <Container className="py-16 lg:py-20">
        <Reveal>
          <Link
            href="/#work"
            className="tap-target group relative inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            Selected work
          </Link>
        </Reveal>

        <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="min-w-0 lg:col-span-8">
            <h1 className="font-display text-h1 text-ink">{item.title}</h1>
            <MetaList className="mt-4 font-mono text-eyebrow uppercase text-ink-muted">
              <span>{item.year}</span>
              <span className="text-accent">{item.category}</span>
              <span>{item.role}</span>
            </MetaList>
            <p className="mt-5 max-w-measure text-lead text-ink-secondary">{item.summary}</p>
          </div>
          {(item.links?.github || item.links?.live) && (
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:items-end lg:justify-end">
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
            sizes="(max-width: 1024px) calc(100vw - 3rem), 1100px"
          />
        </Reveal>

        {/* Context, build, outcome: blocks within a group sit 80px apart, groups 128–144px. */}
        <div className="mt-16 flex flex-col gap-12 lg:gap-16">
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
                      <li key={i} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline">
                        <span className="font-mono text-caption text-accent">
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
                    <ArchitectureDiagram diagram={item.architecture.diagram} className="mt-8" />
                  )}
                </Block>
              ),
              item.screens && item.screens.length > 0 && (
                <Block key="screens" label="Screens">
                  <div className="grid gap-8">
                    {item.screens.map((s, i) => (
                      <FigureFrame
                        key={i}
                        src={s.src}
                        alt={s.alt}
                        caption={s.caption}
                        figure={`Fig. ${String(i + 1).padStart(2, '0')}`}
                        aspect="aspect-[16/10]"
                        sizes="(max-width: 1024px) calc(100vw - 3rem), 900px"
                      />
                    ))}
                  </div>
                </Block>
              ),
              <Block key="technology" label="Technology">
                <ul className="flex flex-wrap gap-2">
                  {item.tech.map((t) => (
                    <li key={t} className="max-w-full">
                      <Tag>{t}</Tag>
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
                  <div className="grid gap-8 sm:grid-cols-3">
                    {item.impact.map((m) => (
                      <StatBlock key={m.label} value={m.value} label={m.label} />
                    ))}
                  </div>
                </Block>
              ),
              item.timeline && (
                <Block key="timeline" label="Timeline">
                  {/* Subgrid rows share one label column: sized to the longest phase, capped so a
                      long phase wraps instead of starving the detail column. */}
                  <ol className="grid grid-cols-[fit-content(min(12rem,40%))_minmax(0,1fr)] gap-x-8 gap-y-4">
                    {item.timeline.map((t) => (
                      <li key={t.phase} className="col-span-2 grid grid-cols-subgrid items-baseline">
                        <span className="min-w-0 font-mono text-caption uppercase tracking-wider text-accent [overflow-wrap:anywhere]">
                          {t.phase}
                        </span>
                        <span className="min-w-0 text-body text-ink-secondary">{t.detail}</span>
                      </li>
                    ))}
                  </ol>
                </Block>
              ),
              item.lessons && (
                <Block key="lessons" label="Lessons">
                  <ul className="flex flex-col gap-3">
                    {item.lessons.map((l) => (
                      <li
                        key={l}
                        className="relative max-w-measure pl-8 text-body text-ink-secondary"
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

        <nav aria-label="Next steps" className="mt-16">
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
