'use client';

import { useEffect, useState } from 'react';
import { FiArchive, FiFolder, FiX } from 'react-icons/fi';
import { buttonClass, selectClass } from '@/components/studio/ui';
import { ConfirmSubmit } from './ConfirmSubmit';
import { cn } from '@/lib/utils';

const BOX_SELECTOR = 'input[type="checkbox"][name="ids"][form="bulk-form"]';

/**
 * Bulk actions over the rows' checkboxes. The checkboxes live in the table and join this form
 * through their `form` attribute, so the list works as ordinary HTML forms.
 */
export function BulkBar({
  action,
  returnTo,
  categories,
}: {
  action: (formData: FormData) => Promise<void>;
  returnTo: string;
  categories: { id: number; name: string }[];
}) {
  const [selected, setSelected] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const boxes = () => Array.from(document.querySelectorAll<HTMLInputElement>(BOX_SELECTOR));
    const sync = () => {
      const all = boxes();
      setTotal(all.length);
      setSelected(all.filter((b) => b.checked).length);
      const master = document.getElementById('select-all') as HTMLInputElement | null;
      if (master) {
        const n = all.filter((b) => b.checked).length;
        master.checked = n > 0 && n === all.length;
        master.indeterminate = n > 0 && n < all.length;
      }
    };
    const onChange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.id === 'select-all') {
        for (const box of boxes()) box.checked = target.checked;
      }
      if (target.id === 'select-all' || target.matches(BOX_SELECTOR)) sync();
    };
    sync();
    document.addEventListener('change', onChange);
    return () => document.removeEventListener('change', onChange);
  }, []);

  const clear = () => {
    for (const box of document.querySelectorAll<HTMLInputElement>(BOX_SELECTOR)) box.checked = false;
    const master = document.getElementById('select-all') as HTMLInputElement | null;
    if (master) {
      master.checked = false;
      master.indeterminate = false;
    }
    setSelected(0);
  };

  const none = selected === 0;
  return (
    // Hidden until a row is ticked: the list's `group/list` wrapper reveals it with CSS alone, and it
    // docks to the bottom of the screen so selecting never shifts the rows above.
    <form
      id="bulk-form"
      action={action}
      className="sticky bottom-3 z-10 mt-4 hidden flex-wrap items-center gap-2 rounded-md border border-ink-muted bg-elevated px-3 py-2 shadow-lg group-has-[.bulk-select:checked]/list:flex"
    >
      <input type="hidden" name="returnTo" value={returnTo} />
      <p aria-live="polite" className="mr-auto text-sm text-ink-secondary">
        <span className="font-medium text-ink">{selected}</span> of {total} selected
      </p>
      <ConfirmSubmit
        name="op"
        value="archive"
        disabled={none}
        title={`Archive ${selected} ${selected === 1 ? 'article' : 'articles'}?`}
        message="Published articles leave the public site and are kept for restoring later. Other statuses are skipped."
        confirmLabel="Archive"
        danger
        className={buttonClass('secondary', 'sm')}
      >
        <FiArchive aria-hidden className="h-3.5 w-3.5" />
        Archive
      </ConfirmSubmit>
      <label htmlFor="bulk-category" className="sr-only">
        Category to assign
      </label>
      <select id="bulk-category" name="categoryId" defaultValue="" disabled={none} className={cn(selectClass, 'h-8 w-44 text-sm')}>
        <option value="" disabled>
          Category…
        </option>
        <option value="none">No category</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <button type="submit" name="op" value="category" disabled={none} className={buttonClass('secondary', 'sm')}>
        <FiFolder aria-hidden className="h-3.5 w-3.5" />
        Set category
      </button>
      {!none && (
        <button type="button" onClick={clear} className={buttonClass('quiet', 'sm')}>
          <FiX aria-hidden className="h-3.5 w-3.5" />
          Clear
        </button>
      )}
    </form>
  );
}
