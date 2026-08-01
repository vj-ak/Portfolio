import { getCredentialsGrouped } from '@/lib/repositories/credentials';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/motion/Reveal';

export async function Credentials() {
  const { certifications, awards } = await getCredentialsGrouped();
  if (certifications.length === 0 && awards.length === 0) return null;

  return (
    <section id="credentials" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <Reveal>
          <span className="flex items-center gap-3 font-mono text-eyebrow uppercase text-ink-muted">
            <span aria-hidden className="h-px w-8 bg-border" />
            Credentials &amp; awards
          </span>
        </Reveal>

        <div className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2">
          {certifications.length > 0 && (
            <Reveal>
              <h3 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                Certifications
              </h3>
              <ul className="mt-5">
                {certifications.map((c) => (
                  <li key={c.id} className="border-t border-border py-3">
                    <div className="text-body text-ink">{c.title}</div>
                    <div className="text-caption text-ink-muted">
                      {[c.issuer, c.badge].filter(Boolean).join(' · ')}
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {awards.length > 0 && (
            <Reveal delay={0.05}>
              <h3 className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">Awards</h3>
              <ul className="mt-5">
                {awards.map((a) => (
                  <li key={a.id} className="border-t border-border py-3">
                    <div className="text-body text-ink">
                      {a.title}
                      {a.year && <span className="text-ink-muted"> · {a.year}</span>}
                    </div>
                    <div className="text-caption text-ink-muted">{a.org}</div>
                    {a.detail && <p className="mt-1 max-w-measure text-caption text-ink-secondary">{a.detail}</p>}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}
