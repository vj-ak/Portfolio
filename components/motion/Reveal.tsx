'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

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

const ENTRANCES = new Set(['rise-in', 'statement-rise']);

/**
 * A page that lands under its skeleton (components/loading) is already where the skeleton stood,
 * so its first-screen entrances end at once rather than arriving a second time. Scroll reveals
 * do the same in CSS while a skeleton is on screen (`.js:has(.pending-page)` in globals.css).
 */
export function settleEntrances() {
  document.getAnimations().forEach((animation) => {
    if (animation instanceof CSSAnimation && ENTRANCES.has(animation.animationName)) animation.finish();
  });
}

/**
 * Hero statement: the authored lines flow as one balanced block that rises from behind
 * a mask. The motion is CSS (`.statement-mask` in globals.css), so the text paints
 * without waiting for hydration and stays visible when scripts are off.
 */
export function MaskStatement({ lines, className }: { lines: string[]; className?: string }) {
  // A dash never starts a line: bind it to the word before with a no-break space.
  const text = lines.join(' ').replace(/ ([—–])/g, '\u00a0$1');
  return (
    <span className={className ? `statement-mask ${className}` : 'statement-mask'}>
      <span className="block">{text}</span>
    </span>
  );
}
