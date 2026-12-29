'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { Notice, buttonClass } from '@/components/studio/ui';
import { PairListField } from './PairListField';

type State = { error?: string; ok?: boolean } | null;

type Props = {
  action: (s: State, fd: FormData) => Promise<State>;
  initial: {
    metrics: { value: string; label: string; note?: string }[];
    heroMeta: { label: string; value: string }[];
    aboutFacts: { label: string; value: string }[];
  };
};

export function ProfileStatsForm({ action, initial }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={formAction}>
      <fieldset className="space-y-6">
        <legend className="w-full border-b border-border pb-2 text-sm font-semibold text-ink">Profile stats</legend>
        <p className="text-sm text-ink-secondary">
          In a value, {'{years}'} shows completed years of experience and {'{experience}'} shows years and months. A
          metric whose value is {'{live}'} runs as a live counter, and {'{projects}'} and{' '}
          {'{certifications}'} count what is published. {'{ai}'} counts the skills in the Applied AI category and
          keeps the note you give it. All of them update on their own, and the others write their own note.
        </p>
        {state?.error && <Notice tone="error">{state.error}</Notice>}
        <PairListField
          name="metrics"
          label="Metrics (stat strip)"
          fields={[
            { key: 'value', label: 'Value' },
            { key: 'label', label: 'Label' },
            { key: 'note', label: 'Note', placeholder: 'Note beside a fixed or {ai} figure (optional)' },
          ]}
          initial={initial.metrics.map((m) => ({ ...m, note: m.note ?? '' }))}
        />
        <PairListField
          name="heroMeta"
          label="Hero meta (portrait caption)"
          fields={[
            { key: 'label', label: 'Label' },
            { key: 'value', label: 'Value' },
          ]}
          initial={initial.heroMeta}
        />
        <PairListField
          name="aboutFacts"
          label="About facts"
          fields={[
            { key: 'label', label: 'Label' },
            { key: 'value', label: 'Value' },
          ]}
          initial={initial.aboutFacts}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            aria-disabled={pending || undefined}
            onClick={(event) => {
              if (pending) event.preventDefault();
            }}
            className={buttonClass('secondary')}
          >
            {pending ? 'Saving…' : 'Save profile stats'}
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
      </fieldset>
    </form>
  );
}
