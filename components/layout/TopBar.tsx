'use client';

import { AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FiMenu } from 'react-icons/fi';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { MobileMenu } from './MobileMenu';

const navLinks = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'writing', label: 'Writing' },
];

export function TopBar() {
  const settings = useSiteSettings();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? (el.scrollTop / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (pathname !== '/') {
      setActive('');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    navLinks.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-[var(--banner-height)] z-50 h-[var(--header-height)] transition-colors duration-300',
          scrolled ? 'border-b border-border bg-bg/80 backdrop-blur-md' : 'border-b border-transparent',
        )}
      >
        <div className="mx-auto flex h-full max-w-content items-center justify-between px-6 sm:px-8 lg:px-12">
          <Link href="/" className="group flex items-center gap-2">
            <span className="font-display text-lg tracking-tight text-ink">{settings.name}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-300 group-hover:scale-125" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navLinks.map((l) => {
              const isActive = active === l.id;
              return (
                <Link
                  key={l.id}
                  href={`/#${l.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'relative font-mono text-caption uppercase tracking-wider transition-colors duration-200 hover:text-ink',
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

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/#contact"
              className="hidden rounded-full bg-accent px-5 py-2 font-mono text-caption uppercase tracking-wider text-accent-contrast transition-colors duration-200 hover:bg-accent-hover sm:inline-flex"
            >
              Get in touch
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-ink-secondary hover:text-ink md:hidden"
            >
              <FiMenu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-0.5 bg-accent transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </header>

      <AnimatePresence>
        {menuOpen && <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
