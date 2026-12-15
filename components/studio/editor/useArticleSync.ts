'use client';

import { useEffect, useState } from 'react';
import type { ArticleDoc } from '@/lib/post-types';
import { docFromSnapshot, normalizeSnapshot, sameDoc } from '@/lib/studio/article';
import { slugProblem } from '@/lib/studio/slug';
import type { WorkflowIntent } from '@/lib/studio/workflow';
import type { ArticleState, RestoreResult, SaveMode, SaveResult, TransitionResult } from '@/lib/studio/editor-types';
import { articleDocSchema, fieldErrorsFrom } from '@/lib/validation/article';
import { OUTDATED_PAGE, isOutdatedPage } from '@/components/studio/action-errors';
import {
  discardBufferAction,
  restoreRevisionAction,
  saveArticleAction,
  transitionArticleAction,
} from '@/app/admin/(dashboard)/articles/actions';

/** What the save line in the top bar reports. */
export type SyncState =
  | { kind: 'idle' }
  | { kind: 'pending' }
  | { kind: 'saving' }
  | { kind: 'retrying'; offline: boolean; inSeconds: number }
  | { kind: 'invalid'; message: string }
  | { kind: 'conflict'; version: number; updatedAt: string }
  | { kind: 'signed-out'; message: string }
  | { kind: 'outdated' }
  | { kind: 'gone'; message: string };

type Failure = Extract<SaveResult, { ok: false }>;
type FieldErrors = Record<string, string>;

const RETRY_DELAYS_MS = [2_000, 5_000, 10_000, 20_000, 30_000];
const NETWORK_FAILURE = 'The Studio could not reach the server. Nothing changed; try again.';
const OUTDATED_EDITOR = `${OUTDATED_PAGE} Your edits are kept in this browser.`;

export const localKey = (id: number) => `studio:article:${id}`;

export type LocalCopy = { doc: ArticleDoc; at: number };

/** The copy this browser keeps of edits the server has not confirmed yet. */
export function readLocalCopy(id: number): LocalCopy | null {
  try {
    const raw = window.localStorage.getItem(localKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { doc?: unknown; at?: unknown };
    if (!parsed.doc || typeof parsed.at !== 'number') return null;
    return { doc: docFromSnapshot(normalizeSnapshot(parsed.doc)), at: parsed.at };
  } catch {
    return null;
  }
}

export function forgetLocalCopy(id: number) {
  try {
    window.localStorage.removeItem(localKey(id));
  } catch {
    // Storage can be unavailable (private mode, quota); the server copy still stands.
  }
}

function validate(doc: ArticleDoc): FieldErrors {
  const parsed = articleDocSchema.safeParse(doc);
  const errors = parsed.success ? {} : fieldErrorsFrom(parsed.error);
  const slugIssue = slugProblem(doc.slug);
  if (slugIssue && !errors.slug) errors.slug = slugIssue;
  return errors;
}

/** The fields the server would refuse, keyed by field name. */
export const findProblems = validate;

export function describeErrors(errors: FieldErrors, prefix = 'Not saved'): string {
  const messages = Object.values(errors);
  if (messages.length === 0) return prefix;
  if (messages.length === 1) return `${prefix}: ${messages[0]}`;
  return `${prefix}: ${messages.length} fields need attention.`;
}

type Init = {
  id: number;
  initialDoc: ArticleDoc;
  rowDoc: ArticleDoc;
  initialState: ArticleState;
  unapplied: boolean;
  autosaveDelayMs: number;
};

type Setters = {
  doc: (d: ArticleDoc) => void;
  article: (update: (a: ArticleState) => ArticleState) => void;
  sync: (s: SyncState) => void;
  savedAt: (at: string) => void;
  fieldErrors: (e: FieldErrors) => void;
  slugIssue: (issue: { slug: string; message: string } | null) => void;
  unapplied: (v: boolean) => void;
};

/**
 * The editor's save engine. One request at a time, always against the version it last saw, so a
 * save made elsewhere is reported as a conflict rather than overwritten (SRS 7.6 and 7.7).
 */
function createEngine(init: Init, set: Setters) {
  let doc = init.initialDoc;
  let sent = init.initialDoc; // last document the server accepted, into the article or its buffer
  let row = init.rowDoc; // what the article itself holds
  let version = init.initialState.version;
  let queue: Promise<unknown> = Promise.resolve();
  let timer: number | null = null;
  let localTimer: number | null = null;
  let attempts = 0;
  let halted = false;
  let leaving = false;
  let conflictVersion: number | null = null;
  let syncKind: SyncState['kind'] = 'idle';

  const setSync = (s: SyncState) => {
    syncKind = s.kind;
    set.sync(s);
  };

  const clearTimer = () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  };

  function exclusive<T>(task: () => Promise<T>): Promise<T> {
    const next = queue.then(task, task);
    queue = next.catch(() => undefined);
    return next;
  }

  function rememberLocally() {
    if (localTimer !== null) window.clearTimeout(localTimer);
    localTimer = window.setTimeout(() => {
      localTimer = null;
      writeLocalCopy();
    }, 400);
  }

  function writeLocalCopy() {
    try {
      if (sameDoc(doc, sent)) window.localStorage.removeItem(localKey(init.id));
      else window.localStorage.setItem(localKey(init.id), JSON.stringify({ doc, at: Date.now() }));
    } catch {
      // Best effort only.
    }
  }

  function forget() {
    if (localTimer !== null) window.clearTimeout(localTimer);
    localTimer = null;
    forgetLocalCopy(init.id);
  }

  function schedule(delay = init.autosaveDelayMs) {
    clearTimer();
    if (halted) return;
    timer = window.setTimeout(() => {
      timer = null;
      void persist('autosave');
    }, delay);
  }

  /** The page's references to the server are stale; saving resumes only after a reload. */
  function outdated() {
    halted = true;
    clearTimer();
    writeLocalCopy();
    setSync({ kind: 'outdated' });
  }

  /** A thrown call: a stale page, or the network. */
  function thrown(error: unknown) {
    if (isOutdatedPage(error)) outdated();
    else retryLater();
  }

  function retryLater() {
    const delay = RETRY_DELAYS_MS[Math.min(attempts, RETRY_DELAYS_MS.length - 1)];
    attempts += 1;
    setSync({ kind: 'retrying', offline: navigator.onLine === false, inSeconds: Math.round(delay / 1000) });
    schedule(delay);
  }

  function fail(result: Failure) {
    switch (result.reason) {
      case 'conflict':
        halted = true;
        conflictVersion = result.version;
        clearTimer();
        setSync({ kind: 'conflict', version: result.version, updatedAt: result.updatedAt });
        break;
      case 'invalid':
        set.fieldErrors(result.fieldErrors);
        // While a conflict is unresolved its notice stays up; the field errors show beside it.
        if (!halted) setSync({ kind: 'invalid', message: describeErrors(result.fieldErrors, result.message.replace(/\.$/, '')) });
        break;
      case 'unauthorized':
        halted = true;
        clearTimer();
        setSync({ kind: 'signed-out', message: result.message });
        break;
      case 'not_found':
        halted = true;
        clearTimer();
        setSync({ kind: 'gone', message: result.message });
        break;
      default:
        retryLater();
    }
  }

  /** Sends the document. Autosave keeps going past invalid fields by sending their last good values. */
  function persist(mode: SaveMode, overwrite = false): Promise<boolean> {
    clearTimer();
    return exclusive(async () => {
      if (halted && !overwrite) return false;
      const current = doc;
      const errors = validate(current);
      const invalidKeys = Object.keys(errors).filter((k) => k !== 'slug');
      set.fieldErrors(errors);
      if (mode === 'save' && Object.keys(errors).length) {
        if (!halted) setSync({ kind: 'invalid', message: describeErrors(errors) });
        return false;
      }
      const payload = invalidKeys.length
        ? ({ ...current, ...Object.fromEntries(invalidKeys.map((k) => [k, sent[k as keyof ArticleDoc]])) } as ArticleDoc)
        : current;
      const settle = () =>
        setSync(invalidKeys.length ? { kind: 'invalid', message: describeErrors(errors, 'Saved, except') } : { kind: 'idle' });

      if (mode === 'autosave' && sameDoc(payload, sent)) {
        settle();
        return true;
      }

      setSync({ kind: 'saving' });
      let result: SaveResult;
      try {
        result = await saveArticleAction(init.id, payload, version, mode, { overwrite });
      } catch (error) {
        thrown(error);
        return false;
      }
      if (!result.ok) {
        if (result.reason === 'error') retryLater();
        else fail(result);
        return false;
      }

      attempts = 0;
      if (overwrite) {
        halted = false;
        conflictVersion = null;
      }
      sent = payload;
      set.savedAt(result.savedAt);
      set.slugIssue(result.slugIssue ? { slug: payload.slug, message: result.slugIssue } : null);
      if (result.target === 'article') {
        const { version: v, slug, words, readingTime, savedAt } = result;
        version = v;
        row = { ...payload, slug };
        set.article((a) => ({ ...a, version: v, slug, words, readingTime, savedAt }));
        set.unapplied(false);
      } else {
        set.unapplied(!sameDoc(payload, row));
      }
      settle();
      if (doc !== current) schedule();
      else if (!invalidKeys.length) forget();
      return true;
    });
  }

  return {
    update(patch: Partial<ArticleDoc> | ((d: ArticleDoc) => ArticleDoc)) {
      doc = typeof patch === 'function' ? patch(doc) : { ...doc, ...patch };
      set.doc(doc);
      rememberLocally();
      if (halted) return;
      if (sameDoc(doc, sent)) {
        clearTimer();
        if (syncKind === 'pending') setSync({ kind: 'idle' });
        return;
      }
      if (syncKind !== 'saving' && syncKind !== 'retrying') setSync({ kind: 'pending' });
      if (syncKind !== 'retrying') schedule();
    },

    save: () => persist('save'),

    /** Saves any pending edits now, for preview and duplication. */
    flush: () => (halted || sameDoc(doc, sent) ? Promise.resolve(!halted) : persist('autosave')),

    retryNow() {
      if (syncKind === 'retrying') void persist('autosave');
    },

    transition(intent: WorkflowIntent, extra: { scheduledFor?: string; note?: string } = {}): Promise<TransitionResult> {
      clearTimer();
      return exclusive(async (): Promise<TransitionResult> => {
        if (halted) return { ok: false, reason: 'error', message: 'Resolve the notice at the top of the manuscript first.' };
        const current = doc;
        const errors = validate(current);
        if (Object.keys(errors).length) {
          set.fieldErrors(errors);
          setSync({ kind: 'invalid', message: describeErrors(errors) });
          return { ok: false, reason: 'invalid', message: describeErrors(errors, 'Fix first'), fieldErrors: errors };
        }
        const include = !sameDoc(current, row);
        setSync({ kind: 'saving' });
        let result: TransitionResult;
        try {
          result = await transitionArticleAction(init.id, intent, {
            doc: include ? current : undefined,
            baseVersion: version,
            ...extra,
          });
        } catch (error) {
          if (isOutdatedPage(error)) {
            outdated();
            return { ok: false, reason: 'error', message: OUTDATED_EDITOR };
          }
          result = { ok: false, reason: 'error', message: NETWORK_FAILURE };
        }

        if (result.ok) {
          const { ok: _ok, ...state } = result;
          version = state.version;
          if (include) {
            row = current;
            sent = current;
          }
          set.article(() => state);
          set.savedAt(state.savedAt);
          set.unapplied(false);
          set.fieldErrors({});
          setSync({ kind: 'idle' });
          if (doc !== current) schedule();
          else forget();
        } else if (result.reason === 'conflict' || result.reason === 'unauthorized' || result.reason === 'not_found') {
          fail(result);
        } else {
          if (result.reason === 'invalid') set.fieldErrors(result.fieldErrors);
          setSync(sameDoc(doc, sent) ? { kind: 'idle' } : { kind: 'pending' });
          if (!sameDoc(doc, sent)) schedule();
        }
        return result;
      });
    },

    async restore(revisionId: number): Promise<RestoreResult> {
      await persist('autosave');
      return exclusive(async (): Promise<RestoreResult> => {
        if (halted) return { ok: false, reason: 'error', message: 'Resolve the notice at the top of the manuscript first.' };
        let result: RestoreResult;
        try {
          result = await restoreRevisionAction(init.id, revisionId, version);
        } catch (error) {
          if (isOutdatedPage(error)) {
            outdated();
            return { ok: false, reason: 'error', message: OUTDATED_EDITOR };
          }
          return { ok: false, reason: 'error', message: NETWORK_FAILURE };
        }
        if (!result.ok) {
          if (result.reason !== 'invalid' && result.reason !== 'error') fail(result);
          return result;
        }
        const { ok: _ok, snapshot, ...state } = result;
        const restored = docFromSnapshot(snapshot);
        doc = restored;
        sent = restored;
        row = restored;
        version = state.version;
        clearTimer();
        set.doc(restored);
        set.article(() => state);
        set.savedAt(state.savedAt);
        set.unapplied(false);
        set.fieldErrors({});
        setSync({ kind: 'idle' });
        forget();
        return result;
      });
    },

    /** Drops edits held aside for a live article and returns to what is published. */
    discardUnapplied(): Promise<boolean> {
      clearTimer();
      return exclusive(async () => {
        try {
          const result = await discardBufferAction(init.id);
          if (!result.ok) return false;
        } catch (error) {
          if (isOutdatedPage(error)) outdated();
          return false;
        }
        doc = row;
        sent = row;
        set.doc(row);
        set.unapplied(false);
        set.fieldErrors({});
        setSync({ kind: 'idle' });
        forget();
        return true;
      });
    },

    /** After a conflict: save this copy over the newer one, which stays in history. */
    keepMine(): Promise<boolean> {
      if (conflictVersion !== null) version = conflictVersion;
      return persist('save', true);
    },

    /** After signing in again in another tab. */
    resume(): Promise<boolean> {
      halted = false;
      attempts = 0;
      return persist('autosave');
    },

    halt() {
      halted = true;
      clearTimer();
    },

    /** Another call found the page outdated; stop saving until the owner reloads. */
    markOutdated: () => outdated(),

    /** Lets the page reload without a leave warning; unsent edits stay in this browser. */
    allowLeave() {
      leaving = true;
      clearTimer();
      writeLocalCopy();
    },

    /** Lets the page go without a leave warning, dropping unsent edits (after a conflict). */
    abandon() {
      halted = true;
      clearTimer();
      sent = doc;
      forget();
    },

    current: () => doc,

    hasUnsaved: () => !leaving && (!sameDoc(doc, sent) || syncKind === 'saving'),

    rowSlug: () => row.slug,

    /** On unmount: send anything still waiting for the pause. */
    dispose() {
      if (timer !== null && !halted) void persist('autosave');
      clearTimer();
    },
  };
}

export type SyncEngine = ReturnType<typeof createEngine>;

export function useArticleSync(init: Init) {
  const [doc, setDoc] = useState(init.initialDoc);
  const [article, setArticle] = useState(init.initialState);
  const [sync, setSync] = useState<SyncState>({ kind: 'idle' });
  const [savedAt, setSavedAt] = useState(init.initialState.savedAt);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [slugIssue, setSlugIssue] = useState<{ slug: string; message: string } | null>(null);
  const [unapplied, setUnapplied] = useState(init.unapplied);

  const [engine] = useState(() =>
    createEngine(init, {
      doc: setDoc,
      article: setArticle,
      sync: setSync,
      savedAt: setSavedAt,
      fieldErrors: setFieldErrors,
      slugIssue: setSlugIssue,
      unapplied: setUnapplied,
    }),
  );

  useEffect(() => {
    const onOnline = () => engine.retryNow();
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('online', onOnline);
      engine.dispose();
    };
  }, [engine]);

  return { doc, article, sync, savedAt, fieldErrors, slugIssue, unapplied, engine };
}
