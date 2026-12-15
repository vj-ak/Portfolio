'use client';

import { AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiMenu } from 'react-icons/fi';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { chapters } from '@/lib/site';
import { cn } from '@/lib/utils';
import { pill } from '@/components/ui/pill';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { MobileMenu } from './MobileMenu';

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
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  const progressRef = useRef<HTMLSpanElement>(null);
  // Stable, so the open menu's focus handling doesn't re-run on every scroll-driven render.
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // At most one update per frame, and the bar only re-renders when it crosses 24px. The progress
  // line runs on a CSS scroll timeline where supported; otherwise its transform is written here.
  useEffect(() => {
    const scrollTimeline = CSS.supports('animation-timeline', 'scroll()');
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      if (scrollTimeline || !progressRef.current) return;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, el.scrollTop / max) : 0})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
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
        className={cn(
          'fixed inset-x-0 top-[var(--banner-height)] z-50 h-[var(--header-height)] transition-colors duration-300',
          scrolled ? 'border-b border-border bg-veil backdrop-blur-md' : 'border-b border-transparent',
        )}
      >
        <div className="topbar mx-auto flex h-full max-w-content items-center justify-between gap-3 px-6 sm:px-8 lg:px-12">
          <Link href="/" className="tap-target group relative flex min-w-0 items-center gap-2">
            <span className="min-w-0 font-display text-lg leading-tight tracking-tight text-ink line-clamp-3">{settings.name}</span>
            <span className="topbar-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent transition-transform duration-300 group-hover:scale-125" />
          </Link>

          <nav aria-label="Primary" className="topbar-nav items-center gap-8">
            {navLinks.map((l) => {
              const isActive = active === l.id;
              return (
                <Link
                  key={l.id}
                  href={l.id === 'writing' && pathname !== '/' ? '/writing' : `/#${l.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'tap-target relative font-mono text-caption uppercase tracking-wider transition-colors duration-200 hover:text-ink',
                    isActive ? 'text-ink' : 'text-ink-secondary',
                  )}
                >
                  {l.label}
                  <span
                    className={cn(
                      'absolute -bottom-1.5 left-0 h-px bg-accent transition-all duration-300 ease-out',
                      isActive ? 'w-full opacity-100' : 'w-0 opacity-0',
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <ThemeToggle className="topbar-theme" />
            <Link
              href="/#contact"
              className={cn(pill.compact, 'topbar-cta tap-target relative')}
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
              className="topbar-menu tap-target relative h-9 w-9 items-center justify-center rounded-full border border-border text-ink-secondary transition-colors duration-200 hover:border-ink-muted hover:text-ink"
            >
              <FiMenu className="h-5 w-5" />
            </a>
          </div>
        </div>
        <span ref={progressRef} aria-hidden className="reading-progress absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
      </header>

      <AnimatePresence>
        {menuOpen && <MobileMenu open={menuOpen} onClose={closeMenu} />}
      </AnimatePresence>
    </>
  );
}
