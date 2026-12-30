'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export type ArticleSection = { id: string; title: string };

/**
 * The article's sections in the margin beside the prose, held in view as the reader scrolls.
 * Proof Red marks the section being read: the last heading to pass under the fixed chrome.
 */
export function ArticleContents({ sections, className }: { sections: ArticleSection[]; className?: string }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      // Matches html's scroll-padding-top, so a heading reached from this list counts as current.
      const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current: string | null = null;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line + 1) current = heading.id;
      }
      // The last sections may never reach the line on a short page; the end of the page reaches them.
      if (atEnd && current) current = headings[headings.length - 1].id;
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  return (
    <nav aria-labelledby="article-contents" className={className}>
      <p id="article-contents" className="font-mono text-label uppercase tracking-wider text-ink-muted">
        Contents
      </p>
      <ol className="mt-4 border-l border-border">
        {sections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  '-ml-px block border-l-2 py-1 pl-4 text-label transition-colors [overflow-wrap:anywhere]',
                  current
                    ? 'border-accent text-ink'
                    : 'border-transparent text-ink-secondary pointer:text-ink',
                )}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
