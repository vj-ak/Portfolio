import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { pill } from '@/components/ui/pill';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-24">
        <h1 className="max-w-[16ch] font-display text-heading text-ink">
          This page went off the grid.
        </h1>
        <p className="mt-4 max-w-measure text-body text-ink-secondary">
          Error 404. The link may be broken, or the page may have moved. Let&apos;s get you back.
        </p>
        <Link
          href="/"
          className={cn(pill.primary, 'mt-6')}
        >
          Back home
        </Link>
      </Container>
    </div>
  );
}
