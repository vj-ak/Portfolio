import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import type { IconType } from 'react-icons';
import { FiArrowUpRight, FiAward } from 'react-icons/fi';
import { SiFreecodecamp, SiGithub, SiUdemy } from 'react-icons/si';
import type { CredentialRow } from '@/lib/db/schema';
import { getCredentialsGrouped } from '@/lib/repositories/credentials';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { MarqueeToggle } from '@/components/ui/MarqueeToggle';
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
  if (name === 'internshala') {
    return (
      <Image src="/images/companies/internshala.png" alt="" width={16} height={16} unoptimized className="size-4 shrink-0" />
    );
  }
  const { Icon, color } = issuerIcons.get(name) ?? { Icon: FiAward, color: 'var(--color-text-muted)' };
  return <Icon aria-hidden="true" focusable="false" className="size-4 shrink-0" color={color} />;
}

function IssuerLabel({ issuer }: { issuer: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-label text-ink-secondary">
      <IssuerIcon issuer={issuer} />
      <span className="min-w-0 [overflow-wrap:anywhere]">{issuer}</span>
    </span>
  );
}

function CredentialTitle({ item, copy }: { item: CredentialRow; copy?: boolean }) {
  if (!item.credentialUrl) return item.title;
  if (copy) return <span className="inline-block max-w-full pr-6">{item.title}</span>;

  return (
    <a
      href={item.credentialUrl}
      target="_blank"
      rel="noopener noreferrer"
      title="View certificate"
      className="tap-target group relative inline-block max-w-full pr-6 focus-visible:text-accent pointer:text-accent"
    >
      {item.title}
      {/* Reserve the arrow's width on the link so it can't wrap onto a line of its own. */}
      <FiArrowUpRight
        aria-hidden
        className="arrow arrow--out -mr-6 ml-1 inline-block size-5 align-[-0.125em] text-ink-muted group-focus-visible:text-accent group-pointer:text-accent"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function Certification({ item }: { item: CredentialRow }) {
  const examCode = item.badge;
  return (
    <li className={cn('site-subgrid min-w-0 items-center gap-y-2 border-t border-border first:border-t-0', examCode ? 'py-6' : 'py-4 md:first:pt-6')}>
      <p
        className={cn(
          'min-w-0 text-ink [overflow-wrap:anywhere] lg:col-span-6',
          examCode ? 'font-display text-subheading' : 'text-body',
        )}
      >
        <CredentialTitle item={item} />
      </p>
      {(item.issuer || examCode) && (
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 lg:col-span-3 lg:justify-between">
          {item.issuer && <IssuerLabel issuer={item.issuer} />}
          {examCode && <Tag className="border-transparent bg-foil text-foil-contrast">{examCode}</Tag>}
        </div>
      )}
    </li>
  );
}

function CourseMarquee({ courses }: { courses: CredentialRow[] }) {
  const canLoop = courses.length > 1;
  return (
    <Reveal delay={0.05}>
      <div className="course-marquee site-grid border-t border-border" data-marquee="">
        <div className="flex items-center justify-between gap-2 pb-4 pt-6 md:col-span-1 md:flex-col md:items-start md:justify-start lg:col-span-3">
          <h3 id="credential-courses" className="font-display text-subheading text-ink">Courses</h3>
          {canLoop && <MarqueeToggle viewportId="courses-marquee" label="courses marquee" focusableViewport />}
        </div>
        <div
          id="courses-marquee"
          role="region"
          aria-labelledby="credential-courses"
          className="course-marquee-viewport min-w-0 border-t border-border md:col-span-3 md:border-t-0 lg:col-span-9"
        >
          <div className="course-marquee-track" style={{ '--course-count': courses.length } as CSSProperties}>
            {(canLoop ? ['original', 'copy'] : ['original']).map((list) => (
              <ul
                key={list}
                role="list"
                aria-labelledby={list === 'original' ? 'credential-courses' : undefined}
                aria-hidden={list === 'copy' || undefined}
                className={cn('course-marquee-list', list === 'copy' && 'course-marquee-copy')}
              >
                {courses.map((course) => (
                  <li key={course.id} className="course-marquee-item min-w-0 space-y-2 py-5 pr-5 md:py-6">
                    <p className="text-body text-ink [overflow-wrap:anywhere]">
                      <CredentialTitle item={course} copy={list === 'copy'} />
                    </p>
                    {course.issuer && <IssuerLabel issuer={course.issuer} />}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function CredentialGroup({
  id,
  title,
  delay,
  children,
}: {
  id: string;
  title: string;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <Reveal delay={delay}>
      <div className="site-grid border-t border-border">
        <h3 id={id} className="pb-4 pt-6 font-display text-subheading text-ink md:col-span-1 lg:col-span-3">
          {title}
        </h3>
        <ul role="list" aria-labelledby={id} className="site-subgrid min-w-0 border-t border-border md:col-span-3 md:border-t-0 lg:col-span-9">
          {children}
        </ul>
      </div>
    </Reveal>
  );
}

export async function Credentials() {
  const { certifications, courses, awards } = await getCredentialsGrouped();
  if (certifications.length === 0 && courses.length === 0 && awards.length === 0) return null;

  // Exam-coded credentials lead; each group keeps the order set in the Studio.
  const ordered = [...certifications.filter((c) => c.badge), ...certifications.filter((c) => !c.badge)];

  return (
    <Section id="credentials">
      <Container>
        <SectionHeader title="Credentials" />

        {/* Group labels occupy columns 1-3, with rows or the course strip beside them. */}
        <div className="mt-12">
          {ordered.length > 0 && (
            <CredentialGroup id="credential-certifications" title="Certifications">
              {ordered.map((c) => (
                <Certification key={c.id} item={c} />
              ))}
            </CredentialGroup>
          )}

          {courses.length > 0 && <CourseMarquee courses={courses} />}

          {awards.length > 0 && (
            <CredentialGroup id="credential-awards" title="Awards" delay={0.1}>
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
            </CredentialGroup>
          )}
          <div className="border-t border-border" />
        </div>
      </Container>
    </Section>
  );
}
