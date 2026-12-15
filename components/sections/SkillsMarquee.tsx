import { listSkills } from '@/lib/repositories/skills';
import { Container } from '@/components/ui/Container';
import { MarqueeToggle } from '@/components/ui/MarqueeToggle';

export async function SkillsMarquee() {
  const skills = await listSkills();
  if (skills.length === 0) return null;

  // Duplicate the list so the -50% loop is seamless; the copy is decorative.
  const loop = [...skills, ...skills];

  return (
    <section
      aria-label="Skills and technologies"
      className="skills-marquee mt-16 border-y border-border bg-surface py-12 lg:mt-20"
    >
      <Container className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <span className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
          Tools &amp; technologies
        </span>
        <MarqueeToggle />
      </Container>
      <div className="skills-marquee-viewport relative overflow-hidden">
        <ul className="skills-marquee-track flex w-max items-center">
          {loop.map((s, i) => (
            <li
              key={`${s.id}-${i}`}
              aria-hidden={i >= skills.length ? true : undefined}
              className="mr-12 flex shrink-0 items-center gap-3"
            >
              <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-accent" />
              <span className="whitespace-nowrap font-mono text-caption uppercase tracking-wider text-ink-secondary">
                {s.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
