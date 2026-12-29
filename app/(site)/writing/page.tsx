import type { Metadata } from 'next';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { getPublishedPosts } from '@/lib/data/writing';
import { breadcrumbSchema } from '@/lib/structured-data';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';
import { WritingRow } from '@/components/ui/WritingRow';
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
      <Container className="py-12">
        <Reveal>
          <Link
            href="/"
            className="tap-target group relative inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary transition-colors pointer:text-ink"
          >
            <FiArrowLeft className="h-4 w-4 arrow arrow--back" />
            Home
          </Link>
        </Reveal>

        <header className="mt-12">
          <Reveal>
            <h1 className="font-display text-heading text-ink">Writing</h1>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="mt-4 max-w-measure text-body text-ink-secondary">
              Notes on building, and on the craft itself.
            </p>
          </Reveal>
        </header>

        {posts.length > 0 ? (
          <>
            <ul className="mt-12">
              {posts.map((post, i) => (
                <li key={post.slug}>
                  <Reveal delay={i * 0.05}>
                    <WritingRow post={post} heading="h2" />
                  </Reveal>
                </li>
              ))}
            </ul>
            <div className="border-t border-border" />
          </>
        ) : (
          <p className="mt-12 border-y border-border py-6 text-body text-ink-secondary">
            No articles are published yet.
          </p>
        )}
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
