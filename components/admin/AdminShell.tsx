'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FiAward,
  FiBriefcase,
  FiCpu,
  FiExternalLink,
  FiFileText,
  FiFolder,
  FiGrid,
  FiHome,
  FiImage,
  FiLayers,
  FiLogOut,
  FiMenu,
  FiSettings,
  FiTag,
  FiX,
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { ConfirmProvider } from './ConfirmDialog';

type NavItem = { href: string; label: string; icon: typeof FiHome };
type NavGroup = { label: string | null; items: NavItem[] };

const groups: NavGroup[] = [
  { label: null, items: [{ href: '/admin', label: 'Overview', icon: FiHome }] },
  {
    label: 'Content',
    items: [
      { href: '/admin/blogs', label: 'Blogs', icon: FiFileText },
      { href: '/admin/projects', label: 'Projects', icon: FiLayers },
      { href: '/admin/experience', label: 'Experience', icon: FiBriefcase },
      { href: '/admin/capabilities', label: 'Capabilities', icon: FiGrid },
      { href: '/admin/skills', label: 'Skills', icon: FiCpu },
      { href: '/admin/credentials', label: 'Credentials', icon: FiAward },
    ],
  },
  {
    label: 'Library',
    items: [
      { href: '/admin/media', label: 'Media', icon: FiImage },
      { href: '/admin/categories', label: 'Categories', icon: FiFolder },
      { href: '/admin/tags', label: 'Tags', icon: FiTag },
    ],
  },
  { label: 'Site', items: [{ href: '/admin/settings', label: 'Settings', icon: FiSettings }] },
];

function isActive(pathname: string, href: string): boolean {
  const p = pathname.replace(/\/$/, '') || '/';
  if (href === '/admin') return p === '/admin';
  return p === href || p.startsWith(`${href}/`);
}

export function AdminShell({
  children,
  logoutAction,
}: {
  children: ReactNode;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (onNavigate?: () => void) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4">
      {groups.map((g, gi) => (
        <div key={gi} className={gi > 0 ? 'mt-6' : ''}>
          {g.label && (
            <div className="px-3 pb-2 text-[0.65rem] font-mono uppercase tracking-[0.12em] text-ink-muted">
              {g.label}
            </div>
          )}
          <ul className="space-y-0.5">
            {g.items.map((it) => {
              const active = isActive(pathname, it.href);
              const Icon = it.icon;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-caption transition-colors',
                      active
                        ? 'bg-accent/10 font-medium text-accent'
                        : 'text-ink-secondary hover:bg-elevated hover:text-ink',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <ConfirmProvider>
      <div className="min-h-screen bg-bg text-ink">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-surface lg:flex">
          <Link href="/admin" className="flex h-14 items-center gap-2 border-b border-border px-5">
            <span className="font-display text-lg text-ink">Studio</span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </Link>
          {nav()}
        </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-border bg-surface">
            <div className="flex h-14 items-center justify-between border-b border-border px-5">
              <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2">
                <span className="font-display text-lg text-ink">Studio</span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="text-ink-muted transition-colors hover:text-ink"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            {nav(() => setOpen(false))}
          </aside>
        </div>
      )}

      {/* Content column */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="text-ink-secondary transition-colors hover:text-ink lg:hidden"
          >
            <FiMenu className="h-5 w-5" />
          </button>
          <span className="font-display text-ink lg:hidden">Studio</span>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
            >
              <span className="hidden sm:inline">View site</span>
              <FiExternalLink className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle />
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
              >
                <FiLogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">{children}</main>
      </div>
    </div>
    </ConfirmProvider>
  );
}
