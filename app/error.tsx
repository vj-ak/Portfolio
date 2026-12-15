'use client';

import { site } from '@/lib/site';
import { ErrorState } from '@/components/site/ErrorState';

// The site chrome itself failed (for example, settings couldn't be read), so this stands alone.
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorState error={error} reset={reset} scope="site" contactEmail={site.email} />;
}
