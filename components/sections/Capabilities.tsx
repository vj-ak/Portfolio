import type { IconType } from 'react-icons';
import { LuBrainCircuit, LuCloudUpload, LuLayers, LuPanelsTopLeft, LuServer } from 'react-icons/lu';
import { listCapabilities } from '@/lib/repositories/capabilities';
import { technologyLabel } from '@/lib/utils';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TechnologyIcon, technologyIconColors } from '@/components/ui/TechnologyIcon';
import { Reveal } from '@/components/motion/Reveal';
import { DeploymentFlow } from './DeploymentFlow';

const capabilityIcons = new Map<string, { Icon: IconType; color: string }>([
  ['applied ai', { Icon: LuBrainCircuit, color: technologyIconColors.ai }],
  ['systems & backend', { Icon: LuServer, color: technologyIconColors.data }],
  ['web & product', { Icon: LuPanelsTopLeft, color: technologyIconColors.web }],
  ['cloud & delivery', { Icon: LuCloudUpload, color: technologyIconColors.delivery }],
]);

export async function Capabilities() {
  const capabilities = await listCapabilities();
  return (
    <Section id="capabilities">
      <Container>
        <SectionHeader
          title="How I work"
          intro="Forward deployed, from first conversation to production: I start with the team’s real problem, fit the solution into the systems they already use, and stay with it once it’s live."
        />

        <DeploymentFlow />

        {capabilities.length > 0 && (
          <div className="mt-24">
            <Reveal>
              <h3 className="font-display text-subheading text-ink">What I bring to it</h3>
              <p className="mt-2 max-w-measure text-body text-ink-secondary">
                Not a tool checklist — the areas I reach for, and what I use them to do.
              </p>
            </Reveal>

            <div className="mt-6">
              {capabilities.map((group, i) => {
                const { Icon, color } = capabilityIcons.get(group.title.trim().toLowerCase()) ??
                  { Icon: LuLayers, color: 'var(--color-text-secondary)' };

                return (
                  <Reveal key={group.id} delay={i * 0.05}>
                    <div className="site-grid gap-y-2 border-t border-border py-6">
                      <h4 className="flex min-w-0 items-start gap-2 font-display text-subheading text-ink md:col-span-1 lg:col-span-3">
                        <Icon aria-hidden="true" focusable="false" className="mt-1 h-5 w-5 shrink-0" color={color} />
                        <span className="[overflow-wrap:anywhere]">{group.title}</span>
                      </h4>
                      <div className="min-w-0 md:col-span-3 lg:col-span-9">
                        <p className="max-w-measure text-body text-ink-secondary">{group.blurb}</p>
                        <ul role="list" className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                          {group.items.map((item) => (
                            <li key={item} className="flex min-w-0 items-center gap-2 font-mono text-label text-ink-muted">
                              <TechnologyIcon name={item} />
                              <span className="[overflow-wrap:anywhere]">{technologyLabel(item)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
              <div className="border-t border-border" />
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}
