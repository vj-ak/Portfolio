'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { FiSearch, FiTrash2 } from 'react-icons/fi';
import { EmptyState, Notice, buttonClass, inputClass, labelText, ledgerCell, ledgerHead } from '@/components/studio/ui';
import { cn } from '@/lib/utils';
import { useConfirm } from './ConfirmDialog';

export type TagActionResult = { ok: true; message: string } | { ok: false; error: string };

type Tag = { tag: string; count: number };

type Props = {
  tags: Tag[];
  actions: {
    rename: (oldName: string, newName: string) => Promise<TagActionResult>;
    remove: (name: string) => Promise<TagActionResult>;
  };
};

const TAG_MAX = 40;

function articles(n: number): string {
  return `${n} ${n === 1 ? 'article' : 'articles'}`;
}

export function TagsEditor({ tags, actions }: Props) {
  const confirm = useConfirm();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const inFlight = useRef<string | null>(null);
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const statusRef = useRef<HTMLDivElement>(null);
  const focusAfter = useRef<{ tag: string } | 'status' | null>(null);

  // A renamed tag re-renders under its new name, so the caret follows it there; after a delete,
  // whose row disappears, focus moves to the result.
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    if (target === 'status') {
      if (status) {
        focusAfter.current = null;
        statusRef.current?.focus();
      }
      return;
    }
    const input = inputs.current.get(target.tag);
    if (input) {
      focusAfter.current = null;
      input.focus();
    }
  }, [tags, status]);

  async function commit(input: HTMLInputElement, oldName: string, viaKeyboard: boolean) {
    // Ignore a row already renamed (its input may blur as it is replaced) or a rename on its way.
    if (!input.isConnected || input.dataset.committed || inFlight.current) return;
    const next = input.value.trim();
    if (next === oldName) {
      input.value = oldName;
      return;
    }
    if (!next) {
      input.value = oldName;
      setStatus({ tone: 'error', text: `A tag needs a name, so “${oldName}” was kept.` });
      return;
    }

    // Held across the merge question too: the dialog takes focus, and that blur must not ask again.
    inFlight.current = oldName;
    try {
      const from = tags.find((t) => t.tag === oldName);
      if (tags.some((t) => t.tag === next)) {
        const ok = await confirm({
          title: `Merge “${oldName}” into “${next}”?`,
          message: `${articles(from?.count ?? 0)} tagged “${oldName}” will carry “${next}” instead, and “${oldName}” will be gone.`,
          confirmLabel: 'Merge tags',
        });
        if (!ok) {
          input.value = oldName;
          if (viaKeyboard) input.focus();
          return;
        }
      }

      setBusy(oldName);
      let result: TagActionResult;
      try {
        result = await actions.rename(oldName, next);
      } catch {
        result = { ok: false, error: `“${oldName}” wasn’t renamed. Check your connection and try again.` };
      }
      if (result.ok) {
        input.dataset.committed = 'true';
        focusAfter.current = viaKeyboard ? { tag: next.slice(0, TAG_MAX) } : null;
        setStatus({ tone: 'ok', text: result.message });
      } else {
        if (input.isConnected) input.value = oldName;
        setStatus({ tone: 'error', text: result.error });
      }
    } finally {
      inFlight.current = null;
      setBusy(null);
    }
  }

  async function onDelete(t: Tag) {
    if (inFlight.current) return;
    const ok = await confirm({
      title: `Delete “${t.tag}”?`,
      message: `It comes off ${articles(t.count)}. The articles themselves stay as they are. This can’t be undone.`,
      confirmLabel: 'Delete tag',
      danger: true,
    });
    if (!ok) return;
    inFlight.current = t.tag;
    setBusy(t.tag);
    let result: TagActionResult;
    try {
      result = await actions.remove(t.tag);
    } catch {
      result = { ok: false, error: `“${t.tag}” wasn’t deleted. Check your connection and try again.` };
    }
    inFlight.current = null;
    setBusy(null);
    focusAfter.current = 'status';
    setStatus(result.ok ? { tone: 'ok', text: result.message } : { tone: 'error', text: result.error });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>, name: string) {
    if (event.key === 'Enter') {
      event.preventDefault();
      void commit(event.currentTarget, name, true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.currentTarget.value = name;
    }
  }

  const q = query.trim().toLowerCase();
  const visible = q ? tags.filter((t) => t.tag.toLowerCase().includes(q)) : tags;

  return (
    <div className="space-y-4">
      <div ref={statusRef} tabIndex={-1} className="empty:hidden">
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
      </div>

      {tags.length === 0 ? (
        <EmptyState
          title="No tags yet"
          action={
            <Link href="/admin/articles" className={buttonClass('secondary')}>
              Open articles
            </Link>
          }
        >
          Tags are added in an article’s details. Once articles carry tags, each one appears here with the number of
          articles using it, ready to rename or remove.
        </EmptyState>
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-xs space-y-1.5">
              <label htmlFor="tag-filter" className={labelText}>
                Find a tag
              </label>
              <div className="relative">
                <FiSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="tag-filter"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter by name"
                  autoComplete="off"
                  className={cn(inputClass, 'h-9 pl-9')}
                />
              </div>
            </div>
            <p className="font-mono text-xs tabular-nums text-ink-muted" aria-live="polite">
              {q ? `${visible.length} of ${tags.length}` : `${tags.length} ${tags.length === 1 ? 'tag' : 'tags'}`}
            </p>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title="No tag matches"
              action={
                <button type="button" onClick={() => setQuery('')} className={buttonClass('secondary')}>
                  Clear the filter
                </button>
              }
            >
              No tag name contains “{query.trim()}”.
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[18rem] border-collapse text-sm">
                <caption className="sr-only">Tags, most used first</caption>
                <thead>
                  <tr>
                    <th scope="col" className={cn(ledgerHead, 'pl-2.5 pr-4')}>
                      Tag
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'w-24 pr-4 text-right')}>
                      Articles
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'w-12 text-right')}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((t) => {
                    const working = busy === t.tag;
                    return (
                      <tr key={t.tag} className={cn('hover:bg-surface', working && 'opacity-60')}>
                        <td className={cn(ledgerCell, 'py-2 pr-4')}>
                          <input
                            ref={(el) => {
                              if (el) inputs.current.set(t.tag, el);
                              else inputs.current.delete(t.tag);
                            }}
                            defaultValue={t.tag}
                            maxLength={TAG_MAX}
                            spellCheck={false}
                            autoComplete="off"
                            aria-label={`Rename tag “${t.tag}”`}
                            aria-describedby="tag-rename-hint"
                            onKeyDown={(event) => onKeyDown(event, t.tag)}
                            onBlur={(event) => void commit(event.currentTarget, t.tag, false)}
                            className={cn(
                              inputClass,
                              'h-8 w-full max-w-sm border-transparent bg-transparent px-2 py-1 hover:border-border focus:bg-elevated',
                            )}
                          />
                        </td>
                        <td className={cn(ledgerCell, 'py-2 pr-4 text-right font-mono tabular-nums text-ink-secondary')}>
                          {t.count}
                        </td>
                        <td className={cn(ledgerCell, 'py-2 text-right')}>
                          <button
                            type="button"
                            onClick={() => void onDelete(t)}
                            aria-disabled={working || undefined}
                            aria-label={`Delete tag “${t.tag}”`}
                            title="Delete"
                            className={buttonClass('danger', 'icon-sm')}
                          >
                            <FiTrash2 aria-hidden className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p id="tag-rename-hint" className="sr-only">
            Press Enter to rename it on every article that uses it, or Escape to undo your typing.
          </p>
        </>
      )}
    </div>
  );
}
