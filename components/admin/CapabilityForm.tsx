'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import { StringListField } from './StringListField';
import { inputClass, btnPrimary } from './ui';

type State = { error?: string; ok?: boolean } | null;
type Values = { title: string; blurb: string; items: string[] };

export function CapabilityForm({
  action,
  initial,
  submitLabel = 'Save',
}: {
  action: (s: State, fd: FormData) => Promise<State>;
  initial?: Partial<Values>;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  const v: Values = { title: '', blurb: '', items: [], ...initial };

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>}
      <input name="title" defaultValue={v.title} placeholder="Group title" className={inputClass} />
      <textarea
        name="blurb"
        defaultValue={v.blurb}
        rows={2}
        placeholder="Short description"
        className={inputClass}
      />
      <StringListField name="items" label="Items" initial={v.items} placeholder="Skill / tool" />
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
