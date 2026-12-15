import { FiPlus } from 'react-icons/fi';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';

type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  location: string;
  type: string;
  current: boolean;
  outcomes: string[];
};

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
          intro="Four years across product teams — from internships to enterprise platforms."
        />

        <div className="mt-16">
          {items.map((item, i) => (
            <details
              key={`${item.company}-${item.period}`}
              name="experience"
              open={i === 0}
              className="ledger-details group border-t border-border"
            >
              {/* Role first in reading order. Phones: content beside the icon, period below (one gap, so it
                  holds at 200% text). From sm the period takes the ledger's meta column. */}
              <summary className="group/summary grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-6 text-left sm:grid-cols-12 lg:gap-x-8">
                <div className="min-w-0 sm:col-span-8 sm:col-start-4 sm:row-start-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="min-w-0 font-display text-h3 text-ink transition-colors duration-200 [@media(hover:hover)]:group-hover/summary:text-accent">
                      {item.role}
                    </h3>
                    {item.type === 'Internship' && (
                      <span className="rounded-full border border-accent/40 px-2.5 py-0.5 font-mono text-eyebrow uppercase tracking-wider text-accent">
                        Internship
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-caption text-ink-secondary [overflow-wrap:anywhere]">
                    {item.company} · {item.location}
                  </p>
                </div>
                <span className="flex justify-end pt-1 sm:col-span-1 sm:col-start-12 sm:row-start-1">
                  <FiPlus
                    aria-hidden
                    className="h-5 w-5 text-ink-muted transition-transform duration-300 ease-out group-open:rotate-45 group-open:text-accent"
                  />
                </span>
                <div className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-caption text-ink-muted [overflow-wrap:anywhere] sm:col-span-3 sm:col-start-1 sm:row-start-1">
                  <span className="min-w-0">{item.period}</span>
                  {item.current && (
                    <span className="inline-flex items-center gap-1.5 text-accent">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      Now
                    </span>
                  )}
                </div>
              </summary>

              <div className="sm:grid sm:grid-cols-12 sm:gap-x-4 lg:gap-x-8">
                <ul className="space-y-1 pb-8 sm:col-span-8 sm:col-start-4">
                  {item.outcomes.map((o) => (
                    <li
                      key={o}
                      className="relative max-w-measure list-none py-1 pl-5 text-body text-ink-secondary"
                    >
                      <span className="absolute left-0 top-[0.85em] h-px w-2.5 bg-accent" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          ))}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Section>
  );
}