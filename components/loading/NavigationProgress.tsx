'use client';

import { useLayoutEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { readPageHeader, type PageHeader } from '@/lib/page-header';
import { decodedPath, onProgressReleased, progressHeld, setPendingPage, type PendingPage } from './progress';

/** A page that lands sooner than this never draws the line. */
const SHOW_AFTER_MS = 100;
/** Nor, sooner than this, sets its skeleton over the page being left: a quick page simply swaps in. */
const COVER_AFTER_MS = 300;
/** However slow the page, the line stops waiting for it after this. */
const GIVE_UP_MS = 15_000;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

// One continuous curve, ever slower but never still, so a slow page never looks stuck: an
// exponential approach to 94% plus a slow crawl, sampled into linear keyframes until it gives up.
const TRICKLE: Keyframe[] = [0, 0.15, 0.4, 0.8, 1.4, 2.2, 3.2, 4.6, 6.5, 9, 12, 15].map((s) => ({
  offset: (s * 1000) / GIVE_UP_MS,
  transform: `scaleX(${(0.94 * (1 - Math.exp(-s / 1.6)) + 0.0025 * s).toFixed(3)})`,
  opacity: 1,
}));

/** One spelling for a page's address, whether it comes from the router or from a link. */
const pageKey = (pathname: string, search: string) =>
  `${decodedPath(pathname)}?${new URLSearchParams(search).toString()}`;

type Line = ReturnType<typeof createLine>;

function createLine(bar: HTMLElement) {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let phase: 'idle' | 'due' | 'drawing' | 'leaving' = 'idle';
  let showTimer = 0;
  let coverTimer = 0;
  let giveUpTimer = 0;
  let frame = 0;
  let animation: Animation | null = null;
  let current = '';
  let currentPath = '';
  let from = '';
  let to: PendingPage | null = null;
  let landed = false;
  let covered = false;

  const active = () => phase === 'due' || phase === 'drawing';
  const clearTimers = () => {
    window.clearTimeout(showTimer);
    window.clearTimeout(coverTimer);
    window.clearTimeout(giveUpTimer);
    window.cancelAnimationFrame(frame);
  };

  function draw() {
    phase = 'drawing';
    root.setAttribute('data-navigating', '');
    animation?.cancel();
    animation = reducedMotion.matches
      ? // No travel: the line settles a third of the way along and waits there for the page.
        bar.animate(
          [
            { transform: 'scaleX(0.33)', opacity: 0 },
            { transform: 'scaleX(0.33)', opacity: 1 },
          ],
          { duration: 150, fill: 'forwards' },
        )
      : bar.animate(TRICKLE, { duration: GIVE_UP_MS, fill: 'forwards' });
  }

  /** A different page is still on its way: its skeleton covers the one being left (PendingPage). */
  function cover() {
    covered = true;
    if (!landed) setPendingPage(to);
  }

  function reset() {
    clearTimers();
    phase = 'idle';
    covered = false;
    animation?.cancel();
    animation = null;
    root.removeAttribute('data-navigating');
    setPendingPage(null);
  }

  /** The page is in (`arrived`), or the line has stopped waiting for it. */
  function finish(arrived: boolean) {
    clearTimers();
    covered = false;
    setPendingPage(null);
    if (phase === 'due') {
      phase = 'idle';
      return;
    }
    if (phase !== 'drawing') return;
    phase = 'leaving';
    root.removeAttribute('data-navigating');
    const style = getComputedStyle(bar);
    const at = { transform: style.transform === 'none' ? 'scaleX(0)' : style.transform, opacity: style.opacity };
    animation?.cancel();
    // As the page lands the line runs out to the edge, then lifts off the rule. Giving up, it fades
    // where it stands rather than claim an arrival.
    animation =
      reducedMotion.matches || !arrived
        ? bar.animate([at, { transform: at.transform, opacity: 0 }], { duration: 150, fill: 'forwards' })
        : bar.animate(
            [
              { ...at, easing: EASE },
              { transform: 'scaleX(1)', opacity: 1, offset: 0.4, easing: EASE },
              { transform: 'scaleX(1)', opacity: 0 },
            ],
            { duration: 500, fill: 'forwards' },
          );
    animation.onfinish = () => {
      if (phase === 'leaving') reset();
    };
  }

  function settle() {
    if (!landed) return;
    window.cancelAnimationFrame(frame);
    // Work that keeps preparing the page takes its hold in the same commit, after these effects run.
    frame = window.requestAnimationFrame(() => {
      if (landed && !progressHeld()) finish(true);
    });
  }

  return {
    /** The router's address, as `pageKey` spells it. */
    get current() {
      return current;
    },
    /** A page has been asked for. A change to the search alone keeps the page in place: no skeleton. */
    start(destination: { pathname: string }, header: PageHeader | null = null) {
      const path = decodedPath(destination.pathname);
      to = path !== currentPath ? { path, from: currentPath, header } : null;
      if (active()) {
        // Following a second link before the first page lands: the skeleton follows the newer one.
        if (covered && !landed) setPendingPage(to);
        return;
      }
      reset();
      phase = 'due';
      from = current;
      landed = false;
      showTimer = window.setTimeout(draw, SHOW_AFTER_MS);
      coverTimer = window.setTimeout(cover, COVER_AFTER_MS);
      giveUpTimer = window.setTimeout(() => finish(false), GIVE_UP_MS);
    },
    /** The router's address changed. */
    arrived(key: string, path: string) {
      current = key;
      currentPath = path;
      if (active() && key !== from) {
        landed = true;
        setPendingPage(null);
        settle();
      }
    },
    settle,
    /** Back to the page that is already showing, before the new one landed. */
    cancel() {
      if (active()) reset();
    },
    reset,
  };
}

/**
 * The proof line: 2px of red along the foot of the header that measures the next page's arrival,
 * on the site and in the Studio. Same-site links, GET forms (search and filters) and back/forward
 * start it. It finishes once the new address is in and nothing is still preparing the page; when
 * the wait outlasts a quick swap, the surface sets the incoming page's skeleton (PendingPage), with
 * its header in place when the link carries it (`pageHeaderData`).
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const barRef = useRef<HTMLSpanElement>(null);
  const line = useRef<Line | null>(null);
  const key = pageKey(pathname, search);

  useLayoutEffect(() => {
    // Scripts run: the head script's failsafe keeps `.js` armed, and skeletons skip their first-load pause.
    document.documentElement.setAttribute('data-hydrated', '');
    const bar = barRef.current;
    if (!bar || typeof bar.animate !== 'function') return;
    const controller = createLine(bar);
    line.current = controller;

    const startIfElsewhere = (url: URL, header: PageHeader | null = null) => {
      if (url.origin === window.location.origin && pageKey(url.pathname, url.search) !== controller.current) {
        controller.start(url, header);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download')) return;
      if (anchor.target && anchor.target !== '_self') return;
      startIfElsewhere(new URL(anchor.href), readPageHeader(anchor));
    };

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const submitter = event.submitter instanceof HTMLElement ? event.submitter : null;
      const method = submitter?.getAttribute('formmethod') ?? form.getAttribute('method') ?? 'get';
      const target = submitter?.getAttribute('formtarget') ?? form.getAttribute('target');
      if (method.toLowerCase() !== 'get' || (target && target !== '_self')) return;
      const url = new URL(submitter?.getAttribute('formaction') ?? form.getAttribute('action') ?? '', window.location.href);
      let data: FormData;
      try {
        data = new FormData(form, submitter);
      } catch {
        data = new FormData(form);
      }
      const query = new URLSearchParams();
      data.forEach((value, name) => {
        if (typeof value === 'string') query.append(name, value);
      });
      url.search = query.toString();
      startIfElsewhere(url);
    };

    // By now the browser shows the destination. A jump between anchors on one page is not a load,
    // and going back to the page still showing abandons the one on its way.
    const onPopState = () => {
      if (pageKey(window.location.pathname, window.location.search) !== controller.current) {
        controller.start(window.location);
      } else {
        controller.cancel();
      }
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) controller.reset();
    };

    document.addEventListener('click', onClick);
    document.addEventListener('submit', onSubmit);
    window.addEventListener('popstate', onPopState);
    window.addEventListener('pageshow', onPageShow);
    const stopListening = onProgressReleased(() => controller.settle());
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('submit', onSubmit);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pageshow', onPageShow);
      stopListening();
      controller.reset();
      line.current = null;
    };
  }, []);

  // In the commit that brings the page, so a line still due to draw never starts on a page already in.
  useLayoutEffect(() => {
    line.current?.arrived(key, decodedPath(pathname));
  }, [key, pathname]);

  return (
    <div aria-hidden className={cn('nav-progress', pathname.startsWith('/admin') && 'nav-progress--studio')}>
      <span ref={barRef} />
    </div>
  );
}
