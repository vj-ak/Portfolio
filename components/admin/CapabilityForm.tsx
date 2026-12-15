'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { Notice, buttonClass } from '@/components/studio/ui';
import { StringListField } from './StringListField';
import { inputClass } from './ui';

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
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <input name="title" defaultValue={v.title} placeholder="Group title" aria-label="Group title" className={inputClass} />
      <textarea
        name="blurb"
        defaultValue={v.blurb}
        rows={2}
        placeholder="Short description"
        aria-label="Short description"
        className={inputClass}
      />
      <StringListField name="items" label="Items" initial={v.items} placeholder="Skill / tool" />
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
