import Link from 'next/link';
import { VMark } from '@/components/motion/IntroMark';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';

export function HomeLink({ onClick }: { onClick?: () => void }) {
  const { name } = useSiteSettings();

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={name ? `Home, ${name}` : 'Home'}
      title="Home"
      className="topbar-home relative block size-12 shrink-0 text-ink md:col-span-1 md:row-start-1 md:justify-self-start lg:col-span-3"
    >
      <VMark compact />
    </Link>
  );
}
