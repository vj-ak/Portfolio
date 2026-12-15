import type { PostStatus } from './enums';
import type { Check } from './checks';
import type { PostSnapshot } from '@/lib/post-types';

export type SaveMode = 'autosave' | 'save';

type Failure =
  | { ok: false; reason: 'unauthorized' | 'not_found' | 'error'; message: string }
  | { ok: false; reason: 'invalid'; message: string; fieldErrors: Record<string, string> }
  | { ok: false; reason: 'conflict'; message: string; version: number; updatedAt: string };

/** Result of an editor save. `buffer` means pending edits to a live article were kept aside. */
export type SaveResult =
  | {
      ok: true;
      target: 'article';
      version: number;
      savedAt: string;
      slug: string;
      words: number;
      readingTime: number;
      /** The slug was not saved because it is not valid or not free yet; the previous slug was kept. */
      slugDeferred: boolean;
      slugIssue: string | null;
    }
  | { ok: true; target: 'buffer'; version: number; savedAt: string; slugIssue: string | null }
  | Failure;

export type ArticleState = {
  status: PostStatus;
  version: number;
  slug: string;
  publishedAt: string | null;
  scheduledFor: string | null;
  reviewNote: string;
  words: number;
  readingTime: number;
  savedAt: string;
};

export type TransitionResult =
  | ({ ok: true } & ArticleState)
  | { ok: false; reason: 'blocked'; message: string; checks: Check[] }
  | Failure;

export type RestoreResult = ({ ok: true; snapshot: PostSnapshot } & ArticleState) | Failure;

export type RevisionResult =
  | { ok: true; snapshot: PostSnapshot; version: number | null; label: string; createdAt: string }
  | { ok: false; reason: 'unauthorized' | 'not_found'; message: string };

export type RevisionItem = {
  id: number;
  label: string;
  version: number | null;
  summary: string;
  actor: string;
  createdAt: string;
};

export type ArticleActivityItem = { id: number; action: string; actor: string; detail: string; createdAt: string };

export type HistoryResult =
  | { ok: true; revisions: RevisionItem[]; activity: ArticleActivityItem[] }
  | { ok: false; reason: 'unauthorized'; message: string };
