'use client';

import { useState } from 'react';
import { FiPause, FiPlay } from 'react-icons/fi';

/**
 * Stops and restarts the skills marquee for keyboard and touch visitors, who can't pause it by
 * hovering (WCAG 2.2.2). Under reduced motion the marquee is static and this is hidden.
 */
export function MarqueeToggle() {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      data-requires-js
      onClick={(e) => {
        const next = !paused;
        setPaused(next);
        e.currentTarget.closest('.skills-marquee')?.toggleAttribute('data-paused', next);
      }}
      className="skills-marquee-toggle tap-target relative inline-flex shrink-0 items-center gap-1.5 font-mono text-eyebrow uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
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
