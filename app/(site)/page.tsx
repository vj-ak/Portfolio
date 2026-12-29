import { ScrollStage } from '@/components/motion/ScrollStage';
import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { About } from '@/components/sections/About';
import { SelectedWork } from '@/components/sections/SelectedWork';
import { ExperienceLedger } from '@/components/sections/ExperienceLedger';
import { Capabilities } from '@/components/sections/Capabilities';
import { SkillsMarquee } from '@/components/sections/SkillsMarquee';
import { Credentials } from '@/components/sections/Credentials';
import { WritingPreview } from '@/components/sections/WritingPreview';
import { Contact } from '@/components/sections/Contact';
import { listExperience } from '@/lib/repositories/experience';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const experience = await listExperience();
  return (
    <>
      <ScrollStage />
      <Hero />
      <TrustStrip />
      <SelectedWork />
      <ExperienceLedger
        items={experience.map((e) => ({
          company: e.company,
          client: e.client,
          clientPeriod: e.clientPeriod,
          clientOutcomes: e.clientOutcomes,
          role: e.role,
          period: e.period,
          location: e.location,
          type: e.type,
          current: e.current,
          outcomes: e.outcomes,
        }))}
      />
      <About />
      <Capabilities />
      <SkillsMarquee />
      <Credentials />
      <WritingPreview />
      <Contact />
    </>
  );
}
