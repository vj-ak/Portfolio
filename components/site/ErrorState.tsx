'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Container } from '@/components/ui/Container';
import { pill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

const RETRY_KEY = 'portfolio:retried-at';

function lastRetry(): number {
  try {
    return Number(sessionStorage.getItem(RETRY_KEY)) || 0;
  } catch {
    return 0;
  }
}

function rememberRetry(at: number) {
  try {
    if (at) sessionStorage.setItem(RETRY_KEY, String(at));
    else sessionStorage.removeItem(RETRY_KEY);
  } catch {
    // Without storage the button simply goes back to its first state.
  }
}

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
  const [reloading, setReloading] = useState(false);
  // The page appearing is the success; still being here after a retry is the failure.
  const [failed, setFailed] = useState(false);
  const tried = useRef(false);
  const busy = retrying || reloading;

  useEffect(() => {
    if (retrying || !tried.current) return;
    tried.current = false;
    setFailed(true);
  }, [retrying]);

  // A retry that fails can bring a fresh copy of this screen, so it looks for one just before it.
  useEffect(() => {
    if (Date.now() - lastRetry() < 30_000) setFailed(true);
    rememberRetry(0);
  }, []);

  useEffect(() => {
    console.error(error);
  }, [error]);

  function retry() {
    if (busy) return;
    rememberRetry(Date.now());
    if (scope === 'site') {
      setReloading(true);
      window.location.reload();
      return;
    }
    // reset() alone re-renders the cached server output; refresh fetches it again.
    tried.current = true;
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  const title = scope === 'page' ? 'This page didn\u2019t load.' : 'The site didn\u2019t load.';
  return (
    <div
      className={cn(
        'site flex min-h-[70svh] items-center',
        scope === 'page' && 'pt-[calc(var(--header-height)+var(--banner-height))]',
      )}
    >
      <Container className="py-24">
        <h1 className="max-w-[18ch] font-display text-heading text-ink">
          {title}
        </h1>
        <p className="mt-4 max-w-measure text-body text-ink-secondary">
          Something failed on the server while putting it together; nothing you did caused it.
          Try again in a moment.
          {contactEmail ? (
            <>
              {' '}If it keeps happening, email{' '}
              <a
                href={`mailto:${contactEmail}`}
                className="text-accent underline underline-offset-4 [overflow-wrap:anywhere] pointer:text-accent-hover"
              >
                {contactEmail}
              </a>
              .
            </>
          ) : (
            ' If it keeps happening, the rest of the site may still work.'
          )}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <ActionButton
            type="button"
            onClick={retry}
            state={busy ? 'loading' : failed ? 'error' : 'idle'}
            labels={{ idle: 'Try again', loading: 'Trying again…', error: 'Try again' }}
          />
          <p role="status" className="sr-only">
            {busy ? 'Trying again…' : failed ? title : ''}
          </p>
          <Link
            href="/"
            className={pill.ghost}
          >
            Back home
          </Link>
        </div>
        {error.digest && (
          <p className="mt-6 font-mono text-label uppercase tracking-wider text-ink-muted">
            Reference {error.digest}
          </p>
        )}
      </Container>
    </div>
  );
}
