'use client';

import { startTransition, useActionState, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { credentialKinds, type CredentialKind } from '@/lib/studio/enums';
import { Field, Notice, buttonClass, selectClass } from '@/components/studio/ui';
import { inputClass } from './ui';

const kindLabels: Record<CredentialKind, string> = {
  certification: 'Certification',
  course: 'Course',
  award: 'Award',
};

type State = { error?: string; ok?: boolean } | null;
type Values = {
  kind: string;
  title: string;
  issuer: string;
  badge: string;
  credentialUrl: string;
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
  const [state, dispatch, pending] = useActionState<State, FormData>(action, null);
  const formRef = useRef<HTMLFormElement>(null);
  const adding = !initial;

  const v: Values = {
    kind: 'certification',
    title: '',
    issuer: '',
    badge: '',
    credentialUrl: '',
    org: '',
    year: '',
    detail: '',
    ...initial,
  };
  const [kind, setKind] = useState(v.kind);
  const urlId = useId();

  useEffect(() => {
    if (!state?.ok) return;
    if (adding) {
      formRef.current?.reset();
      setKind('certification');
    }
    router.refresh();
  }, [state, router, adding]);

  // Dispatch manually so React doesn't clear the other fields after a rejected URL.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return (
    <form ref={formRef} action={dispatch} onSubmit={submit} className="space-y-3">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <div className="grid gap-3 sm:grid-cols-2">
        <select
          name="kind"
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          aria-label="Kind"
          className={selectClass}
        >
          {credentialKinds.map((value) => (
            <option key={value} value={value}>{kindLabels[value]}</option>
          ))}
        </select>
        <input name="title" defaultValue={v.title} placeholder="Title" aria-label="Title" className={inputClass} />
        <input
          name="issuer"
          defaultValue={v.issuer}
          placeholder="Issuer or course provider"
          aria-label="Issuer or course provider"
          className={inputClass}
        />
        <input
          name="badge"
          defaultValue={v.badge}
          placeholder="Badge (e.g. AZ-900)"
          aria-label="Badge (certification)"
          className={inputClass}
        />
        {kind !== 'award' && (
          <Field
            id={urlId}
            label="Credential URL (optional)"
            hint="Use the public verification or completion link. Leave blank to show the title without a link."
            className="min-w-0 sm:col-span-2"
          >
            <input
              id={urlId}
              name="credentialUrl"
              type="url"
              defaultValue={v.credentialUrl}
              placeholder="https://"
              aria-describedby={`${urlId}-hint`}
              className={inputClass}
            />
          </Field>
        )}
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
