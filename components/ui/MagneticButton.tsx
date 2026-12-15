'use client';

import { m, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { type MouseEvent, type ReactNode, useRef } from 'react';
import { cn } from '@/lib/utils';
import { pill } from './pill';

type Variant = 'primary' | 'ghost';

export function MagneticButton({
  href,
  children,
  variant = 'primary',
  className,
  download,
  external,
  ariaLabel,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  download?: boolean;
  external?: boolean;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });

  function onMove(e: MouseEvent<HTMLAnchorElement>) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const max = 6;
    x.set(Math.max(-max, Math.min(max, dx * 0.25)));
    y.set(Math.max(-max, Math.min(max, dy * 0.25)));
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <m.a
      ref={ref}
      href={href}
      download={download}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={{ x, y }}
      className={cn(pill[variant], className)}
    >
      {children}
    </m.a>
  );
}
