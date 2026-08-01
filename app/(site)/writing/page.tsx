import type { Metadata } from 'next';
import Link from 'next/link';
import { FiArrowLeft, FiStar } from 'react-icons/fi';
import { getPublishedPosts } from '@/lib/data/writing';
import { readingTime } from '@/lib/utils';
import { breadcrumbSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/motion/Reveal';
import { JsonLd } from '@/components/ui/JsonLd';

export const metadata: Metadata = {
  title: 'Writing',
  description: 'Notes on software architecture, delivery, and applied AI by Vijay Akash M.',
  alternates: { canonical: '/writing' },
};

export const dynamic = 'force-dynamic';

export default async function WritingIndexPage() {
  const posts = await getPublishedPosts();
  const settings = await getSettings();
  return (
    <div className="pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-16 lg:py-24">
        <Reveal>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </Reveal>

        <header className="mt-10 max-w-3xl">
          <Reveal>
            <span className="font-mono text-eyebrow uppercase tracking-wider text-accent">
              Writing
            </span>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-5 font-display text-h1 text-ink">
              Notes on building, and on the craft itself.
            </h1>
          </Reveal>
        </header>

        <ul className="mt-16">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <Reveal delay={i * 0.05}>
                <Link
                  href={`/writing/${post.slug}`}
                  className="group grid gap-2 border-t border-border py-8 lg:grid-cols-12 lg:gap-8"
                >
                  <div className="flex items-center gap-4 font-mono text-eyebrow uppercase tracking-wider text-ink-muted lg:col-span-3 lg:flex-col lg:items-start lg:gap-2">
                    <span>{post.date}</span>
                    <span>{readingTime(post.content)} min read</span>
                  </div>
                  <div className="lg:col-span-9">
                    {post.pinned && (
                      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-0.5 font-mono text-eyebrow uppercase tracking-wider text-accent">
                        <FiStar className="h-3 w-3" />
                        Featured
                      </span>
                    )}
                    <h2 className="font-display text-h3 text-ink transition-colors group-hover:text-accent">
                      {post.title}
                    </h2>
                    <p className="mt-3 max-w-measure text-body text-ink-secondary">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
          <li className="border-t border-border" />
        </ul>
      </Container>

      <JsonLd
        data={breadcrumbSchema(settings, [
          { name: 'Home', url: '/' },
          { name: 'Writing', url: '/writing' },
        ])}
      />
    </div>
  );
}
