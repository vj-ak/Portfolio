'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, useState, type TextareaHTMLAttributes } from 'react';
import { FiImage, FiSearch, FiX } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Field, buttonClass, inputClass, labelText } from '@/components/studio/ui';
import { RevealImg } from '@/components/ui/RevealImage';
import type { MediaOption } from './ManuscriptEditor';

/** The ids a control's description and error use, for aria-describedby. */
export function describedBy(id: string, error?: string, hint?: boolean): string | undefined {
  if (error) return `${id}-error`;
  return hint ? `${id}-hint` : undefined;
}

/** A textarea that grows with its text instead of scrolling. */
export const AutoGrowTextarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function AutoGrowTextarea({ className, value, ...rest }, forwarded) {
    const inner = useRef<HTMLTextAreaElement | null>(null);
    useLayoutEffect(() => {
      const el = inner.current;
      // Where CSS sizes the field to its text, leave it: scrollHeight adds the glyphs' overhang.
      if (!el || CSS.supports('field-sizing', 'content')) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }, [value]);
    return (
      <textarea
        {...rest}
        value={value}
        rows={1}
        ref={(el) => {
          inner.current = el;
          if (typeof forwarded === 'function') forwarded(el);
          else if (forwarded) forwarded.current = el;
        }}
        // Sized to its text by CSS where supported, so the server render already stands at the
        // right height and nothing below it moves on hydration; the effect above covers the rest.
        className={cn('block w-full resize-none overflow-hidden [field-sizing:content]', className)}
      />
    );
  },
);

export function CharCount({ value, max, min }: { value: string; max: number; min?: number }) {
  const n = value.trim().length;
  const off = n > max || (min !== undefined && n > 0 && n < min);
  return (
    <span className={cn('font-mono text-eyebrow tabular-nums', off ? 'text-accent' : 'text-ink-muted')}>
      {n}
      {min !== undefined ? ` / ${min}–${max}` : ` / ${max}`}
    </span>
  );
}

export function CheckRow({
  id,
  checked,
  onChange,
  label,
  hint,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div data-field className="flex items-start gap-2.5 rounded-sm">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm text-ink">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-xs text-ink-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

/** Free-entry list (tags, keywords): Enter or comma adds, Backspace on empty removes the last. */
export function TagInput({
  id,
  value,
  onChange,
  suggestions = [],
  max,
  maxLength,
  placeholder,
  error,
  hint,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  max: number;
  maxLength: number;
  placeholder: string;
  error?: string;
  hint?: boolean;
}) {
  const [draft, setDraft] = useState('');
  const full = value.length >= max;

  const add = (raw: string) => {
    const next = [...value];
    for (const part of raw.split(',')) {
      const item = part.trim().slice(0, maxLength);
      if (item && next.length < max && !next.some((t) => t.toLowerCase() === item.toLowerCase())) next.push(item);
    }
    if (next.length !== value.length) onChange(next);
    setDraft('');
  };

  const listId = `${id}-suggestions`;
  return (
    <div
      data-field
      className={cn(
        'flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border bg-elevated px-2 py-1.5 transition-colors focus-within:border-accent focus-within:ring-1 focus-within:ring-accent',
        error ? 'border-accent' : 'border-border hover:border-ink-muted/70',
      )}
    >
      {value.map((item, i) => (
        <span key={item} className="inline-flex max-w-full items-center gap-1 rounded-sm bg-surface py-0.5 pl-1.5 pr-0.5 text-xs text-ink">
          <span className="truncate">{item}</span>
          <button
            type="button"
            aria-label={`Remove ${item}`}
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            className="relative rounded-sm p-0.5 text-ink-muted transition-colors hover:text-ink"
          >
            <FiX aria-hidden className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        list={suggestions.length ? listId : undefined}
        value={draft}
        disabled={full}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        placeholder={full ? `Up to ${max}` : value.length ? 'Add another' : placeholder}
        onChange={(e) => {
          const v = e.target.value;
          const picked = (e.nativeEvent as InputEvent).inputType === 'insertReplacementText';
          if (v.includes(',') || (picked && suggestions.includes(v))) add(v);
          else setDraft(v);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(draft);
          } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft && add(draft)}
        className="min-w-[7rem] flex-1 bg-transparent py-0.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none disabled:cursor-not-allowed"
      />
      {suggestions.length > 0 && (
        <datalist id={listId}>
          {suggestions
            .filter((s) => !value.some((t) => t.toLowerCase() === s.toLowerCase()))
            .map((s) => (
              <option key={s} value={s} />
            ))}
        </datalist>
      )}
    </div>
  );
}

/** A picture chosen from the media library or given by address, with a preview. */
export function ImageField({
  id,
  label,
  value,
  onChange,
  media,
  hint,
  error,
  aspect = 'aspect-[16/9]',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  media: MediaOption[];
  hint?: string;
  error?: string;
  aspect?: string;
}) {
  const [picking, setPicking] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div data-field className="space-y-2 rounded-sm">
        {value && (
          <div className={cn('overflow-hidden rounded-md border border-border bg-surface', aspect)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="flex gap-1.5">
          <input
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/media/… or https://…"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, error, !!hint)}
            className={cn(inputClass, 'min-w-0')}
          />
          <button type="button" onClick={() => setPicking(true)} className={buttonClass('secondary', 'md')}>
            <FiImage aria-hidden className="h-4 w-4" />
            Choose
          </button>
          {value && (
            <button type="button" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => onChange('')} className={buttonClass('quiet', 'icon')}>
              <FiX aria-hidden className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {picking && (
        <MediaPickerDialog
          title={`Choose ${label.toLowerCase()}`}
          media={media}
          onClose={() => setPicking(false)}
          onPick={(m) => {
            onChange(`/media/${m.filename}`);
            setPicking(false);
          }}
        />
      )}
    </Field>
  );
}

export function MediaPickerDialog({
  title,
  media,
  onClose,
  onPick,
}: {
  title: string;
  media: MediaOption[];
  onClose: () => void;
  onPick: (m: MediaOption) => void;
}) {
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<Element | null>(null);

  useEffect(() => {
    returnFocus.current = document.activeElement;
    searchRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const shown = q ? media.filter((m) => `${m.originalName} ${m.alt}`.toLowerCase().includes(q)) : media;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-picker-title"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-lg border border-border bg-elevated shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3">
          <h2 id="media-picker-title" className="font-display text-xl text-ink">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className={buttonClass('quiet', 'icon-sm')}>
            <FiX aria-hidden className="h-4 w-4" />
          </button>
        </div>
        <div className="border-b border-border px-5 py-3">
          <label htmlFor="media-search" className="sr-only">
            Search media
          </label>
          <div className="relative">
            <FiSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              id="media-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or alt text"
              className={cn(inputClass, 'pl-9')}
            />
          </div>
        </div>
        <div className="overflow-y-auto px-5 py-4">
          {shown.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shown.map((m) => (
                <li key={m.filename}>
                  <button
                    type="button"
                    onClick={() => onPick(m)}
                    className="block w-full overflow-hidden rounded-md border border-border text-left transition-colors hover:border-accent focus-visible:border-accent"
                  >
                    <span className="image-well relative block aspect-[16/10] bg-surface">
                      <RevealImg src={`/media/${m.filename}`} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </span>
                    <span className="block truncate px-2 py-1.5 text-xs text-ink-secondary">{m.alt || m.originalName}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">
              {media.length ? 'Nothing matches that search.' : 'No uploads yet. Add images under Media first.'}
            </p>
          )}
        </div>
        <p className={cn(labelText, 'border-t border-border px-5 py-2.5 normal-case tracking-normal')}>
          {media.length} {media.length === 1 ? 'image' : 'images'} in the library
        </p>
      </div>
    </div>
  );
}
