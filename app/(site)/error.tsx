'use client';

import { ErrorState } from '@/components/site/ErrorState';

// A page inside the site failed to render; the header and footer around it still work.
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorState error={error} reset={reset} />;
}
