'use client';

import { useState } from 'react';
import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { buttonClass, selectClass } from '@/components/studio/ui';
import { inputClass, labelClass, iconBtn } from './ui';

const KINDS = ['service', 'client', 'ai', 'data'];
type NodeRow = { label: string; sub: string; kind: string };

// Submits a JSON array of { label, sub, kind } architecture nodes under `name`.
export function NodeListField({
  name,
  label,
  initial = [],
}: {
  name: string;
  label: string;
  initial?: { label: string; sub?: string; kind?: string }[];
}) {
  const [rows, setRows] = useState<NodeRow[]>(
    initial.length
      ? initial.map((n) => ({ label: n.label ?? '', sub: n.sub ?? '', kind: n.kind ?? 'service' }))
      : [{ label: '', sub: '', kind: 'service' }],
  );

  const clean = rows
    .filter((r) => r.label.trim() !== '')
    .map((r) => ({ label: r.label.trim(), sub: r.sub.trim() || undefined, kind: r.kind }));

  const update = (i: number, key: keyof NodeRow, v: string) =>
    setRows((a) => a.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const add = () => setRows((a) => [...a, { label: '', sub: '', kind: 'service' }]);
  const remove = (i: number) =>
    setRows((a) => (a.length > 1 ? a.filter((_, j) => j !== i) : [{ label: '', sub: '', kind: 'service' }]));
  const move = (i: number, dir: -1 | 1) =>
    setRows((a) => {
      const b = [...a];
      const j = i + dir;
      if (j < 0 || j >= b.length) return b;
      [b[i], b[j]] = [b[j], b[i]];
      return b;
    });

  return (
    <div role="group" aria-label={label}>
      <span className={labelClass}>{label}</span>
      <input type="hidden" name={name} value={JSON.stringify(clean)} />
      <div className="mt-1.5 space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-3">
              <input
                value={r.label}
                onChange={(e) => update(i, 'label', e.target.value)}
                placeholder="Label"
                aria-label={`Node ${i + 1}: label`}
                className={inputClass}
              />
              <input
                value={r.sub}
                onChange={(e) => update(i, 'sub', e.target.value)}
                placeholder="Sub-label"
                aria-label={`Node ${i + 1}: sub-label`}
                className={inputClass}
              />
              <select
                value={r.kind}
                onChange={(e) => update(i, 'kind', e.target.value)}
                aria-label={`Node ${i + 1}: kind`}
                className={selectClass}
              >
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={iconBtn} aria-label={`Move node ${i + 1} up`}>
              <FiChevronUp aria-hidden className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(i, 1)}
              disabled={i === rows.length - 1}
              className={iconBtn}
              aria-label={`Move node ${i + 1} down`}
            >
              <FiChevronDown aria-hidden className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => remove(i)} className={iconBtn} aria-label={`Remove node ${i + 1}`}>
              <FiTrash2 aria-hidden className="h-4 w-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={add} className={buttonClass('quiet', 'sm', '-ml-2.5')}>
          <FiPlus aria-hidden className="h-4 w-4" />
          Add node
        </button>
      </div>
    </div>
  );
}
