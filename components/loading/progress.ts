// The navigation line runs until the next page is really in. Two things listen to it:
//
// - The page on its way: while the line draws toward another page, `pendingPage` names it, so the
//   surface can set that page's skeleton over the one being left (PendingPage).
// - Work after the page lands: something still preparing the new page (the manuscript editor's
//   first mount) holds the line open; releasing the last hold lets it finish.

import type { PageHeader } from '@/lib/page-header';

type Listener = () => void;

let holds = 0;
const listeners = new Set<Listener>();

/** Keeps a running navigation line open. Returns the release, which is safe to call twice. */
export function holdProgress(): () => void {
  holds += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    holds -= 1;
    if (holds === 0) listeners.forEach((listener) => listener());
  };
}

export function progressHeld(): boolean {
  return holds > 0;
}

/** Called whenever the last hold is released. */
export function onProgressReleased(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let pending: PendingPage | null = null;
const pendingListeners = new Set<Listener>();

/**
 * The page the line is drawing toward, and the page it is leaving (`from`). A link that knows its
 * destination's header passes it on (`pageHeaderData`), so the skeleton can set it in its real
 * lines; `null` when nothing is known (back and forward, forms, typed addresses).
 */
export type PendingPage = { path: string; from: string; header: PageHeader | null };

/** The page the line is drawing toward, or null once it has landed. */
export function setPendingPage(page: PendingPage | null): void {
  const same = page && pending && page.path === pending.path && page.from === pending.from && page.header === pending.header;
  if (page === pending || same) return;
  pending = page;
  pendingListeners.forEach((listener) => listener());
}

export const pendingPage = (): PendingPage | null => pending;
export const noPendingPage = (): null => null;

/** A path without its trailing slash (the site's addresses end in one), so `/writing/` is `/writing`. */
export const trimmedPath = (path: string): string => path.replace(/\/+$/, '') || '/';

/** One spelling for a path, whether it comes from the router or from a link. */
export function decodedPath(path: string): string {
  try {
    return trimmedPath(decodeURI(path));
  } catch {
    return trimmedPath(path);
  }
}

export function onPendingPage(listener: Listener): () => void {
  pendingListeners.add(listener);
  return () => {
    pendingListeners.delete(listener);
  };
}
