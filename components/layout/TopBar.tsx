'use client';

import { AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiMenu } from 'react-icons/fi';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { onScrollFrame } from '@/lib/scroll-frame';
import { chapters } from '@/lib/site';
import { cn } from '@/lib/utils';
import { pill } from '@/components/ui/pill';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { MobileMenu } from './MobileMenu';
import { useHeroAction } from './useHeroAction';

const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'writing', label: 'Writing' },
];

// Every home chapter maps to the nav item it belongs under, so the marker clears at the top
// and at Contact instead of sticking on the last section seen.
const NAV_FOR_CHAPTER: Record<string, string> = {
  work: 'work',
  experience: 'experience',
  about: 'about',
  capabilities: 'about',
  credentials: 'about',
  writing: 'writing',
};

export function TopBar() {
  const settings = useSiteSettings();
  const pathname = usePathname();
  const heroAction = useHeroAction();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const progressRef = useRef<HTMLSpanElement>(null);
  // Stable, so the open menu's focus handling doesn't re-run on every scroll-driven render.
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Shares the page's one scroll loop, and the bar only re-renders when it crosses 24px. The progress
  // line runs on a CSS scroll timeline where supported; otherwise its transform is written here.
  useEffect(() => {
    const scrollTimeline = CSS.supports('animation-timeline', 'scroll()');
    return onScrollFrame(() => {
      setScrolled(window.scrollY > 24);
      if (scrollTimeline || !progressRef.current) return;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, el.scrollTop / max) : 0})`;
    });
  }, []);

  useEffect(() => {
    if (pathname !== '/') {
      // Off the home page, the nav marks which part of the site you're in.
      setActive(pathname.startsWith('/work') ? 'work' : pathname.startsWith('/writing') ? 'writing' : '');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(NAV_FOR_CHAPTER[entry.target.id] ?? '');
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <header
        data-scrolled={scrolled || undefined}
        className={cn(
          'site-bar fixed inset-x-0 top-[var(--banner-height)] z-50 h-[var(--header-height)] transition-colors',
          scrolled ? 'border-b border-border bg-veil backdrop-blur-md' : 'border-b border-transparent',
        )}
      >
        <div className="topbar site-container site-grid flex h-full items-center justify-between max-md:gap-4 md:grid">
          <Link href="/" className="tap-target group relative flex min-w-0 items-center gap-2 md:col-span-1 md:row-start-1 md:justify-self-start lg:col-span-3">
            <span className="min-w-0 font-display text-body leading-tight text-ink transition-colors line-clamp-3 group-pointer:text-accent">{settings.name}</span>
            <span className="topbar-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          </Link>

          <nav aria-label="Primary" className="topbar-nav items-center gap-6 md:col-span-2 md:col-start-2 md:row-start-1 lg:col-span-5 lg:col-start-4">
            {navLinks.map((l) => {
              const isActive = active === l.id;
              return (
                <Link
                  key={l.id}
                  href={l.id === 'writing' && pathname !== '/' ? '/writing' : `/#${l.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'tap-target relative font-mono text-label uppercase tracking-wider transition-colors pointer:text-ink',
                    isActive ? 'text-ink' : 'text-ink-secondary',
                  )}
                >
                  {l.label}
                  <span
                    className={cn(
                      'absolute -bottom-1 left-0 h-px bg-accent transition-all',
                      isActive ? 'w-full opacity-100' : 'w-0 opacity-0',
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-4 md:col-span-2 md:col-start-3 md:row-start-1 md:justify-self-end lg:col-span-4 lg:col-start-9">
            <ThemeToggle className="topbar-theme" />
            <Link
              href="/#contact"
              // Beside the hero's own button this is a text link, shifted so its label ends on the page edge.
              className={cn(
                pill.compact,
                'topbar-cta tap-target relative transition',
                heroAction &&
                  'translate-x-4 bg-transparent font-normal text-ink-secondary pointer:bg-transparent pointer:text-ink dark:font-normal',
              )}
            >
              Get in touch
            </Link>
            {/* A link to the footer index until scripts run; then it opens the menu sheet. */}
            <a
              href="#site-index"
              onClick={(e) => {
                e.preventDefault();
                setMenuOpen(true);
              }}
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className="topbar-menu tap-target relative h-9 w-9 items-center justify-center rounded-full border border-border text-ink-secondary transition-colors pointer:border-ink-muted pointer:text-ink"
            >
              <FiMenu className="h-5 w-5" />
            </a>
          </div>
        </div>
        <span aria-hidden className="bar-ground">
          <span data-night />
        </span>
        <span ref={progressRef} aria-hidden className="reading-progress absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
      </header>

      <AnimatePresence>
        {menuOpen && <MobileMenu open={menuOpen} onClose={closeMenu} />}
      </AnimatePresence>
    </>
  );
}
