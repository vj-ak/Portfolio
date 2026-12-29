'use client';

import { m, useIsPresent } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { FiDownload, FiX } from 'react-icons/fi';
import { chapters } from '@/lib/site';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { pill } from '@/components/ui/pill';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

const EASE = [0.22, 1, 0.36, 1] as const;

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useSiteSettings();
  const pathname = usePathname();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // False from the moment the sheet starts to close, while it is still fading out.
  const isPresent = useIsPresent();

  // Modal behaviour: focus moves into the sheet, Tab cycles inside it, Escape closes it,
  // and focus returns to whatever opened it as soon as it starts closing.
  useEffect(() => {
    if (!open || !isPresent) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const focusable = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = sheetRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, [open, isPresent, onClose]);

  if (!open) return null;

  const socials = [
    { href: settings.socials.github, label: 'GitHub' },
    { href: settings.socials.linkedin, label: 'LinkedIn' },
    { href: settings.socials.x, label: 'X / Twitter' },
  ].filter((s) => s.href);

  return (
    <m.div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!isPresent || undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bg"
    >
      {/* Sits exactly over the top bar, so the name and the button don't move when the sheet opens. */}
      <div className="topbar site-container flex h-[var(--header-height)] shrink-0 items-center justify-between gap-4">
        <Link href="/" onClick={onClose} className="tap-target group relative flex min-w-0 items-center gap-2">
          <span className="min-w-0 font-display text-body leading-tight text-ink transition-colors line-clamp-3 group-pointer:text-accent">{settings.name}</span>
          <span className="topbar-dot h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        </Link>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="tap-target relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-ink-secondary transition-colors pointer:border-ink-muted pointer:text-ink"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      {/* Centred when the screen has room; scrolls with the sheet when it doesn't (zoom, landscape). */}
      <nav className="site-container flex flex-1 shrink-0 flex-col justify-center gap-1">
        {chapters
          .filter((c) => c.id !== 'top')
          .map((c, i) => (
            <m.div
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE, delay: 0.05 + i * 0.04 }}
            >
              <Link
                href={c.id === 'writing' && pathname !== '/' ? '/writing' : `/#${c.id}`}
                onClick={onClose}
                className="group flex items-baseline gap-4 border-b border-border py-4"
              >
                <span className="font-mono text-label text-accent">{c.num}</span>
                <span className="font-display text-subheading text-ink transition-colors group-pointer:text-accent">{c.label}</span>
              </Link>
            </m.div>
          ))}
      </nav>

      {/* The two actions a visitor came for, within thumb reach, and the theme switch (the sheet
          covers the top bar's, which also gives way here when large text leaves the bar no room). */}
      <div
        className={`site-container flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 pt-6${socials.length === 0 ? ' pb-6' : ''}`}
      >
        <Link
          href="/#contact"
          onClick={onClose}
          className={pill.primary}
        >
          Get in touch
        </Link>
        {settings.resume && (
          <a
            href={settings.resume}
            download
            className="tap-target relative inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary underline-offset-4 transition-colors pointer:text-ink pointer:underline"
          >
            Résumé (PDF)
            <FiDownload aria-hidden className="arrow arrow--down h-3.5 w-3.5" />
          </a>
        )}
        <ThemeToggle className="ml-auto" />
      </div>

      {socials.length > 0 && (
        <div className="site-container flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 py-6 font-mono text-label uppercase tracking-wider text-ink-secondary">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-target relative transition-colors pointer:text-ink"
            >
              {s.label}
            </a>
          ))}
        </div>
      )}
    </m.div>
  );
}
