'use client';

import { useState, type ReactNode } from 'react';
import { FiSliders } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { buttonClass } from './ui';

/**
 * On narrow screens the list's filters fold behind one toggle so the articles start near the top;
 * from `lg` the toggle disappears and the filters sit inline in the form's grid.
 */
export function FilterDisclosure({ active, children }: { active: number; children: ReactNode }) {
  const [open, setOpen] = useState(active > 0);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="article-filters"
        onClick={() => setOpen((v) => !v)}
        className={buttonClass('secondary', 'md', 'justify-start lg:hidden')}
      >
        <FiSliders aria-hidden className="h-4 w-4" />
        {active ? `Filters · ${active}` : 'Filters'}
      </button>
      <div id="article-filters" className={cn('col-span-2 grid grid-cols-2 gap-3 max-lg:order-last lg:contents', !open && 'max-lg:hidden')}>
        {children}
      </div>
    </>
  );
}
