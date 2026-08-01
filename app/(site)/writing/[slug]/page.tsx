import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { getAnyPostBySlug, getPublishedPost } from '@/lib/data/writing';
import { readingTime } from '@/lib/utils';
import { articleSchema, breadcrumbSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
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
  const url = `/writing/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.isoDate,
      images: [{ url: post.image, alt: post.title }],
      tags: post.tags,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.image],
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
  const post = isPreview ? await getAnyPostBySlug(slug) : await getPublishedPost(slug);
  if (!post) notFound();

  const settings = await getSettings();
  return (
    <article className="pt-[calc(var(--header-height)+var(--banner-height))]">
      {isPreview && (
        <div className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-4 bg-accent px-4 py-2 font-mono text-caption uppercase tracking-wider text-accent-contrast">
          <span>Preview mode</span>
          <a href="/admin/preview?exit=1" className="underline underline-offset-2">
            Exit
          </a>
        </div>
      )}
      <Container className="py-16 lg:py-20">
        <Reveal>
          <Link
            href="/writing"
            className="inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4" />
            All writing
          </Link>
        </Reveal>

        <header className="mx-auto mt-10 max-w-prose">
          <div className="flex flex-wrap items-center gap-4 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
            <span>{post.date}</span>
            <span aria-hidden>·</span>
            <span>{readingTime(post.content)} min read</span>
            {post.updatedDate && post.updatedDate !== post.date && (
              <>
                <span aria-hidden>·</span>
                <span className="text-ink-secondary">Updated {post.updatedDate}</span>
              </>
            )}
          </div>
          <h1 className="mt-5 font-display text-h1 text-ink">{post.title}</h1>
          <div className="mt-5 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-sm border border-border px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-wider text-ink-secondary"
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        {post.image && (
          <Reveal className="mx-auto mt-12 max-w-3xl" y={24}>
            <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border bg-surface">
              <Image
                src={post.image}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          </Reveal>
        )}

        <div
          className="prose-editorial mx-auto mt-12 max-w-prose"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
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
