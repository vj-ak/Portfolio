import { listSkills } from '@/lib/repositories/skills';
import { technologyLabel } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { MarqueeToggle } from '@/components/ui/MarqueeToggle';
import { TechnologyIcon } from '@/components/ui/TechnologyIcon';

export async function SkillsMarquee() {
  const skills = await listSkills();
  if (skills.length === 0) return null;

  return (
    <section
      aria-labelledby="tools-heading"
      className="skills-marquee mt-24 border-y border-border bg-surface py-12"
    >
      <Container className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id="tools-heading" className="font-display text-heading text-ink">
          Tools &amp; technologies
        </h2>
        <MarqueeToggle viewportId="tools-marquee" />
      </Container>
      <div id="tools-marquee" className="skills-marquee-viewport">
        <Container className="skills-marquee-track">
          {['tools', 'copy'].map((list) => (
            <ul
              key={list}
              role="list"
              aria-hidden={list === 'copy' || undefined}
              className={`skills-marquee-list flex flex-wrap gap-x-6 gap-y-2${list === 'copy' ? ' skills-marquee-copy' : ''}`}
            >
              {skills.map((skill) => (
                <li key={skill.id} className="flex min-w-0 items-center gap-2 text-label text-ink-secondary">
                  <TechnologyIcon name={skill.name} />
                  <span className="[overflow-wrap:anywhere]">{technologyLabel(skill.name)}</span>
                </li>
              ))}
            </ul>
          ))}
        </Container>
      </div>
    </section>
  );
}
