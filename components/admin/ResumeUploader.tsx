'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiFileText, FiLoader } from 'react-icons/fi';

type ResumeActionState = { error?: string; ok?: boolean; url?: string } | null;

type Props = {
  action: (state: ResumeActionState, formData: FormData) => Promise<ResumeActionState>;
  currentUrl: string;
};

export function ResumeUploader({ action, currentUrl }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ResumeActionState, FormData>(action, null);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-caption font-mono uppercase tracking-wider text-ink-muted">
            Résumé (PDF)
          </div>
          {currentUrl && (
            <a
              href={currentUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-caption text-accent hover:underline"
            >
              <FiFileText className="h-3.5 w-3.5" />
              View current
            </a>
          )}
        </div>
      </div>

      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Résumé updated.</p>}

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          name="resume"
          accept="application/pdf"
          required
          className="block flex-1 text-caption text-ink file:mr-3 file:rounded-md file:border file:border-border file:bg-elevated file:px-3 file:py-2 file:text-caption file:text-ink"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {pending && <FiLoader className="h-4 w-4 animate-spin" />}
          Upload
        </button>
      </div>
    </form>
  );
}
