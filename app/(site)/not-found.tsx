import Link from 'next/link';
import { Container } from '@/components/ui/Container';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center pt-[calc(var(--header-height)+var(--banner-height))]">
      <Container className="py-24">
        <span className="font-mono text-eyebrow uppercase tracking-wider text-accent">404</span>
        <h1 className="mt-5 max-w-[16ch] font-display text-h1 text-ink">
          This page went off the grid.
        </h1>
        <p className="mt-5 max-w-measure text-lead text-ink-secondary">
          The link may be broken, or the page may have moved. Let&apos;s get you back.
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex rounded-full bg-accent px-7 py-3 font-mono text-caption uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          Back home
        </Link>
      </Container>
    </div>
  );
}
