'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus } from 'react-icons/fi';

type CategoryActionState = { error?: string; ok?: boolean } | null;

type Props = {
  action: (state: CategoryActionState, formData: FormData) => Promise<CategoryActionState>;
};

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';

export function CategoryCreateForm({ action }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<CategoryActionState, FormData>(action, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [state, router]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-3 rounded-lg border border-border bg-surface p-4"
    >
      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" placeholder="Name" className={inputClass} />
        <input name="slug" placeholder="Slug (optional)" className={inputClass} />
      </div>
      <input name="description" placeholder="Description (optional)" className={inputClass} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        <FiPlus className="h-4 w-4" />
        Add category
      </button>
    </form>
  );
}
