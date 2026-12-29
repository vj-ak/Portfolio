import Link from 'next/link';
import { FiArrowUp, FiDownload } from 'react-icons/fi';
import { chapters } from '@/lib/site';
import { getSettings } from '@/lib/settings';
import { Container } from '@/components/ui/Container';

export async function Colophon() {
  const settings = await getSettings();
  const year = new Date().getFullYear();
  // Touch widths get 44px rows; from lg the lists tighten back to a reading list.
  const linkClass =
    'flex min-h-11 items-center text-label text-ink-secondary transition-colors pointer:text-ink lg:min-h-0 lg:py-1';
  const socials = [
    { href: settings.socials.github, label: 'GitHub' },
    { href: settings.socials.linkedin, label: 'LinkedIn' },
    { href: settings.socials.x, label: 'X / Twitter' },
  ].filter((s) => s.href);

  return (
    <footer className="mt-24 border-t border-border">
      <Container className="py-12">
        {/* Phones: Index and Elsewhere side by side. md: tagline row over 1/1/2 columns. lg: 5/3/2/2. */}
        <div className="site-grid gap-y-12">
          <div className="lg:col-span-5">
            <p className="max-w-[16ch] font-display text-subheading text-ink">
              {settings.footer.tagline}
            </p>
            {settings.email && (
              <a
                href={`mailto:${settings.email}`}
                className="tap-target relative mt-6 inline-block max-w-full text-label text-accent underline-offset-4 [overflow-wrap:anywhere] pointer:text-accent-hover pointer:underline"
              >
                {settings.email}
              </a>
            )}
            {settings.resume && (
              <div className="mt-2">
                <a
                  href={settings.resume}
                  download
                  className="tap-target relative inline-flex items-center gap-2 text-label text-ink-secondary underline-offset-4 transition-colors pointer:text-ink pointer:underline"
                >
                  Résumé (PDF)
                  <FiDownload aria-hidden className="arrow arrow--down h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* Also the menu's no-script fallback target (#site-index). */}
          <nav id="site-index" aria-label="Footer" className="col-span-2 md:col-span-1 lg:col-span-3">
            <h2 className="font-mono text-label uppercase tracking-wider text-ink-muted">Index</h2>
            <ul className="mt-1 lg:mt-2">
              {chapters
                .filter((c) => c.id !== 'top')
                .map((c) => (
                  <li key={c.id}>
                    <Link href={c.id === 'writing' ? '/writing' : `/#${c.id}`} className={linkClass}>
                      {c.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          {socials.length > 0 && (
            <div className="col-span-2 md:col-span-1 lg:col-span-2">
              <h2 className="font-mono text-label uppercase tracking-wider text-ink-muted">
                Elsewhere
              </h2>
              <ul className="mt-1 lg:mt-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="md:col-span-2">
            <h2 className="font-mono text-label uppercase tracking-wider text-ink-muted">
              Colophon
            </h2>
            <p className="mt-4 max-w-measure text-label text-ink-secondary">
              Set in Fraunces &amp; Geist. Built with Next.js. Based in{' '}
              {settings.location}.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 font-mono text-label uppercase tracking-wider text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {settings.name}
          </span>
          <a
            href="#top"
            className="tap-target relative inline-flex items-center gap-2 self-start transition-colors pointer:text-ink sm:self-auto"
          >
            Back to top
            <FiArrowUp aria-hidden className="arrow arrow--up h-3 w-3" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
