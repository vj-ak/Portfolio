'use client';

import { useEffect, useState } from 'react';
import { FiPause, FiPlay } from 'react-icons/fi';

/**
 * Stops and restarts a marquee for keyboard and touch visitors, who can't pause it by
 * hovering (WCAG 2.2.2). Under reduced motion the marquee is static and this is hidden.
 */
export function MarqueeToggle({
  viewportId,
  label,
  focusableViewport,
}: {
  viewportId: string;
  label?: string;
  focusableViewport?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const viewport = document.getElementById(viewportId);
    const root = viewport?.closest('[data-marquee]');
    if (!viewport || !root || typeof IntersectionObserver === 'undefined') return;

    let inView = false;
    const motion = focusableViewport ? window.matchMedia('(prefers-reduced-motion: no-preference)') : null;
    const syncFocus = () => {
      if (motion?.matches) viewport.setAttribute('tabindex', '0');
      else viewport.removeAttribute('tabindex');
    };
    const syncPlayback = () => viewport.toggleAttribute('data-playing', inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
      root.setAttribute('data-enhanced', '');
      setReady(true);
    });
    observer.observe(viewport);
    document.addEventListener('visibilitychange', syncPlayback);
    if (motion) {
      syncFocus();
      motion.addEventListener('change', syncFocus);
    }

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      if (motion) {
        motion.removeEventListener('change', syncFocus);
        viewport.removeAttribute('tabindex');
      }
      viewport.removeAttribute('data-playing');
      root.removeAttribute('data-enhanced');
      root.removeAttribute('data-paused');
    };
  }, [viewportId, focusableViewport]);

  if (!ready) return null;

  return (
    <button
      type="button"
      aria-controls={viewportId}
      aria-label={label ? `${paused ? 'Play' : 'Pause'} ${label}` : undefined}
      onClick={(e) => {
        const next = !paused;
        setPaused(next);
        e.currentTarget.closest('[data-marquee]')?.toggleAttribute('data-paused', next);
      }}
      className="tap-target relative hidden shrink-0 items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-muted transition-colors pointer:text-ink motion-safe:inline-flex"
    >
      {paused ? (
        <FiPlay aria-hidden className="h-3.5 w-3.5" />
      ) : (
        <FiPause aria-hidden className="h-3.5 w-3.5" />
      )}
      {paused ? 'Play' : 'Pause'}
    </button>
  );
}
