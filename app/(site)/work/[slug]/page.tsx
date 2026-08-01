import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft, FiArrowRight, FiGithub, FiExternalLink } from 'react-icons/fi';
import { getProject, getProjects } from '@/lib/repositories/projects';
import { site } from '@/lib/site';
import { breadcrumbSchema, creativeWorkSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { Tag } from '@/components/ui/Tag';
import { StatBlock } from '@/components/ui/StatBlock';
import { FigureFrame } from '@/components/ui/FigureFrame';
import { ArchitectureDiagram } from '@/components/ui/ArchitectureDiagram';
import { Reveal } from '@/components/motion/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';

// Curated case-study → related article links for internal linking.
const relatedReading: Record<string, { slug: string; title: string }> = {
  'ai-wiki-assistant': {
    slug: 'grounding-llms-in-production',
    title: 'Grounding LLMs: What Actually Stops Hallucination in Production',
  },
  'enterprise-management-dashboard': {
    slug: 'designing-rbac-that-survives',
    title: 'Designing RBAC That Survives Real Teams',
  },
  'devops-issue-insights': {
    slug: 'pragmatic-cicd-release-cycles',
    title: 'Cutting Release Cycles by 30%: A Pragmatic CI/CD Story',
  },
};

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
      <div className="grid gap-4 border-t border-border py-10 lg:grid-cols-12 lg:gap-8">
        <h2 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted lg:col-span-3">
          {label}
        </h2>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </Reveal>
  );
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getProject(slug);
  if (!item) notFound();

  const projects = await getProjects();
  const index = projects.findIndex((w) => w.slug === item.slug);
  const next = projects[(index + 1) % projects.length];
  const relatedPost = relatedReading[item.slug];
  const settings = await getSettings();

  return (
    <article className="pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-16 lg:py-20">
        <Reveal>
          <Link
            href="/#work"
            className="inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4" />
            Selected work
          </Link>
        </Reveal>

        <header className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-3 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              <span>{item.year}</span>
              <span aria-hidden>·</span>
              <span className="text-accent">{item.category}</span>
              <span aria-hidden>·</span>
              <span>{item.role}</span>
            </div>
            <h1 className="mt-5 font-display text-h1 text-ink">{item.title}</h1>
            <p className="mt-5 max-w-measure text-lead text-ink-secondary">{item.summary}</p>
          </div>
          <div className="flex flex-col justify-end gap-4 lg:col-span-4 lg:items-end">
            {item.links && (
              <div className="flex gap-4">
                {item.links.github && (
                  <a
                    href={item.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Source on GitHub"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink-secondary hover:text-accent"
                  >
                    <FiGithub className="h-4 w-4" />
                  </a>
                )}
                {item.links.live && (
                  <a
                    href={item.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Live site"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-ink-secondary hover:text-accent"
                  >
                    <FiExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>
        </header>

        <Reveal className="mt-12" y={24}>
          <FigureFrame
            src={item.image}
            alt={item.imageAlt}
            aspect="aspect-[16/9]"
            priority
            sizes="(max-width: 1024px) 100vw, 1100px"
          />
        </Reveal>

        <div className="mt-16">
          {item.problem && <Block label="The problem">{textBlock(item.problem)}</Block>}
          {item.challenge && <Block label="The challenge">{textBlock(item.challenge)}</Block>}

          {item.approach && (
            <Block label="Approach">
              <ol className="flex flex-col gap-6">
                {item.approach.map((step, i) => (
                  <li key={i} className="flex gap-5">
                    <span className="font-mono text-caption text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="max-w-measure text-lead text-ink-secondary">{step}</p>
                  </li>
                ))}
              </ol>
            </Block>
          )}

          {item.architecture && (
            <Block label="Architecture">
              <p className="max-w-measure text-lead text-ink-secondary">
                {item.architecture.summary}
              </p>
              {item.architecture.diagram && (
                <ArchitectureDiagram diagram={item.architecture.diagram} className="mt-8" />
              )}
            </Block>
          )}

          {item.screens && item.screens.length > 0 && (
            <Block label="Screens">
              <div className="grid gap-8">
                {item.screens.map((s, i) => (
                  <FigureFrame
                    key={i}
                    src={s.src}
                    alt={s.alt}
                    caption={s.caption}
                    figure={`Fig. ${String(i + 1).padStart(2, '0')}`}
                    aspect="aspect-[16/10]"
                    sizes="(max-width: 1024px) 100vw, 900px"
                  />
                ))}
              </div>
            </Block>
          )}

          <Block label="Technology">
            <ul className="flex flex-wrap gap-2">
              {item.tech.map((t) => (
                <li key={t}>
                  <Tag>{t}</Tag>
                </li>
              ))}
            </ul>
          </Block>

          {item.impact && (
            <Block label="Impact">
              <div className="grid gap-8 sm:grid-cols-3">
                {item.impact.map((m) => (
                  <StatBlock key={m.label} value={m.value} label={m.label} />
                ))}
              </div>
            </Block>
          )}

          {item.timeline && (
            <Block label="Timeline">
              <ol className="flex flex-col gap-4">
                {item.timeline.map((t) => (
                  <li key={t.phase} className="flex items-baseline gap-5">
                    <span className="w-24 shrink-0 font-mono text-caption uppercase tracking-wider text-accent">
                      {t.phase}
                    </span>
                    <span className="text-body text-ink-secondary">{t.detail}</span>
                  </li>
                ))}
              </ol>
            </Block>
          )}

          {item.lessons && (
            <Block label="Lessons">
              <ul className="flex flex-col gap-3">
                {item.lessons.map((l) => (
                  <li
                    key={l}
                    className="relative max-w-measure pl-5 text-lead text-ink-secondary"
                  >
                    <span className="absolute left-0 top-[0.85em] h-px w-2.5 bg-accent" />
                    {l}
                  </li>
                ))}
              </ul>
            </Block>
          )}
          <div className="border-t border-border" />
        </div>

        <Reveal className="mt-16">
          <Link
            href={`/work/${next.slug}`}
            className="group flex items-center justify-between gap-4 rounded-lg border border-border p-8 transition-colors hover:border-ink-muted"
          >
            <span className="flex flex-col gap-2">
              <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                Next project
              </span>
              <span className="font-display text-h3 text-ink transition-colors group-hover:text-accent">
                {next.title}
              </span>
            </span>
            <FiArrowRight className="h-6 w-6 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent" />
          </Link>
        </Reveal>

        {relatedPost && (
          <Reveal className="mt-6">
            <Link
              href={`/writing/${relatedPost.slug}`}
              className="group flex items-center justify-between gap-4 rounded-lg border border-border p-8 transition-colors hover:border-ink-muted"
            >
              <span className="flex flex-col gap-2">
                <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                  Related reading
                </span>
                <span className="font-display text-h3 text-ink transition-colors group-hover:text-accent">
                  {relatedPost.title}
                </span>
              </span>
              <FiArrowRight className="h-6 w-6 text-ink-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent" />
            </Link>
          </Reveal>
        )}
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
  return <p className="max-w-measure text-lead text-ink-secondary">{text}</p>;
}
