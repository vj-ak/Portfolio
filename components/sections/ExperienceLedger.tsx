'use client';

import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { Container } from '@/components/ui/Container';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  location: string;
  type: string;
  current: boolean;
  outcomes: string[];
};

export function ExperienceLedger({ items }: { items: ExperienceItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="experience" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <SectionHeader
          num="03"
          title="Experience"
          intro="Four years across product teams — from internships to enterprise platforms."
        />

        <div className="mt-16">
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={`${item.company}-${item.period}`} className="border-t border-border">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="grid w-full grid-cols-12 items-start gap-4 py-6 text-left"
                >
                  <div className="col-span-12 flex items-center gap-3 font-mono text-caption text-ink-muted sm:col-span-3">
                    <span>{item.period}</span>
                    {item.current && (
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
                        Now
                      </span>
                    )}
                  </div>
                  <div className="col-span-11 sm:col-span-8">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-h3 text-ink">{item.role}</h3>
                      {item.type === 'Internship' && (
                        <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-mono text-eyebrow uppercase tracking-wider text-accent">
                          Internship
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-caption uppercase tracking-wider text-ink-secondary">
                      {item.company} · {item.location}
                    </p>
                  </div>
                  <span className="col-span-1 flex justify-end pt-1">
                    <FiPlus
                      className={cn(
                        'h-5 w-5 text-ink-muted transition-transform duration-300 ease-out',
                        isOpen && 'rotate-45 text-accent',
                      )}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <m.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <ul className="grid gap-3 pb-8 sm:grid-cols-8 sm:pl-[25%]">
                        <div className="sm:col-span-8">
                          {item.outcomes.map((o) => (
                            <li
                              key={o}
                              className="relative max-w-measure list-none py-1 pl-5 text-body text-ink-secondary"
                            >
                              <span className="absolute left-0 top-[0.85em] h-px w-2.5 bg-accent" />
                              {o}
                            </li>
                          ))}
                        </div>
                      </ul>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <div className="border-t border-border" />
        </div>
      </Container>
    </section>
  );
}
