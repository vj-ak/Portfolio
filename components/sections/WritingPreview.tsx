import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { getPublishedPosts } from '@/lib/data/writing';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { WritingRow } from '@/components/ui/WritingRow';
import { Reveal } from '@/components/motion/Reveal';

export async function WritingPreview() {
  const posts = await getPublishedPosts();
  const latest = posts.slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <Section id="writing">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <Reveal>
            <h2 className="max-w-[20ch] font-display text-h2 text-ink">
              Notes on building, and on the craft itself.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <Link
              href="/writing"
              className="tap-target group relative hidden shrink-0 items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink sm:inline-flex"
            >
              All writing
              <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <ul className="mt-16">
          {latest.map((post, i) => (
            <li key={post.slug}>
              <Reveal delay={i * 0.05}>
                <WritingRow post={post} />
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="border-t border-border" />

        <Link
          href="/writing"
          className="tap-target group relative mt-8 inline-flex items-center gap-2 font-mono text-caption uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink sm:hidden"
        >
          All writing
          <FiArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </Container>
    </Section>
  );
}
