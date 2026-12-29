import 'server-only';
import { fillExperience, LIVE_EXPERIENCE } from '@/lib/career';
import { getCredentialsGrouped } from '@/lib/repositories/credentials';
import { listExperience } from '@/lib/repositories/experience';
import { getProjects } from '@/lib/repositories/projects';
import { listSkills } from '@/lib/repositories/skills';
import { getSettings } from '@/lib/settings';

export type GlanceFigure = {
  label: string;
  /** The figure to show, or null for the running experience counter. */
  value: string | null;
  /** What stands beside the figure while it has the stage. */
  note: { caption: string; text: string } | null;
};

/**
 * The "At a glance" figures with what stands beside each. `{live}`, `{ai}`, `{projects}` and
 * `{certifications}` are read from the site's own content on every request, so they follow what the Studio publishes; a
 * count with nothing behind it is left out.
 */
export async function getGlanceFigures(): Promise<GlanceFigure[]> {
  const [settings, projects, { certifications }, roles, skills] = await Promise.all([
    getSettings(),
    getProjects(),
    getCredentialsGrouped(),
    listExperience(),
    listSkills(),
  ]);
  const role = roles.find((r) => r.current);

  return settings.metrics.flatMap(({ value, label, note }): GlanceFigure[] => {
    switch (value.trim()) {
      case LIVE_EXPERIENCE:
        return [
          {
            label,
            value: null,
            note: role ? { caption: 'Currently', text: `${role.role} at ${role.company}, building systems at scale.` } : null,
          },
        ];
      case '{ai}': {
        const ai = skills.filter((s) => s.category.trim().toLowerCase() === 'applied ai');
        if (ai.length === 0) return [];
        const text = note || `${ai.slice(0, 3).map((s) => s.name).join(', ')}${ai.length > 3 ? ', and more' : ''}.`;
        return [{ label, value: String(ai.length), note: { caption: 'Building with', text } }];
      }
      case '{projects}': {
        if (projects.length === 0) return [];
        const more = projects.length - 2;
        const named = projects.slice(0, 2).map((p) => p.title);
        return [
          {
            label,
            value: String(projects.length),
            note: {
              caption: 'Selected work',
              text: more > 0 ? `${named.join(', ')}, and ${more} more.` : `${named.join(' and ')}.`,
            },
          },
        ];
      }
      case '{certifications}': {
        if (certifications.length === 0) return [];
        const coded = certifications.filter((c) => c.badge);
        const named = (coded.length > 0 ? coded : certifications).slice(0, 2).map((c) => c.title);
        return [
          { label, value: String(certifications.length), note: { caption: 'Certified in', text: `${named.join(' and ')}.` } },
        ];
      }
      default:
        return [{ label, value: fillExperience(value), note: note ? { caption: 'In practice', text: note } : null }];
    }
  });
}
