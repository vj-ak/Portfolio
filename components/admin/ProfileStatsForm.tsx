'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import { PairListField } from './PairListField';
import { btnPrimary } from './ui';

type State = { error?: string; ok?: boolean } | null;

type Props = {
  action: (s: State, fd: FormData) => Promise<State>;
  initial: {
    metrics: { value: string; label: string }[];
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
    <form action={formAction} className="space-y-6 rounded-lg border border-border bg-surface p-5">
      <div className="text-caption font-mono uppercase tracking-wider text-ink-muted">Profile stats</div>
      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>}
      <PairListField
        name="metrics"
        label="Metrics (stat strip)"
        fields={[
          { key: 'value', label: 'Value' },
          { key: 'label', label: 'Label' },
        ]}
        initial={initial.metrics}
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
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        Save profile stats
      </button>
    </form>
  );
}
