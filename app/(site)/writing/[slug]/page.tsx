import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { draftMode } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { getAnyPostBySlug, getPublishedPost, getPublishedPosts } from '@/lib/data/writing';
import { getAutosave } from '@/lib/repositories/autosaves';
import { getProject } from '@/lib/repositories/projects';
import { resolveRedirect } from '@/lib/repositories/redirects';
import { getPublicSeries } from '@/lib/repositories/series';
import { getBlogSettings } from '@/lib/blog-settings';
import type { PostSnapshot } from '@/lib/post-types';
import { caseStudyForPost } from '@/lib/related-reading';
import { sanitizePostHtml } from '@/lib/sanitize';
import { articleHeader, articleMeta, projectHeader } from '@/lib/page-header';
import { computeMetrics } from '@/lib/studio/metrics';
import type { Post } from '@/lib/types';
import { cn } from '@/lib/utils';
import { articleSchema, breadcrumbSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { Tag } from '@/components/ui/Tag';
import { MetaList } from '@/components/ui/MetaList';
import { NextRow } from '@/components/ui/NextRow';
import { ArticleContents, type ArticleSection } from '@/components/ui/ArticleContents';
import { ReferencesList } from '@/components/ui/ReferencesList';
import { SeriesLine, SeriesNav, type SeriesPlace } from '@/components/ui/SeriesNav';
import { Reveal } from '@/components/motion/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPost(slug);
  if (!post) return {};
  const seo = post.seo;
  const url = `/writing/${post.slug}`;
  const title = seo?.title.trim() || post.title;
  const description = seo?.description.trim() || post.excerpt;
  const socialTitle = seo?.ogTitle.trim() || title;
  const socialDescription = seo?.ogDescription.trim() || description;
  const image = seo?.ogImage.trim() || post.image;
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl(post) },
    robots: { index: !seo?.noIndex, follow: !seo?.noFollow },
    openGraph: {
      type: 'article',
      url,
      title: socialTitle,
      description: socialDescription,
      publishedTime: post.isoDate,
      modifiedTime: post.updatedIso,
      ...(image ? { images: [{ url: image, alt: post.title }] } : {}),
      tags: post.tags,
    },
    twitter: {
      card: seo?.twitterCard ?? 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function WritingPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { isEnabled: isPreview } = await draftMode();
  const stored = isPreview ? await getAnyPostBySlug(slug) : await getPublishedPost(slug);
  if (!stored) {
    // A renamed article keeps its old address: send readers on to the current one.
    const current = isPreview ? null : await resolveRedirect(slug);
    if (current) permanentRedirect(`/writing/${encodeURIComponent(current)}/`);
    notFound();
  }
  // Never for public requests: pending edits exist only in the owner's preview.
  const autosave = isPreview ? await getAutosave(stored.id) : undefined;
  const post = autosave ? await withPendingEdits(stored, autosave.snapshot) : stored;

  const settings = await getSettings();
  const posts = await getPublishedPosts();
  const place = await seriesPlace(post, isPreview);
  const partSlugs = new Set(place?.parts.map((part) => part.slug));
  const index = posts.findIndex((p) => p.slug === post.slug);
  const nextPost = posts.length > 1 ? posts[(index + 1) % posts.length] : undefined;
  // The series ledger already links every part, so "Next article" only names a different one.
  const nextArticle =
    nextPost && nextPost.slug !== post.slug && !partSlugs.has(nextPost.slug) ? nextPost : undefined;
  const projectSlug = caseStudyForPost(post.slug);
  const caseStudy = projectSlug ? await getProject(projectSlug) : undefined;

  const subtitle = post.subtitle?.trim();
  const lang = contentLanguage(post.language);
  const body = anchorSections(normalizeHeadings(sanitizePostHtml(post.content)));
  // A short piece reads fine without a map; three sections is where one starts to help.
  const sections = body.sections.length >= 3 ? body.sections : [];
  return (
    <article className="pt-[calc(var(--header-height)+var(--banner-height))]">
      {isPreview && (
        <div className="fixed inset-x-0 top-0 z-[70] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-accent px-4 py-2 text-center font-mono text-label uppercase tracking-wider text-accent-contrast">
          <span>Preview mode</span>
          {autosave && <span>Showing pending edits</span>}
          <a href="/admin/preview?exit=1" className="underline underline-offset-2">
            Exit
          </a>
        </div>
      )}
      <Container className="py-12">
        <div className="site-grid">
          <div className="writing-column min-w-0 lg:col-span-8">
            <Reveal>
              <Link
                href="/writing"
                className="tap-target group relative inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary transition-colors pointer:text-ink"
              >
                <FiArrowLeft className="h-4 w-4 arrow arrow--back" />
                All writing
              </Link>
            </Reveal>

            <header className="mt-12">
              <hgroup lang={lang}>
                <h1 className="max-w-[24ch] text-balance font-display text-heading text-ink [overflow-wrap:anywhere]">{post.title}</h1>
                {subtitle && <p className="mt-4 max-w-measure text-body text-ink-secondary">{subtitle}</p>}
              </hgroup>
              <MetaList
                className={cn('mt-4 font-mono text-label uppercase tracking-wider text-ink-muted', subtitle && 'mt-6')}
              >
                {articleMeta(post).map((item) => (
                  <span key={item.text}>
                    {item.label && <span className="sr-only">{item.label}</span>}
                    {item.text}
                  </span>
                ))}
              </MetaList>
              {place && <SeriesLine place={place} className="mt-2" />}
              {post.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
              )}
            </header>

            {post.image && (
              <Reveal className="mt-12" y={24}>
                <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border bg-surface">
                  {/* Decorative: the title above already names it, so the alt text stays empty.
                      Eager and high priority, not `priority`: see FigureFrame for why. */}
                  <Image
                    src={post.image}
                    unoptimized={/^https?:\/\//i.test(post.image)}
                    alt=""
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 1023px) calc(100vw - 2.5rem), 856px"
                    className="object-cover dark:brightness-90"
                  />
                </div>
              </Reveal>
            )}

            {/* Sanitized again at render: the CMS cleans on save, but seeded or older posts never passed through it. */}
            <div
              lang={lang}
              className="prose-editorial mt-12 max-w-prose"
              dangerouslySetInnerHTML={{
                __html: labelCodeBlocks(body.html),
              }}
            />

            {post.references && post.references.length > 0 && (
              <ReferencesList
                references={post.references}
                siteUrl={settings.url}
                className="mt-12 max-w-prose"
              />
            )}
          </div>

          {sections.length > 0 && (
            <aside className="hidden lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:block">
              <ArticleContents
                sections={sections}
                className="sticky top-[calc(var(--header-height)+var(--banner-height)+3rem)]"
              />
            </aside>
          )}

          {place && <SeriesNav place={place} className="mt-24" />}

          <nav aria-label="Keep reading" className="mt-24">
            {caseStudy && (
              <NextRow
                href={`/work/${caseStudy.slug}`}
                label="Related case study"
                title={caseStudy.title}
                page={projectHeader(caseStudy)}
              />
            )}
            {nextArticle && (
              <NextRow
                href={`/writing/${nextArticle.slug}`}
                label="Next article"
                title={nextArticle.title}
                page={articleHeader(nextArticle)}
              />
            )}
            <NextRow href="/writing" label="Index" title="All writing" />
            <div className="border-t border-border" />
          </nav>
        </div>
      </Container>

      <JsonLd data={articleSchema(settings, post)} />
      <JsonLd
        data={breadcrumbSchema(settings, [
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/writing' },
          { name: post.title, url: `/writing/${post.slug}` },
        ])}
      />
    </article>
  );
}

/** The author's canonical address when it is a site path or an http(s) URL; otherwise the article's own. */
function canonicalUrl(post: Post): string {
  const custom = post.seo?.canonicalUrl.trim();
  if (custom) {
    if (custom.startsWith('/') && !custom.startsWith('//')) return custom;
    try {
      const url = new URL(custom);
      if (url.protocol === 'https:' || url.protocol === 'http:') return custom;
    } catch {
      // Not an address: fall back to the article's own.
    }
  }
  return `/writing/${post.slug}`;
}

/** A valid language tag other than the site's English, marking the article's own text. */
function contentLanguage(language: string | undefined): string | undefined {
  return language && language !== 'en' && /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(language) ? language : undefined;
}

/**
 * Lays the Studio's pending edits (its autosave buffer) over the stored article, for the owner's
 * preview only. Reading time and word count follow the pending content, counted as a save would.
 */
async function withPendingEdits(post: Post, snapshot: PostSnapshot): Promise<Post> {
  const { readingSpeed } = await getBlogSettings();
  const metrics = computeMetrics(snapshot.content, readingSpeed);
  return {
    ...post,
    title: snapshot.title,
    subtitle: snapshot.subtitle,
    excerpt: snapshot.excerpt,
    content: snapshot.content,
    image: snapshot.image,
    tags: snapshot.tags,
    references: snapshot.references,
    seriesId: snapshot.seriesId,
    seriesPosition: snapshot.seriesPosition,
    contentType: snapshot.contentType,
    difficulty: snapshot.difficulty,
    language: snapshot.language,
    readingTime: metrics.readingTime,
    wordCount: metrics.words,
    seo: {
      title: snapshot.seoTitle,
      description: snapshot.seoDescription,
      ogTitle: snapshot.ogTitle,
      ogDescription: snapshot.ogDescription,
      ogImage: snapshot.ogImage,
      canonicalUrl: snapshot.canonicalUrl,
      noIndex: snapshot.noIndex,
      noFollow: snapshot.noFollow,
      twitterCard: snapshot.twitterCard,
    },
  };
}

/**
 * Where the article sits among its series' published parts. In preview the article takes its own
 * position among them, so a draft, or a part with a pending move or retitle, shows where it will be.
 */
async function seriesPlace(post: Post, isPreview: boolean): Promise<SeriesPlace | undefined> {
  if (!post.seriesId) return undefined;
  const series = await getPublicSeries({ id: post.seriesId });
  if (!series) return undefined;
  let parts = series.parts;
  if (isPreview) {
    const listed = parts.find((part) => part.slug === post.slug);
    const position = post.seriesPosition ?? listed?.position ?? Number.POSITIVE_INFINITY;
    const others = parts.filter((part) => part !== listed);
    const at = others.findIndex((part) => part.position >= position);
    const self = { title: post.title, slug: post.slug, position };
    parts = at === -1 ? [...others, self] : [...others.slice(0, at), self, ...others.slice(at)];
  }
  const index = parts.findIndex((part) => part.slug === post.slug);
  if (index === -1) return undefined;
  return {
    name: series.name,
    slug: series.slug,
    parts: parts.map(({ title, slug }) => ({ title, slug })),
    index,
  };
}

/** Shifts content headings up so the first level under the page's h1 is always an h2. */
function normalizeHeadings(html: string): string {
  const levels = Array.from(html.matchAll(/<h([2-6])[\s>]/gi), (match) => Number(match[1]));
  if (levels.length === 0) return html;
  const shift = Math.min(...levels) - 2;
  if (shift <= 0) return html;
  return html.replace(
    /<(\/?)h([2-6])(?=[\s>])/gi,
    (_, slash: string, level: string) => `<${slash}h${Number(level) - shift}`,
  );
}

/**
 * Gives every top-level section heading (h2, after normalizeHeadings) an id the contents rail can
 * link to, keeping any id the author already set, and returns the sections in reading order.
 */
function anchorSections(html: string): { html: string; sections: ArticleSection[] } {
  const sections: ArticleSection[] = [];
  const used = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/gi), (match) => match[1]));
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (whole, attrs: string | undefined, inner: string) => {
    const title = decodeEntities(inner.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
    if (!title) return whole;
    const existing = attrs?.match(/\sid="([^"]+)"/i)?.[1];
    if (existing) {
      sections.push({ id: existing, title });
      return whole;
    }
    const base =
      title
        .toLowerCase()
        .replace(/^\d+\.\s*/, '')
        .normalize('NFKD')
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '') || 'section';
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
    used.add(id);
    sections.push({ id, title });
    return `<h2 id="${id}"${attrs ?? ''}>${inner}</h2>`;
  });
  return { html: out, sections };
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&#x0*27;|&apos;/gi, "'")
    .replace(/&amp;/g, '&');
}

/**
 * Code blocks scroll sideways on narrow screens, so each one is a named, focusable region:
 * keyboard users can tab to it and scroll it in browsers that don't focus scrollers themselves.
 * Runs on sanitized HTML, where a <pre> carries at most class and id.
 */
function labelCodeBlocks(html: string): string {
  const total = html.match(/<pre(?=[\s>])/gi)?.length ?? 0;
  if (total === 0) return html;
  let n = 0;
  return html.replace(/<pre(?=[\s>])/gi, () => {
    n += 1;
    const label = total === 1 ? 'Code sample' : `Code sample ${n}`;
    return `<pre tabindex="0" role="region" aria-label="${label}"`;
  });
}
