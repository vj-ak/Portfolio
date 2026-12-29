'use client';

import { useEffect, useState } from 'react';
import { Container } from '@/components/ui/Container';

function Overlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== 'g' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]')) return;
      setVisible((on) => !on);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!visible) return null;
  return (
    <div data-grid-overlay aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
      <Container className="h-full">
        <div className="site-grid h-full">
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="col-span-1 border-x border-accent bg-accent/10 max-lg:[&:nth-child(n+5)]:hidden"
            />
          ))}
        </div>
      </Container>
    </div>
  );
}

/**
 * Press G to lay the page grid (`--grid-*` in globals.css) over the page. Development only: a
 * production build drops the overlay's code.
 */
export const GridOverlay = process.env.NODE_ENV === 'development' ? Overlay : () => null;
