'use client';

import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';
const labelClass = 'text-caption font-mono uppercase tracking-wider text-ink-muted';
const iconBtn =
  'rounded border border-border p-1.5 text-ink-muted transition-colors hover:text-ink disabled:opacity-40';

// Submits a JSON string[] under `name`; parent server action JSON-parses it.
export function StringListField({
  name,
  label,
  initial = [],
  placeholder,
}: {
  name: string;
  label: string;
  initial?: string[];
  placeholder?: string;
}) {
  const [items, setItems] = useState<string[]>(initial.length ? initial : ['']);
  const clean = items.map((s) => s.trim()).filter(Boolean);

  const update = (i: number, v: string) => setItems((a) => a.map((x, j) => (j === i ? v : x)));
  const add = () => setItems((a) => [...a, '']);
  const remove = (i: number) => setItems((a) => (a.length > 1 ? a.filter((_, j) => j !== i) : ['']));
  const move = (i: number, dir: -1 | 1) =>
    setItems((a) => {
      const b = [...a];
      const j = i + dir;
      if (j < 0 || j >= b.length) return b;
      [b[i], b[j]] = [b[j], b[i]];
      return b;
    });

  return (
    <div>
      <span className={labelClass}>{label}</span>
      <input type="hidden" name={name} value={JSON.stringify(clean)} />
      <div className="mt-1.5 space-y-2">
        {items.map((v, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              value={v}
              onChange={(e) => update(i, e.target.value)}
              placeholder={placeholder}
              className={inputClass}
            />
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={iconBtn} aria-label="Move up">
              <FiChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === items.length - 1}
              className={iconBtn}
              aria-label="Move down"
            >
              <FiChevronDown className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => remove(i)} className={iconBtn} aria-label="Remove">
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
        >
          <FiPlus className="h-4 w-4" />
          Add
        </button>
      </div>
    </div>
  );
}
