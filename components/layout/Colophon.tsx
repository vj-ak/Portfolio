import Link from 'next/link';
import { chapters, site } from '@/lib/site';
import { Container } from '@/components/ui/Container';

export function Colophon() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-30 border-t border-border">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="max-w-[16ch] font-display text-h3 text-ink">
              Building software that earns trust.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="mt-6 inline-block font-mono text-caption uppercase tracking-wider text-accent"
            >
              {site.email}
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <h2 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">Index</h2>
            <ul className="mt-4 flex flex-col gap-2">
              {chapters
                .filter((c) => c.id !== 'top')
                .map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/#${c.id}`}
                      className="text-caption text-ink-secondary transition-colors hover:text-ink"
                    >
                      {c.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h2 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              Elsewhere
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              <li>
                <a
                  href={site.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-caption text-ink-secondary transition-colors hover:text-ink"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={site.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-caption text-ink-secondary transition-colors hover:text-ink"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={site.socials.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-caption text-ink-secondary transition-colors hover:text-ink"
                >
                  X / Twitter
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              Colophon
            </h2>
            <p className="mt-4 text-caption leading-relaxed text-ink-secondary">
              Set in Fraunces &amp; Geist. Built with Next.js, statically exported. Based in{' '}
              {site.location}.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-6 font-mono text-eyebrow uppercase tracking-wider text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {site.name}
          </span>
          <a href="#top" className="transition-colors hover:text-ink">
            Back to top ↑
          </a>
        </div>
      </Container>
    </footer>
  );
}
