import type { IconType } from 'react-icons';
import { FiAward } from 'react-icons/fi';
import { SiFreecodecamp, SiGithub, SiUdemy } from 'react-icons/si';
import type { CredentialRow } from '@/lib/db/schema';
import { getCredentialsGrouped } from '@/lib/repositories/credentials';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Tag } from '@/components/ui/Tag';
import { Reveal } from '@/components/motion/Reveal';

const monochrome = 'light-dark(#000, #FFF)';

const issuerIcons = new Map<string, { Icon: IconType; color: string }>([
  ['github', { Icon: SiGithub, color: monochrome }],
  ['freecodecamp', { Icon: SiFreecodecamp, color: monochrome }],
  ['udemy', { Icon: SiUdemy, color: 'light-dark(#8710D8, #C27BF5)' }],
]);

function MicrosoftLogo() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 21 21" className="size-4 shrink-0">
      <path fill="#F25022" d="M0 0h10v10H0z" />
      <path fill="#7FBA00" d="M11 0h10v10H11z" />
      <path fill="#00A4EF" d="M0 11h10v10H0z" />
      <path fill="#FFB900" d="M11 11h10v10H11z" />
    </svg>
  );
}

/** A joint issuer such as "freeCodeCamp · Microsoft" takes the first name's logo. */
function IssuerIcon({ issuer }: { issuer: string }) {
  const name = issuer.split('·')[0].trim().toLowerCase();
  if (name === 'microsoft') return <MicrosoftLogo />;
  const { Icon, color } = issuerIcons.get(name) ?? { Icon: FiAward, color: 'var(--color-text-muted)' };
  return <Icon aria-hidden="true" focusable="false" className="size-4 shrink-0" color={color} />;
}

function Certification({ item }: { item: CredentialRow }) {
  const exam = Boolean(item.badge);
  return (
    <li className={cn('site-subgrid gap-y-2 border-t border-border first:border-t-0 lg:items-center', exam ? 'py-6' : 'py-4')}>
      <p
        className={cn(
          'min-w-0 text-ink [overflow-wrap:anywhere] lg:col-span-6',
          exam ? 'font-display text-subheading' : 'text-body',
        )}
      >
        {item.title}
      </p>
      {(item.issuer || item.badge) && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 lg:col-span-3 lg:justify-between">
          {item.issuer && (
            <span className="inline-flex min-w-0 items-center gap-2 text-label text-ink-secondary">
              <IssuerIcon issuer={item.issuer} />
              <span className="min-w-0 [overflow-wrap:anywhere]">{item.issuer}</span>
            </span>
          )}
          {item.badge && <Tag className="border-transparent bg-foil text-foil-contrast">{item.badge}</Tag>}
        </div>
      )}
    </li>
  );
}

export async function Credentials() {
  const { certifications, awards } = await getCredentialsGrouped();
  if (certifications.length === 0 && awards.length === 0) return null;

  // Exam-coded credentials lead; each group keeps the order set in the Studio.
  const ordered = [...certifications.filter((c) => c.badge), ...certifications.filter((c) => !c.badge)];

  return (
    <Section id="credentials">
      <Container>
        <SectionHeader title="Credentials & awards" />

        {/* One ledger: group label in columns 1-3, titles from column 4, who gave it from column 10. */}
        <div className="mt-12">
          {ordered.length > 0 && (
            <Reveal>
              <div className="site-grid border-t border-border">
                <h3 className="pb-4 pt-6 font-display text-subheading text-ink md:col-span-1 lg:col-span-3">
                  Certifications
                </h3>
                <ul role="list" className="site-subgrid min-w-0 border-t border-border md:col-span-3 md:border-t-0 lg:col-span-9">
                  {ordered.map((c) => (
                    <Certification key={c.id} item={c} />
                  ))}
                </ul>
              </div>
            </Reveal>
          )}

          {awards.length > 0 && (
            <Reveal delay={0.05}>
              <div className="site-grid border-t border-border">
                <h3 className="pb-4 pt-6 font-display text-subheading text-ink md:col-span-1 lg:col-span-3">Awards</h3>
                <ul role="list" className="site-subgrid min-w-0 border-t border-border md:col-span-3 md:border-t-0 lg:col-span-9">
                  {awards.map((a) => (
                    <li
                      key={a.id}
                      className="site-subgrid gap-y-2 border-t border-border py-6 first:border-t-0 lg:items-baseline"
                    >
                      <div className="min-w-0 lg:col-span-6">
                        <p className="font-display text-subheading text-ink [overflow-wrap:anywhere]">{a.title}</p>
                        {a.detail && <p className="mt-2 max-w-measure text-body text-ink-secondary">{a.detail}</p>}
                      </div>
                      {(a.org || a.year) && (
                        <p className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1 text-label text-ink-secondary lg:col-span-3 lg:justify-between">
                          {a.org && <span className="min-w-0 [overflow-wrap:anywhere]">{a.org}</span>}
                          {a.year && <span className="font-mono text-ink-muted">{a.year}</span>}
                        </p>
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
