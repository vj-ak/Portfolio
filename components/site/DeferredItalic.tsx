'use client';

import { useEffect } from 'react';

/**
 * Fetches the Fraunces italic face once the page has loaded and gone idle, then marks the document
 * so the About pull quote switches to it (see `.font-display-italic` in globals.css). The quote sits
 * below the fold, so the swap happens off screen and the face never competes with the first paint.
 */
export function DeferredItalic() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute('data-italic-ready')) return;
    const ready = () => root.setAttribute('data-italic-ready', '');
    const family = getComputedStyle(root).getPropertyValue('--font-fraunces-italic').trim();
    if (!family || !document.fonts) {
      ready();
      return;
    }

    let idleId = 0;
    // Safari only recently gained requestIdleCallback.
    const hasIdle = typeof window.requestIdleCallback === 'function';
    const fetchFace = () => {
      document.fonts.load(`italic 400 1em ${family}`).catch(() => undefined).finally(ready);
    };
    const whenIdle = () => {
      idleId = hasIdle
        ? window.requestIdleCallback(fetchFace, { timeout: 2000 })
        : window.setTimeout(fetchFace, 200);
    };

    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    return () => {
      window.removeEventListener('load', whenIdle);
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  return null;
}
