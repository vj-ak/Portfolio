'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import { StringListField } from './StringListField';
import { inputClass, btnPrimary } from './ui';

type State = { error?: string; ok?: boolean } | null;
type Values = {
  company: string;
  role: string;
  period: string;
  location: string;
  type: string;
  current: boolean;
  outcomes: string[];
};

export function ExperienceForm({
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

  const v: Values = {
    company: '',
    role: '',
    period: '',
    location: '',
    type: '',
    current: false,
    outcomes: [],
    ...initial,
  };

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="company" defaultValue={v.company} placeholder="Company" className={inputClass} />
        <input name="role" defaultValue={v.role} placeholder="Role" className={inputClass} />
        <input name="period" defaultValue={v.period} placeholder="Period (e.g. 2025 — Present)" className={inputClass} />
        <input name="location" defaultValue={v.location} placeholder="Location" className={inputClass} />
        <input name="type" defaultValue={v.type} placeholder="Type (Full-time, Internship…)" className={inputClass} />
        <label className="flex items-center gap-2 text-caption text-ink-secondary">
          <input
            type="checkbox"
            name="current"
            defaultChecked={v.current}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Current role
        </label>
      </div>
      <StringListField name="outcomes" label="Outcomes" initial={v.outcomes} placeholder="Achievement / outcome" />
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
