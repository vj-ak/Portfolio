import Link from 'next/link';
import { FiArrowRight, FiStar } from 'react-icons/fi';
import { getPublishedPosts } from '@/lib/data/writing';
import { readingTime } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/motion/Reveal';

export async function WritingPreview() {
  const posts = await getPublishedPosts();
  const latest = posts.slice(0, 3);

  return (
    <section id="writing" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <div className="flex flex-col gap-4">
            <Reveal>
              <span className="flex items-center gap-3 font-mono text-eyebrow uppercase text-ink-muted">
                <span className="text-accent">05</span>
                <span aria-hidden className="h-px w-8 bg-border" />
                Writing
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="max-w-[20ch] font-display text-h2 text-ink">
                Notes on building, and on the craft itself.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <Link
              href="/writing"
              className="hidden shrink-0 items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink sm:inline-flex"
            >
              All writing
              <FiArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <ul className="mt-14">
          {latest.map((post, i) => (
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
                    <h3 className="font-display text-h3 text-ink transition-colors group-hover:text-accent">
                      {post.title}
                    </h3>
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
        </ul>
        <div className="border-t border-border" />

        <Link
          href="/writing"
          className="mt-8 inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink sm:hidden"
        >
          All writing
          <FiArrowRight className="h-4 w-4" />
        </Link>
      </Container>
    </section>
  );
}
