'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';
import { Container } from '@/components/ui/Container';
import { pill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

/**
 * Shared body for the error boundaries. `scope="page"` renders inside the site chrome and
 * retries by re-fetching the server render; `scope="site"` stands alone (the chrome itself
 * failed) and retries with a full reload, the only reset that re-runs a failed layout.
 */
export function ErrorState({
  error,
  reset,
  scope = 'page',
  contactEmail,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  scope?: 'page' | 'site';
  contactEmail?: string;
}) {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function retry() {
    if (scope === 'site') {
      window.location.reload();
      return;
    }
    // reset() alone re-renders the cached server output; refresh fetches it again.
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div
      className={cn(
        'flex min-h-[70svh] items-center',
        scope === 'page' && 'pt-[calc(var(--header-height)+var(--banner-height))]',
      )}
    >
      <Container className="py-24">
        <h1 className="max-w-[18ch] font-display text-h1 text-ink">
          {scope === 'page' ? 'This page didn\u2019t load.' : 'The site didn\u2019t load.'}
        </h1>
        <p className="mt-4 max-w-measure text-lead text-ink-secondary">
          Something failed on the server while putting it together; nothing you did caused it.
          Try again in a moment.
          {contactEmail ? (
            <>
              {' '}If it keeps happening, email{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="text-accent underline underline-offset-4 [overflow-wrap:anywhere]"
              >
                {contactEmail}
              </a>
              .
            </>
          ) : (
            ' If it keeps happening, the rest of the site may still work.'
          )}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={retry}
            aria-disabled={retrying || undefined}
            className={cn(pill.primary, 'aria-disabled:cursor-progress')}
          >
            {retrying ? 'Trying again…' : 'Try again'}
          </button>
          <Link
            href="/"
            className={pill.ghost}
          >
            Back home
          </Link>
        </div>
        {error.digest && (
          <p className="mt-10 font-mono text-eyebrow uppercase text-ink-muted">
            Reference {error.digest}
          </p>
        )}
      </Container>
    </div>
  );
}
