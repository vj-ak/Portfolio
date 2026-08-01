import Link from 'next/link';
import { chapters } from '@/lib/site';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';

export async function Colophon() {
  const settings = await getSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-30 border-t border-border">
      <Container className="py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="max-w-[16ch] font-display text-h3 text-ink">
              {settings.footer.tagline}
            </p>
            <a
              href={`mailto:${settings.email}`}
              className="mt-6 inline-block font-mono text-caption uppercase tracking-wider text-accent"
            >
              {settings.email}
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
                  href={settings.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-caption text-ink-secondary transition-colors hover:text-ink"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={settings.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-caption text-ink-secondary transition-colors hover:text-ink"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href={settings.socials.x}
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
              Set in Fraunces &amp; Geist. Built with Next.js. Based in{' '}
              {settings.location}.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-6 font-mono text-eyebrow uppercase tracking-wider text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {settings.name}
          </span>
          <a href="#top" className="transition-colors hover:text-ink">
            Back to top ↑
          </a>
        </div>
      </Container>
    </footer>
  );
}
