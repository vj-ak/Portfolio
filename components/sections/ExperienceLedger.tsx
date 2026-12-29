import { FiPlus } from 'react-icons/fi';
import { Container } from '@/components/ui/Container';
import { MetaList } from '@/components/ui/MetaList';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { CompanyLogo } from '@/components/ui/CompanyLogo';

type ExperienceItem = {
  company: string;
  client: string;
  clientPeriod: string;
  clientOutcomes: string[];
  role: string;
  period: string;
  location: string;
  type: string;
  current: boolean;
  outcomes: string[];
};

function Outcomes({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1">
      {items.map((o) => (
        <li key={o} className="relative max-w-measure list-none py-1 pl-6 text-body text-ink-secondary">
          <span className="absolute left-0 top-[0.85em] h-px w-2.5 bg-accent" />
          {o}
        </li>
      ))}
    </ul>
  );
}

/** A role's outcomes; with a client's of their own, the two stand apart under their names. */
function RoleOutcomes({ item }: { item: ExperienceItem }) {
  if (!item.client || item.clientOutcomes.length === 0) return <Outcomes items={item.outcomes} />;
  const heading = 'mb-1 text-body font-medium text-ink [overflow-wrap:anywhere]';
  return (
    <div className="space-y-6">
      {item.outcomes.length > 0 && (
        <div>
          <h4 className={heading}>At {item.company}</h4>
          <Outcomes items={item.outcomes} />
        </div>
      )}
      <div>
        <h4 className={heading}>
          For {item.client}
          {item.clientPeriod && <span className="font-normal text-ink-muted"> · {item.clientPeriod}</span>}
        </h4>
        <Outcomes items={item.clientOutcomes} />
      </div>
    </div>
  );
}

/**
 * Experience as a native <details> ledger: every role's outcomes ship in the HTML and open
 * without scripts. `name` makes it an exclusive accordion where the browser supports it (one
 * role open at a time); the open/close easing lives in globals.css (`.ledger-details`).
 */
export function ExperienceLedger({ items }: { items: ExperienceItem[] }) {
  if (items.length === 0) return null;

  return (
    <Section id="experience">
      <Container>
        <SectionHeader
          title="Experience"
          intro="From event-driven commerce integrations to internal AI and developer tools, here is what I built in each role."
        />

        <div className="mt-12">
          {items.map((item, i) => (
            <details
              key={`${item.company}-${item.period}`}
              name="experience"
              open={i === 0}
              className="ledger-details group border-t border-border"
            >
              {/* Role first in reading order. Phones: content beside the icon, logo and period below. From sm
                  they take the ledger's meta column, the period level with the role. */}
              <summary className="group/summary site-grid w-full items-start gap-y-2 py-6 text-left">
                <div className="col-span-3 min-w-0 sm:col-span-2 sm:col-start-2 sm:row-start-1 lg:col-span-8 lg:col-start-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 font-display text-subheading text-ink transition-colors [@media(hover:hover)]:group-hover/summary:text-accent">
                      {item.role}
                    </h3>
                    {item.type === 'Internship' && (
                      <span className="rounded-full border border-accent/40 px-2 py-1 font-mono text-label uppercase tracking-wider text-accent">
                        Internship
                      </span>
                    )}
                  </div>
                  <MetaList className="mt-1 text-body text-ink-secondary">
                    <span>{item.company}</span>
                    {item.location && <span>{item.location}</span>}
                  </MetaList>
                  {item.client && (
                    <p className="mt-1 flex min-w-0 items-center gap-2 text-body text-ink-secondary">
                      Client:
                      <CompanyLogo company={item.client} />
                      <span className="min-w-0 text-ink [overflow-wrap:anywhere]">{item.client}</span>
                    </p>
                  )}
                </div>
                <span className="col-span-1 flex justify-end pt-1 sm:col-start-4 sm:row-start-1 lg:col-start-12">
                  <FiPlus
                    aria-hidden
                    className="h-5 w-5 text-ink-muted transition-transform group-open:rotate-45 group-open:text-accent"
                  />
                </span>
                <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-label text-ink-muted [overflow-wrap:anywhere] sm:pt-1 sm:col-span-1 sm:col-start-1 sm:row-start-1 lg:col-span-3">
                  <CompanyLogo company={item.company} className="mr-2 mt-1 sm:order-last sm:mr-0 sm:mt-2" />
                  <span aria-hidden="true" className="hidden basis-full sm:order-2 sm:block" />
                  <span className="min-w-0">{item.period}</span>
                  {item.current && (
                    <span className="inline-flex items-center gap-2 text-accent">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      Now
                    </span>
                  )}
                </div>
              </summary>

              <div className="site-grid">
                <div className="pb-6 sm:col-span-3 sm:col-start-2 lg:col-span-8 lg:col-start-4">
                  <RoleOutcomes item={item} />
                </div>
              </div>
            </details>
          ))}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Section>
  );
}