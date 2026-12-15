'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Notice, buttonClass } from '@/components/studio/ui';
import { inputClass } from './ui';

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
        <div className="w-full">
          <Notice tone="error">{state.error}</Notice>
        </div>
      )}
      <input
        name="name"
        defaultValue={v.name}
        placeholder="Skill / technology"
        aria-label="Skill or technology"
        className={`${inputClass} min-w-[10rem] flex-1`}
      />
      <input
        name="category"
        defaultValue={v.category}
        placeholder="Category (optional)"
        aria-label="Category"
        list="skill-categories"
        className={`${inputClass} min-w-[10rem] flex-1`}
      />
      <datalist id="skill-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <button
        type="submit"
        aria-disabled={pending || undefined}
        onClick={(event) => {
          if (pending) event.preventDefault();
        }}
        className={buttonClass(initial ? 'secondary' : 'primary')}
      >
        {pending ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
