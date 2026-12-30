import { listSkills } from '@/lib/repositories/skills';
import { technologyLabel } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { MarqueeToggle } from '@/components/ui/MarqueeToggle';
import { TechnologyIcon } from '@/components/ui/TechnologyIcon';

/** Tools by category. Sets come in the order their first tool does; tools without a category close the list. */
function toolSets<T extends { category: string }>(skills: T[]) {
  const sets = new Map<string, { name: string; tools: T[] }>();
  for (const skill of skills) {
    const name = skill.category.trim();
    const key = name.toLowerCase();
    const set = sets.get(key) ?? { name: name || 'More', tools: [] };
    set.tools.push(skill);
    sets.set(key, set);
  }
  const loose = sets.get('');
  sets.delete('');
  return loose ? [...sets.values(), loose] : [...sets.values()];
}

/** Moving, the sets run in one line with a rule between them; standing still, each is a ledger row. */
export async function SkillsMarquee() {
  const sets = toolSets(await listSkills());
  if (sets.length === 0) return null;

  return (
    <section
      aria-labelledby="tools-heading"
      className="skills-marquee mt-24 border-y border-border bg-surface py-12"
      data-marquee=""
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
              className={`skills-marquee-list${list === 'copy' ? ' skills-marquee-copy' : ''}`}
            >
              {sets.map(({ name, tools }) => (
                <li key={name} className="skills-marquee-set site-grid gap-y-2 border-t border-border py-4">
                  <h3 className="font-mono text-label uppercase tracking-wider text-ink-muted lg:col-span-3">{name}</h3>
                  <ul role="list" className="skills-marquee-tools flex min-w-0 flex-wrap gap-x-6 gap-y-2 lg:col-span-9">
                    {tools.map((skill) => (
                      <li key={skill.id} className="flex min-w-0 items-center gap-2 text-label text-ink-secondary">
                        <TechnologyIcon name={skill.name} />
                        <span className="[overflow-wrap:anywhere]">{technologyLabel(skill.name)}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ))}
        </Container>
      </div>
    </section>
  );
}
