'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FiX } from 'react-icons/fi';
import type { SiteSettings } from '@/lib/settings-types';

type Announcement = SiteSettings['announcement'];

const BANNER_HEIGHT = '2.5rem';
const DISMISS_KEY = 'announcement:dismissed';

const variantClass: Record<Announcement['variant'], string> = {
  accent: 'bg-accent text-accent-contrast',
  info: 'bg-blue-600 text-white',
  success: 'bg-emerald-600 text-white',
  warning: 'bg-amber-500 text-black',
};

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function AnnouncementBanner({ announcement }: { announcement: Announcement }) {
  const { message, linkLabel, linkHref, dismissible, variant } = announcement;
  const [dismissed, setDismissed] = useState(false);

  // Dismissal is keyed by message text, so editing the message re-shows the banner.
  useEffect(() => {
    if (!dismissible) {
      setDismissed(false);
      return;
    }
    try {
      setDismissed(window.localStorage.getItem(DISMISS_KEY) === message);
    } catch {
      setDismissed(false);
    }
  }, [message, dismissible]);

  // Collapse the reserved top offset when the banner is hidden.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--banner-height', dismissed ? '0rem' : BANNER_HEIGHT);
    return () => root.style.setProperty('--banner-height', '0rem');
  }, [dismissed]);

  if (dismissed) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, message);
    } catch {
      /* ignore storage failures */
    }
    setDismissed(true);
  }

  const hasCta = Boolean(linkHref && linkLabel);
  const ctaClass = 'shrink-0 font-medium underline underline-offset-2 transition-opacity pointer:opacity-80';

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className={`on-colour fixed inset-x-0 top-0 z-50 flex h-[var(--banner-height)] items-center justify-center gap-4 px-12 text-label ${variantClass[variant]}`}
    >
      <p className="truncate text-center">{message}</p>
      {hasCta &&
        (isExternal(linkHref) ? (
          <a href={linkHref} target="_blank" rel="noopener noreferrer" className={ctaClass}>
            {linkLabel}
          </a>
        ) : (
          <Link href={linkHref} className={ctaClass}>
            {linkLabel}
          </Link>
        ))}
      {dismissible && (
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss announcement"
          className="tap-target absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 transition-opacity pointer:opacity-70"
        >
          <FiX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
