import { Hero } from '@/components/sections/Hero';
import { TrustStrip } from '@/components/sections/TrustStrip';
import { About } from '@/components/sections/About';
import { SelectedWork } from '@/components/sections/SelectedWork';
import { ExperienceLedger } from '@/components/sections/ExperienceLedger';
import { Capabilities } from '@/components/sections/Capabilities';
import { WritingPreview } from '@/components/sections/WritingPreview';
import { Contact } from '@/components/sections/Contact';

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <About />
      <SelectedWork />
      <ExperienceLedger />
      <Capabilities />
      <WritingPreview />
      <Contact />
    </>
  );
}
