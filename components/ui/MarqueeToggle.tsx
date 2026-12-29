'use client';

import { useEffect, useState } from 'react';
import { FiPause, FiPlay } from 'react-icons/fi';

/**
 * Stops and restarts the skills marquee for keyboard and touch visitors, who can't pause it by
 * hovering (WCAG 2.2.2). Under reduced motion the marquee is static and this is hidden.
 */
export function MarqueeToggle({ viewportId }: { viewportId: string }) {
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const viewport = document.getElementById(viewportId);
    const section = viewport?.closest('.skills-marquee');
    if (!viewport || !section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(([entry]) => {
      viewport.toggleAttribute('data-playing', entry.isIntersecting);
      section.setAttribute('data-enhanced', '');
      setReady(true);
    });
    observer.observe(viewport);

    return () => {
      observer.disconnect();
      viewport.removeAttribute('data-playing');
      section.removeAttribute('data-enhanced');
      section.removeAttribute('data-paused');
    };
  }, [viewportId]);

  if (!ready) return null;

  return (
    <button
      type="button"
      aria-controls={viewportId}
      onClick={(e) => {
        const next = !paused;
        setPaused(next);
        e.currentTarget.closest('.skills-marquee')?.toggleAttribute('data-paused', next);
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
