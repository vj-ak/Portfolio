'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle, FiExternalLink } from 'react-icons/fi';
import { Notice, buttonClass, labelText } from '@/components/studio/ui';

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
    <form action={formAction}>
      <fieldset className="space-y-4">
        <legend className="w-full border-b border-border pb-2 text-sm font-semibold text-ink">Résumé</legend>
        <p className="text-sm text-ink-secondary">
          {currentUrl ? (
            <>
              The site’s résumé links open{' '}
              <a
                href={currentUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-ink underline underline-offset-4 transition-colors hover:text-accent"
              >
                the current PDF
                <FiExternalLink aria-hidden className="h-3.5 w-3.5" />
              </a>
              . Uploading a new one replaces it.
            </>
          ) : (
            'No résumé yet. Upload a PDF and the site’s résumé links will open it.'
          )}
        </p>

        {state?.error && <Notice tone="error">{state.error}</Notice>}

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <label htmlFor="resume-file" className={labelText}>
              PDF, up to 10 MB
            </label>
            <input
              id="resume-file"
              type="file"
              name="resume"
              accept="application/pdf"
              required
              className="block w-full text-sm text-ink-secondary file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-border file:bg-elevated file:px-3 file:font-mono file:text-caption file:uppercase file:tracking-wider file:text-ink file:transition-colors hover:file:border-ink-muted"
            />
          </div>
          <button
            type="submit"
            aria-disabled={pending || undefined}
            onClick={(event) => {
              if (pending) event.preventDefault();
            }}
            className={buttonClass('secondary')}
          >
            {pending ? 'Uploading…' : 'Upload'}
          </button>
        </div>

        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
          {state?.ok && !pending && (
            <>
              <FiCheckCircle aria-hidden className="h-4 w-4 shrink-0" />
              Résumé updated.
            </>
          )}
        </p>
      </fieldset>
    </form>
  );
}
