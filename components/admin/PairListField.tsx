'use client';

import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';
const labelClass = 'text-caption font-mono uppercase tracking-wider text-ink-muted';
const iconBtn =
  'rounded border border-border p-1.5 text-ink-muted transition-colors hover:text-ink disabled:opacity-40';

export type PairField = { key: string; label: string; placeholder?: string };

function emptyRow(fields: PairField[]): Record<string, string> {
  return Object.fromEntries(fields.map((f) => [f.key, '']));
}

// Submits a JSON array of objects keyed by the field keys under `name`.
export function PairListField({
  name,
  label,
  fields,
  initial = [],
}: {
  name: string;
  label: string;
  fields: PairField[];
  initial?: Record<string, string>[];
}) {
  const [rows, setRows] = useState<Record<string, string>[]>(
    initial.length ? initial.map((r) => ({ ...emptyRow(fields), ...r })) : [emptyRow(fields)],
  );

  const clean = rows.filter((r) => fields.some((f) => (r[f.key] ?? '').trim() !== ''));

  const update = (i: number, key: string, v: string) =>
    setRows((a) => a.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const add = () => setRows((a) => [...a, emptyRow(fields)]);
  const remove = (i: number) =>
    setRows((a) => (a.length > 1 ? a.filter((_, j) => j !== i) : [emptyRow(fields)]));
  const move = (i: number, dir: -1 | 1) =>
    setRows((a) => {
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
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              {fields.map((f) => (
                <input
                  key={f.key}
                  value={r[f.key] ?? ''}
                  onChange={(e) => update(i, f.key, e.target.value)}
                  placeholder={f.placeholder ?? f.label}
                  className={inputClass}
                />
              ))}
            </div>
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={iconBtn} aria-label="Move up">
              <FiChevronUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === rows.length - 1}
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
