'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { Notice, buttonClass } from '@/components/studio/ui';
import { StringListField } from './StringListField';
import { inputClass } from './ui';

type State = { error?: string; ok?: boolean } | null;
type Values = {
  company: string;
  client: string;
  clientPeriod: string;
  clientOutcomes: string[];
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
    client: '',
    clientPeriod: '',
    clientOutcomes: [],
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
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="company" defaultValue={v.company} placeholder="Company" aria-label="Company" className={inputClass} />
        <input name="role" defaultValue={v.role} placeholder="Role" aria-label="Role" className={inputClass} />
        <input
          name="period"
          defaultValue={v.period}
          placeholder="Period (e.g. 2025 — Present)"
          aria-label="Period"
          className={inputClass}
        />
        <input name="location" defaultValue={v.location} placeholder="Location" aria-label="Location" className={inputClass} />
        <input
          name="type"
          defaultValue={v.type}
          placeholder="Type (Full-time, Internship…)"
          aria-label="Type"
          className={inputClass}
        />
        <input
          name="client"
          defaultValue={v.client}
          placeholder="Client (optional)"
          aria-label="Client (optional)"
          className={inputClass}
        />
        <input
          name="clientPeriod"
          defaultValue={v.clientPeriod}
          placeholder="Client period (e.g. Dec 2025 — Present)"
          aria-label="Client period"
          className={inputClass}
        />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="current"
            defaultChecked={v.current}
            className="h-4 w-4 shrink-0 cursor-pointer rounded-sm"
          />
          Current role
        </label>
      </div>
      <StringListField name="outcomes" label="Outcomes" initial={v.outcomes} placeholder="Achievement / outcome" />
      <StringListField
        name="clientOutcomes"
        label="Outcomes for the client (shown only when a client is named)"
        initial={v.clientOutcomes}
        placeholder="Achievement / outcome for the client"
      />
      <div className="flex flex-wrap items-center gap-3 pt-1">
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
        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
          {state?.ok && !pending && (
            <>
              <FiCheckCircle aria-hidden className="h-4 w-4 shrink-0" />
              Saved.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
