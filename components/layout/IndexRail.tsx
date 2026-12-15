'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { chapters } from '@/lib/site';
import { cn } from '@/lib/utils';

export function IndexRail() {
  const pathname = usePathname();
  const [active, setActive] = useState('top');

  useEffect(() => {
    if (pathname !== '/') return;
    const ids = chapters.map((c) => c.id);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  if (pathname !== '/') return null;

  // Shown only where the side margin can hold it (content starts 48px clear of the marks).
  // Labels are overlays: they take no hit area over the page and appear on hover or focus.
  return (
    <nav
      aria-label="Section index"
      className="fixed left-0 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 pl-5 min-[1360px]:flex"
    >
      {chapters.map((c) => {
        const isActive = active === c.id;
        return (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="group relative flex items-center gap-3 py-1"
            aria-current={isActive ? 'true' : undefined}
          >
            <span
              className={cn(
                'font-mono text-eyebrow tabular-nums transition-colors duration-200',
                isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink',
              )}
            >
              {c.num}
            </span>
            <span
              aria-hidden
              className={cn(
                'h-px transition-all duration-300 ease-out',
                isActive ? 'w-6 bg-accent' : 'w-3 bg-ink-muted group-hover:w-6 group-hover:bg-ink',
              )}
            />
            <span
              className={cn(
                'pointer-events-none absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-sm bg-bg px-1.5 py-0.5 font-mono text-eyebrow uppercase opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100',
                isActive ? 'text-ink' : 'text-ink-secondary',
              )}
            >
              {c.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
}
