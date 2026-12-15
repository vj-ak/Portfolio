'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { Notice, buttonClass, selectClass } from '@/components/studio/ui';
import { inputClass } from './ui';

type State = { error?: string; ok?: boolean } | null;
type Values = {
  kind: string;
  title: string;
  issuer: string;
  badge: string;
  org: string;
  year: string;
  detail: string;
};

export function CredentialForm({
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
    kind: 'certification',
    title: '',
    issuer: '',
    badge: '',
    org: '',
    year: '',
    detail: '',
    ...initial,
  };

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <div className="grid gap-3 sm:grid-cols-2">
        <select name="kind" defaultValue={v.kind} aria-label="Kind" className={selectClass}>
          <option value="certification">Certification</option>
          <option value="award">Award</option>
        </select>
        <input name="title" defaultValue={v.title} placeholder="Title" aria-label="Title" className={inputClass} />
        <input
          name="issuer"
          defaultValue={v.issuer}
          placeholder="Issuer (certification)"
          aria-label="Issuer (certification)"
          className={inputClass}
        />
        <input
          name="badge"
          defaultValue={v.badge}
          placeholder="Badge (e.g. AZ-900)"
          aria-label="Badge (certification)"
          className={inputClass}
        />
        <input name="org" defaultValue={v.org} placeholder="Org (award)" aria-label="Organisation (award)" className={inputClass} />
        <input name="year" defaultValue={v.year} placeholder="Year (award)" aria-label="Year (award)" className={inputClass} />
      </div>
      <textarea
        name="detail"
        defaultValue={v.detail}
        rows={2}
        placeholder="Detail (award)"
        aria-label="Detail (award)"
        className={inputClass}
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
