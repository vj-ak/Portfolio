'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Form from 'next/form';
import { usePathname } from 'next/navigation';
import type { IconType } from 'react-icons';
import {
  FiActivity,
  FiAward,
  FiBookOpen,
  FiBriefcase,
  FiCalendar,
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
  FiPlus,
  FiSearch,
  FiSettings,
  FiTag,
  FiX,
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { StudioPending } from '@/components/loading/PendingPage';
import { buttonClass } from '@/components/studio/ui';
import { ConfirmProvider } from './ConfirmDialog';

type NavItem = { href: string; label: string; icon: IconType };
type NavGroup = { label: string | null; items: NavItem[] };

const groups: NavGroup[] = [
  { label: null, items: [{ href: '/admin', label: 'Desk', icon: FiHome }] },
  {
    label: 'Publishing',
    items: [
      { href: '/admin/articles', label: 'Articles', icon: FiFileText },
      { href: '/admin/calendar', label: 'Calendar', icon: FiCalendar },
      { href: '/admin/series', label: 'Series', icon: FiBookOpen },
      { href: '/admin/categories', label: 'Categories', icon: FiFolder },
      { href: '/admin/tags', label: 'Tags', icon: FiTag },
    ],
  },
  { label: 'Library', items: [{ href: '/admin/media', label: 'Media', icon: FiImage }] },
  {
    label: 'Portfolio',
    items: [
      { href: '/admin/projects', label: 'Projects', icon: FiLayers },
      { href: '/admin/experience', label: 'Experience', icon: FiBriefcase },
      { href: '/admin/capabilities', label: 'Capabilities', icon: FiGrid },
      { href: '/admin/skills', label: 'Skills', icon: FiCpu },
      { href: '/admin/credentials', label: 'Credentials', icon: FiAward },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/activity', label: 'Activity', icon: FiActivity },
      { href: '/admin/settings', label: 'Settings', icon: FiSettings },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  const p = pathname.replace(/\/$/, '') || '/';
  if (href === '/admin') return p === '/admin';
  return p === href || p.startsWith(`${href}/`);
}

/** The editor brings its own top bar and needs the full width. */
function isFullBleed(pathname: string): boolean {
  return /^\/admin\/articles\/\d+\/?$/.test(pathname);
}

// One Button Red per screen: the shell's New article is red only on pages with no red action of their own.
const SHELL_PRIMARY = /^\/admin(?:\/articles|\/calendar|\/activity)?\/?$/;

function Rail({
  pathname,
  userName,
  logoutAction,
  onNavigate,
  onClose,
}: {
  pathname: string;
  userName: string;
  logoutAction: () => Promise<void>;
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  return (
    // A night island: the rail reads the night theme's tokens in both themes.
    <div className="dark flex h-full flex-col bg-[var(--color-night)] text-ink">
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-5">
        <Link href="/admin" onClick={onNavigate} className="group flex items-baseline gap-2">
          <span className="font-display text-xl leading-none text-ink">Studio</span>
          <span aria-hidden className="h-1.5 w-1.5 translate-y-[-0.1rem] rounded-full bg-accent" />
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className={buttonClass('quiet', 'icon-sm', 'normal-case')}
          >
            <FiX aria-hidden className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Studio" className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-5' : ''}>
            {group.label && <div className="px-3 pb-1.5 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">{group.label}</div>}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                        active ? 'bg-elevated text-ink' : 'text-ink-secondary hover:bg-surface hover:text-ink',
                      )}
                    >
                      <Icon aria-hidden className={cn('h-4 w-4 shrink-0', active ? 'text-accent' : 'text-ink-muted')} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-border px-3 py-3">
        <div className="flex items-center gap-1">
          <Link
            href="/"
            target="_blank"
            rel="noopener"
            className={buttonClass('quiet', 'sm', 'flex-1 justify-start normal-case tracking-normal font-sans text-sm')}
          >
            <FiExternalLink aria-hidden className="h-4 w-4" />
            View site
          </Link>
          <ThemeToggle />
          <form action={logoutAction}>
            <button type="submit" aria-label="Log out" title="Log out" className={buttonClass('quiet', 'icon', 'normal-case')}>
              <FiLogOut aria-hidden className="h-4 w-4" />
            </button>
          </form>
        </div>
        <p className="mt-2 truncate px-2.5 font-mono text-eyebrow text-ink-muted">Signed in as {userName}</p>
      </div>
    </div>
  );
}

export function AdminShell({
  children,
  logoutAction,
  userName,
}: {
  children: ReactNode;
  logoutAction: () => Promise<void>;
  userName: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const fullBleed = isFullBleed(pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <ConfirmProvider>
      <a
        href="#studio-main"
        className="sr-only z-[100] rounded-md bg-elevated px-3 py-2 text-sm text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <div className="min-h-screen bg-bg text-ink">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-border lg:block">
          <Rail pathname={pathname} userName={userName} logoutAction={logoutAction} />
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Studio navigation">
            <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
            <div ref={drawerRef} className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
              <Rail
                pathname={pathname}
                userName={userName}
                logoutAction={logoutAction}
                onNavigate={() => setOpen(false)}
                onClose={() => setOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="lg:pl-60">
          {!fullBleed && (
            <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-bg px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation"
                className={buttonClass('quiet', 'icon', 'normal-case lg:hidden')}
              >
                <FiMenu aria-hidden className="h-5 w-5" />
              </button>
              <span className="font-display text-lg text-ink lg:hidden">Studio</span>
              <Form
                action="/admin/articles"
                prefetch={false}
                role="search"
                // The query moves into the list's own search field, so this one clears once it is sent.
                onSubmit={(event) => {
                  const form = event.currentTarget;
                  window.setTimeout(() => form.reset(), 0);
                }}
                className="ml-auto hidden sm:block"
              >
                <label htmlFor="studio-search" className="sr-only">
                  Search articles
                </label>
                <div className="relative">
                  <FiSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="studio-search"
                    name="q"
                    type="search"
                    placeholder="Search articles"
                    className="h-9 w-56 rounded-md border border-border bg-elevated pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted/70 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent lg:w-72"
                  />
                </div>
              </Form>
              <Link href="/admin/articles" aria-label="Search articles" className={buttonClass('quiet', 'icon', 'ml-auto normal-case sm:hidden')}>
                <FiSearch aria-hidden className="h-4 w-4" />
              </Link>
              {!pathname.startsWith('/admin/articles/new') && (
                <Link
                  href="/admin/articles/new"
                  className={buttonClass(SHELL_PRIMARY.test(pathname) ? 'primary' : 'secondary', 'md')}
                >
                  <FiPlus aria-hidden className="h-4 w-4" />
                  <span className="hidden sm:inline">New article</span>
                  <span className="sm:hidden">New</span>
                </Link>
              )}
            </header>
          )}
          <main id="studio-main">
            <StudioPending pathname={pathname} />
            {fullBleed ? (
              children
            ) : (
              <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</div>
            )}
          </main>
        </div>
      </div>
    </ConfirmProvider>
  );
}
