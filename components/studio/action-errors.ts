import { unstable_isUnrecognizedActionError, unstable_rethrow } from 'next/navigation';

// How a server action called from a Studio page can fail besides its own result.

/** Shown when a page's server-action references are stale (the app was rebuilt after it loaded). */
export const OUTDATED_PAGE =
  'The Studio was updated after this page opened, so it cannot reach the server from here. Reload the page and try again.';

/**
 * True when the page's server-action references are stale: the app was rebuilt or redeployed
 * after the page loaded. Retrying cannot help; only a reload brings current references.
 */
export function isOutdatedPage(error: unknown): boolean {
  if (unstable_isUnrecognizedActionError(error)) return true;
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return /server action\b.*\bnot found|failed-to-find-server-action/i.test(message);
}

/**
 * True for the redirect an action ends with when it succeeds. It reaches the caller as a rejection
 * the router acts on only while it stays unhandled, so it must be rethrown, never reported.
 */
export function isNavigation(error: unknown): boolean {
  try {
    unstable_rethrow(error);
    return false;
  } catch {
    return true;
  }
}
