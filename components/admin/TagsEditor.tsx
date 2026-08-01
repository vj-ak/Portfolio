'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FiTrash2 } from 'react-icons/fi';
import { useConfirm } from './ConfirmDialog';

type Props = {
  tags: { tag: string; count: number }[];
  actions: {
    rename: (oldName: string, newName: string) => Promise<void>;
    remove: (name: string) => Promise<void>;
  };
};

export function TagsEditor({ tags, actions }: Props) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, start] = useTransition();

  function rename(oldName: string, value: string) {
    const next = value.trim();
    if (!next || next === oldName) return;
    start(async () => {
      await actions.rename(oldName, next);
      router.refresh();
    });
  }

  function remove(name: string) {
    void confirm({
      title: `Remove "${name}"?`,
      message: 'This removes the tag from all posts that use it.',
      confirmLabel: 'Remove',
      danger: true,
    }).then((ok) => {
      if (!ok) return;
      start(async () => {
        await actions.remove(name);
        router.refresh();
      });
    });
  }

  if (tags.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-surface px-5 py-8 text-body text-ink-secondary">
        No tags yet. Add tags while editing a post.
      </p>
    );
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border bg-surface">
      {tags.map((t) => (
        <div key={t.tag} className="flex items-center gap-3 px-5 py-3">
          <input
            defaultValue={t.tag}
            onBlur={(e) => rename(t.tag, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            className="flex-1 rounded border border-transparent bg-transparent px-2 py-1 text-body text-ink outline-none hover:border-border focus:border-accent"
          />
          <span className="text-caption text-ink-muted">{t.count}</span>
          <button
            type="button"
            onClick={() => remove(t.tag)}
            disabled={pending}
            aria-label={`Delete ${t.tag}`}
            className="rounded border border-border p-1.5 text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
