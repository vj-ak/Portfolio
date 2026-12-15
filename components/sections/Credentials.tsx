import { FiAward } from 'react-icons/fi';
import { getCredentialsGrouped } from '@/lib/repositories/credentials';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Reveal } from '@/components/motion/Reveal';

export async function Credentials() {
  const { certifications, awards } = await getCredentialsGrouped();
  if (certifications.length === 0 && awards.length === 0) return null;

  return (
    <Section id="credentials" rhythm="continue">
      <Container>
        <SectionHeader title="Credentials & awards" />

        {/* One ledger: each group's label takes the meta column and its entries the content column. */}
        <div className="mt-16">
          {certifications.length > 0 && (
            <Reveal>
              <div className="grid gap-x-4 gap-y-4 border-t border-border py-6 md:grid-cols-12 lg:gap-x-8">
                <h3 className="font-display text-h3 text-ink md:col-span-3">Certifications</h3>
                <ul className="min-w-0 divide-y divide-border md:col-span-9">
                  {certifications.map((c) => (
                    <li key={c.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="text-body text-ink [overflow-wrap:anywhere]">{c.title}</div>
                      {(c.issuer || c.badge) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {c.issuer && (
                            <span className="inline-flex min-w-0 max-w-full items-start gap-1.5 rounded-sm border border-border bg-surface px-2.5 py-1 font-mono text-eyebrow text-ink-secondary">
                              <FiAward aria-hidden="true" className="size-[1.4em] shrink-0 text-accent" />
                              <span className="[overflow-wrap:anywhere]">{c.issuer}</span>
                            </span>
                          )}
                          {c.badge && (
                            <Tag className="border-transparent bg-foil text-foil-contrast">{c.badge}</Tag>
                          )}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}

          {awards.length > 0 && (
            <Reveal delay={0.05}>
              <div className="grid gap-x-4 gap-y-4 border-t border-border py-6 md:grid-cols-12 lg:gap-x-8">
                <h3 className="font-display text-h3 text-ink md:col-span-3">Awards</h3>
                <ul className="min-w-0 divide-y divide-border md:col-span-9">
                  {awards.map((a) => (
                    <li key={a.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="text-body text-ink">
                        {a.title}
                        {a.year && <span className="text-ink-muted"> · {a.year}</span>}
                      </div>
                      <div className="text-caption text-ink-muted">{a.org}</div>
                      {a.detail && (
                        <p className="mt-1 max-w-measure text-caption text-ink-secondary">{a.detail}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Section>
  );
}
