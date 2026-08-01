'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import { inputClass, btnPrimary } from './ui';

type State = { error?: string; ok?: boolean } | null;
type Values = { name: string; category: string };

export function SkillForm({
  action,
  initial,
  submitLabel = 'Save',
  categories = [],
}: {
  action: (s: State, fd: FormData) => Promise<State>;
  initial?: Partial<Values>;
  submitLabel?: string;
  categories?: string[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  const v: Values = { name: '', category: '', ...initial };

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      {state?.error && (
        <p className="w-full text-caption text-red-600 dark:text-red-400">{state.error}</p>
      )}
      <input
        name="name"
        defaultValue={v.name}
        placeholder="Skill / technology"
        className={`${inputClass} flex-1`}
      />
      <input
        name="category"
        defaultValue={v.category}
        placeholder="Category (optional)"
        list="skill-categories"
        className={`${inputClass} flex-1`}
      />
      <datalist id="skill-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
