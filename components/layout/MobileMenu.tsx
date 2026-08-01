'use client';

import { m } from 'framer-motion';
import Link from 'next/link';
import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import { chapters } from '@/lib/site';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';

const EASE = [0.22, 1, 0.36, 1] as const;

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useSiteSettings();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: EASE }}
      className="fixed inset-0 z-[60] flex flex-col bg-bg lg:hidden"
    >
      <div className="flex h-[var(--header-height)] items-center justify-between px-6">
        <span className="font-display text-lg">{settings.name}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-ink-secondary hover:text-ink"
        >
          <FiX className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex flex-1 flex-col justify-center gap-1 px-6">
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
                href={`/#${c.id}`}
                onClick={onClose}
                className="flex items-baseline gap-4 border-b border-border py-4"
              >
                <span className="font-mono text-caption text-accent">{c.num}</span>
                <span className="font-display text-h3 text-ink">{c.label}</span>
              </Link>
            </m.div>
          ))}
      </nav>

      <div className="flex items-center gap-6 px-6 py-8 font-mono text-caption uppercase tracking-wider text-ink-secondary">
        <a href={settings.socials.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href={settings.socials.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a href={settings.socials.x} target="_blank" rel="noopener noreferrer">
          X
        </a>
      </div>
    </m.div>
  );
}
