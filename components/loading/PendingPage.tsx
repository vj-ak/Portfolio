'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { SCROLL_MOTION } from '@/lib/site';
import { cn } from '@/lib/utils';
import { settleEntrances } from '@/components/motion/Reveal';
import { decodedPath, noPendingPage, onPendingPage, pendingPage, type PendingPage } from './progress';
import { SiteSkeletonFor } from './SiteSkeletons';
import { StudioSkeletonFor, isEditorPath } from './StudioSkeletons';

/** How long a skeleton at full strength takes to dissolve. */
const LEAVE_MS = 200;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

type Shown = { page: PendingPage; leaving: boolean };

/**
 * The page the proof line is drawing toward, held a moment after it lands so its skeleton can
 * dissolve over the real page instead of vanishing. It starts to dissolve in the very commit that
 * brings the page to its address, a moment before the line hears of it.
 */
function usePendingPage(accepts: (path: string) => boolean, pathname: string): Shown | null {
  const pending = useSyncExternalStore(onPendingPage, pendingPage, noPendingPage);
  const wanted = pending !== null && accepts(pending.path) ? pending : null;
  const [shown, setShown] = useState<Shown | null>(null);
  const showing = useRef(false);

  useEffect(() => {
    if (wanted !== null) {
      showing.current = true;
      setShown({ page: wanted, leaving: false });
      return;
    }
    if (!showing.current) return;
    showing.current = false;
    setShown((current) => (current ? { ...current, leaving: true } : current));
    const timer = window.setTimeout(() => setShown(null), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [wanted]);

  if (shown && !shown.leaving && decodedPath(pathname) === shown.page.path) return { ...shown, leaving: true };
  return shown;
}

/** A sheet fainter than this when the page lands had barely begun to show: the page makes its own entrance. */
const FAINT = 0.5;

/**
 * The skeleton's sheet. When it has stood in for the page, the page lands where its skeleton stood
 * and the dissolve is its entrance: its own first-screen entrances end at once, in the commit that
 * brings it. A sheet that had barely begun to show (`data-faint`) leaves the page its own entrance.
 * Either way it dissolves from wherever its fade-in has got to, so it never flares up first.
 */
function Cover({ leaving, className, children }: { leaving: boolean; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [faint, setFaint] = useState(false);

  useLayoutEffect(() => {
    const sheet = ref.current;
    if (!leaving || !sheet) return;
    const from = Number(getComputedStyle(sheet).opacity);
    if (from < FAINT) setFaint(true);
    else settleEntrances();
    if (typeof sheet.animate !== 'function') return;
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dissolve = sheet.animate([{ opacity: from }, { opacity: 0 }], {
      duration: instant ? 0 : LEAVE_MS * from,
      easing: EASE,
      fill: 'forwards',
    });
    return () => {
      dissolve.cancel();
      setFaint(false);
    };
  }, [leaving]);

  return (
    <div ref={ref} className={className} data-leaving={leaving || undefined} data-faint={faint || undefined}>
      {children}
    </div>
  );
}

/**
 * On the site: while another page is on its way, its skeleton covers the page being left, under
 * the top bar, and dissolves as the new page lands.
 */
export function SitePending() {
  const shown = usePendingPage((path) => !path.startsWith('/admin'), usePathname());
  if (!shown) return null;
  // The home page opens on night ground when its scroll motion runs, so its sheet does too.
  const night = shown.page.path === '/' && window.matchMedia(SCROLL_MOTION).matches;
  return (
    <Cover className={cn('pending-page', night && 'pending-page--night')} leaving={shown.leaving}>
      <SiteSkeletonFor path={shown.page.path} header={shown.page.header} />
    </Cover>
  );
}

/**
 * In the Studio: the same, beside the rail. The shell's own bar stays when both pages sit under it;
 * the editor brings its own bar, so going to or from it the skeleton covers the bar's row too.
 */
export function StudioPending({ pathname }: { pathname: string }) {
  const shown = usePendingPage((path) => path.startsWith('/admin') && path !== '/admin/login', pathname);
  if (!shown) return null;
  // Fixed at the click: the page being left decides the sheet's reach, even as the next page lands.
  const fromEditor = isEditorPath(shown.page.from);
  const coversBar = fromEditor || isEditorPath(shown.page.path);
  return (
    <Cover className={cn('pending-page pending-page--studio', coversBar && 'pending-page--bar')} leaving={shown.leaving}>
      <StudioSkeletonFor path={shown.page.path} title={shown.page.header?.title ?? null} withShellBar={fromEditor} />
    </Cover>
  );
}
