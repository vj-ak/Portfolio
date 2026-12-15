import Link from 'next/link';
import { cn } from '@/lib/utils';

const TABS = [
  { key: 'site', href: '/admin/settings', label: 'Site' },
  { key: 'blog', href: '/admin/settings/blog', label: 'Blog' },
] as const;

export function SettingsTabs({ active }: { active: (typeof TABS)[number]['key'] }) {
  return (
    <nav aria-label="Settings sections" className="-mx-1 flex gap-1 overflow-x-auto border-b border-border pb-px">
      {TABS.map((tab) => {
        const current = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={current ? 'page' : undefined}
            className={cn(
              '-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors',
              current ? 'border-accent text-ink' : 'border-transparent text-ink-secondary hover:text-ink',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
