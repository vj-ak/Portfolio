import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { getPublishedPosts } from '@/lib/data/writing';
import { getPublicSeries, type PublicSeries } from '@/lib/repositories/series';
import { breadcrumbSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { cn, readingTime } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { MetaList } from '@/components/ui/MetaList';
import { SeriesPartRow } from '@/components/ui/SeriesPartRow';
import { Reveal } from '@/components/motion/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';

export const dynamic = 'force-dynamic';

/** A published series with at least one published part; anything less is not a public page. */
async function findSeries(slug: string): Promise<PublicSeries | null> {
  const series = await getPublicSeries({ slug });
  return series && series.parts.length > 0 ? series : null;
}

function partCount(count: number): string {
  return `${count} ${count === 1 ? 'part' : 'parts'}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const series = await findSeries(slug);
  if (!series) return {};
  return {
    title: series.name,
    description:
      series.description.trim() ||
      `A series in ${partCount(series.parts.length)}: ${series.parts.map((part) => part.title).join('; ')}.`,
    alternates: { canonical: `/writing/series/${series.slug}` },
  };
}

export default async function SeriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const series = await findSeries(slug);
  if (!series) notFound();

  const settings = await getSettings();
  const posts = await getPublishedPosts();
  const bySlug = new Map(posts.map((post) => [post.slug, post]));
  const parts = series.parts.map((part) => ({ ...part, post: bySlug.get(part.slug) }));
  const minutes = parts.reduce(
    (sum, { post }) => sum + (post ? post.readingTime || readingTime(post.content) : 0),
    0,
  );
  const description = series.description.trim();

  return (
    <div className="pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-16 lg:py-20">
        <Reveal>
          <Link
            href="/writing/"
            className="tap-target group relative inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            All writing
          </Link>
        </Reveal>

        <header className="mt-10 max-w-3xl">
          <h1 className="font-display text-h1 text-ink">{series.name}</h1>
          {description && <p className="mt-4 max-w-measure text-lead text-ink-secondary">{description}</p>}
          <MetaList
            className={cn('mt-4 font-mono text-eyebrow uppercase text-ink-muted', description && 'mt-6')}
          >
            <span>{partCount(parts.length)}</span>
            {minutes > 0 && <span>{minutes} min read</span>}
          </MetaList>
        </header>

        <ol className="mt-16">
          {parts.map((part, i) => (
            <li key={part.slug}>
              <Reveal delay={i * 0.05}>
                <SeriesPartRow number={i + 1} title={part.title} slug={part.slug} post={part.post} />
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="border-t border-border" />
      </Container>

      <JsonLd
        data={breadcrumbSchema(settings, [
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/writing/' },
          { name: series.name, url: `/writing/series/${series.slug}/` },
        ])}
      />
    </div>
  );
}
