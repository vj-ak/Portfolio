'use client';

import { site } from '@/lib/site';
import { ErrorState } from '@/components/site/ErrorState';
import './globals.css';

// The root layout failed, so this replaces it and must render its own document.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-bg font-sans text-body text-ink antialiased">
        <ErrorState error={error} reset={reset} scope="site" contactEmail={site.email} />
      </body>
    </html>
  );
}
