import { describe, expect, it } from 'vitest';
import { redirect } from 'next/navigation';
import { UnrecognizedActionError } from 'next/dist/client/components/unrecognized-action-error';
import { isNavigation, isOutdatedPage } from '@/components/studio/action-errors';

function thrownBy(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error('Expected a throw.');
}

// What Next throws in the browser when a page calls an action the rebuilt server no longer knows.
const STALE =
  'Server Action "60d4941b" was not found on the server. \nRead more: https://nextjs.org/docs/messages/failed-to-find-server-action';

describe('action errors', () => {
  it('recognises a page whose server actions went stale, and nothing else', () => {
    expect(isOutdatedPage(new UnrecognizedActionError(STALE))).toBe(true);
    expect(isOutdatedPage(new Error(STALE))).toBe(true);
    expect(isOutdatedPage(new TypeError('Failed to fetch'))).toBe(false);
    expect(isOutdatedPage(thrownBy(() => redirect('/admin/articles')))).toBe(false);
  });

  it('treats the redirect a successful action ends with as navigation, never as a failure', () => {
    expect(isNavigation(thrownBy(() => redirect('/admin/articles?notice=Deleted')))).toBe(true);
    expect(isNavigation(new UnrecognizedActionError(STALE))).toBe(false);
    expect(isNavigation(new TypeError('Failed to fetch'))).toBe(false);
  });
});
