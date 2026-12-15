import type { Metadata } from 'next';
import { connection } from 'next/server';
import SiteLayout from './(site)/layout';
import SiteNotFound from './(site)/not-found';

export const metadata: Metadata = { title: 'Page not found' };

// Unmatched URLs land here, outside the (site) group; reuse its chrome so a broken link still
// offers the header, the footer index and a way home.
export default async function NotFound() {
  // The chrome reads site settings from the CMS database, so render per request, not at build.
  await connection();
  return (
    <SiteLayout>
      <SiteNotFound />
    </SiteLayout>
  );
}
