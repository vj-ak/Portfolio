'use client';

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

/**
 * Scroll reveal built on IntersectionObserver so it never depends on a lazy
 * motion feature bundle. Content stays in the DOM (SEO-safe) and is only hidden
 * once scripts run (`.js [data-reveal]` in globals.css), so it reads without
 * JavaScript; reduced-motion users see it appear instantly. Content on the first
 * screen should use `.rise-in` instead, which plays on load.
 */
export function Reveal({ children, className, delay = 0, y = 16, once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setShown(true);
            if (once) io.disconnect();
          } else if (!once) {
            setShown(false);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      data-reveal={shown ? 'shown' : 'hidden'}
      className={className}
      style={{ '--reveal-delay': `${delay}s`, '--reveal-y': `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}

const ENTRANCES = new Set(['rise-in', 'letter-in']);

const isEntrance = (animation: Animation) =>
  animation instanceof CSSAnimation && ENTRANCES.has(animation.animationName);

/**
 * A page that lands under its skeleton (components/loading) is already where the skeleton stood,
 * so its first-screen entrances end at once rather than arriving a second time. Scroll reveals
 * do the same in CSS while a skeleton is on screen (`.js:has(.pending-page)` in globals.css).
 */
export function settleEntrances() {
  document.getAnimations().filter(isEntrance).forEach((animation) => animation.finish());
}

// Letters that Fraunces joins (fi, ff, fl) move as one piece, and an accent or a no-break space stays with its letter.
const PIECES = /(?:ff[il]?|f[il]|.\p{M}*)\u00a0?/gu;
/** The last letter sets off by now, whatever the headline's length (globals.css has the rest of the timing). */
const LAST_LETTER_MS = 840;
const STEP_MS = 30;

/**
 * The hero headline, arriving letter by letter. The motion is CSS (`.headline-letter` in globals.css), so
 * it needs no hydration, and without scripts the letters are simply there. The heading's `aria-label`
 * carries the text; the letters are hidden from assistive tech.
 */
export function HeadlineLetters({ text }: { text: string }) {
  // Once the entrance has played, going to another page and back doesn't play it again.
  useEffect(() => {
    const running = document.getAnimations().filter(isEntrance).map((animation) => animation.finished);
    void Promise.allSettled(running).then(() => document.documentElement.setAttribute('data-entered', ''));
  }, []);

  const words = text.split(' ').map((word) => word.match(PIECES) ?? []);
  const step = Math.min(STEP_MS, LAST_LETTER_MS / Math.max(1, words.flat().length - 1));
  let n = 0;
  return (
    <span aria-hidden="true">
      {words.map((word, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span className="inline-block">
            {word.map((piece, j) => (
              <span key={j} className="headline-letter" style={{ '--wait': `${Math.round(n++ * step)}ms` } as CSSProperties}>
                {piece}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
