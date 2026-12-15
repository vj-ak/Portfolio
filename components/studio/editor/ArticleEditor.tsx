'use client';

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import Link from 'next/link';
import type { IconType } from 'react-icons';
import type { Editor } from '@tiptap/react';
import { FiArrowLeft, FiCopy, FiExternalLink, FiEye, FiMoreHorizontal, FiSave, FiSidebar, FiTrash2, FiX } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import type { ArticleDoc } from '@/lib/post-types';
import { sameDoc } from '@/lib/studio/article';
import { runChecks, type Check } from '@/lib/studio/checks';
import { CONTENT_TYPE_LABELS } from '@/lib/studio/content-types';
import { computeMetrics } from '@/lib/studio/metrics';
import { slugProblem, toSlug } from '@/lib/studio/slug';
import {
  GATED_INTENTS,
  INTENT_LABELS,
  STATUS_LABELS,
  availableIntents,
  can,
  isPublicBound,
  type Role,
  type WorkflowIntent,
} from '@/lib/studio/workflow';
import type { ArticleActivityItem, ArticleState, RevisionItem } from '@/lib/studio/editor-types';
import { useConfirm, usePrompt } from '@/components/admin/ConfirmDialog';
import { askToDelete } from '@/components/studio/DeleteArticleButton';
import { isNavigation, isOutdatedPage } from '@/components/studio/action-errors';
import { Notice, ProofMarks, StatusChip, buttonClass, formatDateTime, relativeTime } from '@/components/studio/ui';
import { deleteArticleAction, discardBufferAction, duplicateArticleAction } from '@/app/admin/(dashboard)/articles/actions';
import { ManuscriptEditor, type MediaOption } from './ManuscriptEditor';
import { AutoGrowTextarea } from './fields';
import { DetailsPanel, ProofsPanel, ReferencesPanel, SeoPanel, hostOf, type CategoryOption, type SeriesOption } from './MarginPanels';
import { HistoryPanel } from './HistoryPanel';
import { PublishingBlock } from './PublishingBlock';
import { proofTargets, revealField, revealPassage, type PassageProof } from './proof-decorations';
import { GutterMark } from './GutterMark';
import { findProblems, forgetLocalCopy, readLocalCopy, useArticleSync, type LocalCopy, type SyncState } from './useArticleSync';

type Tab = 'proofs' | 'details' | 'seo' | 'references' | 'history';

const TABS: { id: Tab; label: string }[] = [
  { id: 'proofs', label: 'Proofs' },
  { id: 'details', label: 'Details' },
  { id: 'seo', label: 'SEO' },
  { id: 'references', label: 'References' },
  { id: 'history', label: 'History' },
];

// Where each document field is edited, so a proof mark or an error can take the owner there.
const FIELD_HOME: Record<string, Tab | 'manuscript' | 'publishing'> = {
  title: 'manuscript',
  subtitle: 'manuscript',
  content: 'manuscript',
  slug: 'publishing',
  scheduledFor: 'publishing',
  note: 'publishing',
  excerpt: 'details',
  image: 'details',
  contentType: 'details',
  difficulty: 'details',
  categoryId: 'details',
  tags: 'details',
  seriesId: 'details',
  seriesPosition: 'details',
  language: 'details',
  pinned: 'details',
  seoTitle: 'seo',
  seoDescription: 'seo',
  focusKeyword: 'seo',
  secondaryKeywords: 'seo',
  canonicalUrl: 'seo',
  noIndex: 'seo',
  noFollow: 'seo',
  ogTitle: 'seo',
  ogDescription: 'seo',
  ogImage: 'seo',
  twitterCard: 'seo',
  references: 'references',
};

export type ArticleEditorProps = {
  id: number;
  role: Role;
  siteUrl: string;
  initialDoc: ArticleDoc;
  rowDoc: ArticleDoc;
  initialState: ArticleState;
  /** The editor opened with edits held aside for a live article, not yet applied. */
  unapplied: boolean;
  /** Held-aside edits that are older than the article or no longer apply; offered, never loaded. */
  keptAside: { doc: ArticleDoc; savedAt: string } | null;
  categories: CategoryOption[];
  series: SeriesOption[];
  media: MediaOption[];
  tagSuggestions: string[];
  publishedSlugs: string[];
  redirects: string[];
  revisions: RevisionItem[];
  activity: ArticleActivityItem[];
  settings: { autosaveDelayMs: number; readingSpeed: number; requireCover: boolean; requireExcerpt: boolean };
};

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** The current time, ticking, but only after hydration so server and browser render alike. */
function useNow(intervalMs: number): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function proofOf(checks: Check[], field: string): PassageProof | null {
  const mine = checks.filter((c) => c.target.kind === 'field' && c.target.field === field);
  if (!mine.length) return null;
  const sorted = [...mine].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'error' ? -1 : 1));
  return { severity: sorted[0].severity, checks: sorted };
}

function syncLine(sync: SyncState, savedAt: string, unapplied: boolean, now: number | null): { text: string; alert: boolean } {
  switch (sync.kind) {
    case 'pending':
      return { text: 'Unsaved changes', alert: false };
    case 'saving':
      return { text: 'Saving…', alert: false };
    case 'retrying':
      return sync.offline
        ? { text: 'Offline · kept in this browser', alert: true }
        : { text: `Not saved · trying again in ${sync.inSeconds}s`, alert: true };
    case 'invalid':
      return { text: sync.message, alert: true };
    case 'conflict':
      return { text: 'Not saved · a newer version exists', alert: true };
    case 'signed-out':
      return { text: 'Signed out · not saved', alert: true };
    case 'outdated':
      return { text: 'Not saved · reload the page', alert: true };
    case 'gone':
      return { text: 'This article was deleted', alert: true };
    default: {
      const when = now === null ? formatDateTime(savedAt) : relativeTime(savedAt, now);
      return { text: unapplied ? `Saved ${when} · not live yet` : `Saved ${when}`, alert: false };
    }
  }
}

type MenuItem = { label: string; icon: IconType; onSelect?: () => void; href?: string; danger?: boolean; className?: string };

function MoreMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onMenuKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const entries = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const at = entries.indexOf(document.activeElement as HTMLElement);
    const next = e.key === 'ArrowDown' ? (at + 1) % entries.length : (at - 1 + entries.length) % entries.length;
    entries[next]?.focus();
  };

  const itemClass = (danger?: boolean, extra?: string) =>
    cn(
      'flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-surface focus-visible:bg-surface focus-visible:outline-none',
      danger ? 'text-accent' : 'text-ink',
      extra,
    );

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More actions"
        title="More actions"
        onClick={() => setOpen((v) => !v)}
        className={buttonClass('quiet', 'icon')}
      >
        <FiMoreHorizontal aria-hidden className="h-4 w-4" />
      </button>
      {open && (
        <div role="menu" aria-label="More actions" onKeyDown={onMenuKey} className="absolute right-0 top-full z-50 mt-1 w-56 rounded-md border border-border bg-elevated py-1 shadow-lg">
          {items.map((item) =>
            item.href ? (
              <a key={item.label} role="menuitem" href={item.href} target="_blank" rel="noopener" onClick={() => setOpen(false)} className={itemClass(item.danger, item.className)}>
                <item.icon aria-hidden className="h-4 w-4 shrink-0" />
                {item.label}
              </a>
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onSelect?.();
                }}
                className={itemClass(item.danger, item.className)}
              >
                <item.icon aria-hidden className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export function ArticleEditor(props: ArticleEditorProps) {
  const { id, role, siteUrl, settings } = props;
  const confirm = useConfirm();
  const prompt = usePrompt();
  const { doc, article, sync, savedAt, fieldErrors, slugIssue, unapplied, engine } = useArticleSync({
    id,
    initialDoc: props.initialDoc,
    rowDoc: props.rowDoc,
    initialState: props.initialState,
    unapplied: props.unapplied,
    autosaveDelayMs: settings.autosaveDelayMs,
  });

  const [editor, setEditor] = useState<Editor | null>(null);
  const [tab, setTab] = useState<Tab>('proofs');
  const [sheetOpen, setSheetOpen] = useState(false);
  const wide = useMediaQuery('(min-width: 80rem)');
  const [busy, setBusy] = useState<WorkflowIntent | 'save' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  // A refusal from the publishing gate; it lasts only while red marks remain.
  const [blockedNote, setBlockedNote] = useState<string | null>(null);
  const [serverChecks, setServerChecks] = useState<Check[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [localCopy, setLocalCopy] = useState<LocalCopy | null>(null);
  const [keptAside, setKeptAside] = useState(props.keptAside);
  const [slugFollows, setSlugFollows] = useState(
    () =>
      !props.initialState.publishedAt &&
      (props.initialDoc.slug === toSlug(props.initialDoc.title) || /^draft-[a-z0-9]+(?:-\d+)?$/.test(props.initialDoc.slug)),
  );
  const now = useNow(30_000);
  const subtitleRef = useRef<HTMLTextAreaElement>(null);
  const marginRef = useRef<HTMLElement>(null);
  const pending = useRef<(() => void) | null>(null);
  const [pendingTick, setPendingTick] = useState(0);

  const host = hostOf(siteUrl);
  const title = doc.title.trim() || 'Untitled';
  const publicBound = isPublicBound(article.status);

  // Edits this browser kept but the server never confirmed, from an earlier visit.
  useEffect(() => {
    const copy = readLocalCopy(id);
    if (copy && !sameDoc(copy.doc, props.initialDoc)) setLocalCopy(copy);
    else if (copy) forgetLocalCopy(id);
    // Only on opening the article.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Runs a reveal after the render that shows its target (a tab switch, the margin sheet opening).
  useEffect(() => {
    const run = pending.current;
    pending.current = null;
    if (run) window.requestAnimationFrame(run);
  }, [pendingTick]);
  const after = useCallback((run: () => void) => {
    pending.current = run;
    setPendingTick((n) => n + 1);
  }, []);

  // ---------------------------------------------------------------- checks

  const deferredDoc = useDeferredValue(doc);
  const checkContext = useMemo(
    () => ({
      policy: { requireCover: settings.requireCover, requireExcerpt: settings.requireExcerpt },
      publishedSlugs: new Set(props.publishedSlugs),
      categoryIds: new Set(props.categories.map((c) => c.id)),
    }),
    [settings.requireCover, settings.requireExcerpt, props.publishedSlugs, props.categories],
  );
  const slugTaken = !!slugIssue && slugIssue.slug === deferredDoc.slug && !slugProblem(deferredDoc.slug);
  const checks = useMemo(() => {
    const local = runChecks(deferredDoc, { ...checkContext, slugTaken, status: article.status });
    return [...local, ...serverChecks.filter((s) => !local.some((c) => c.id === s.id))];
  }, [deferredDoc, checkContext, slugTaken, article.status, serverChecks]);
  const errorCount = checks.filter((c) => c.severity === 'error').length;
  const warningCount = checks.length - errorCount;

  useEffect(() => {
    if (errorCount === 0) setBlockedNote(null);
  }, [errorCount]);

  const passageSignature = checks
    .map((c) => (c.target.kind === 'field' ? '' : `${c.target.kind}${c.target.index}${c.severity}`))
    .join('|');
  // Rebuilt only when the marked passages change, so the manuscript is not redecorated per keystroke.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const proofs = useMemo(() => proofTargets(checks), [passageSignature]);
  const metrics = useMemo(() => computeMetrics(deferredDoc.content, settings.readingSpeed), [deferredDoc.content, settings.readingSpeed]);

  // ---------------------------------------------------------------- navigation to marks and fields

  const openMargin = useCallback(() => {
    if (!wide) setSheetOpen(true);
  }, [wide]);

  const revealFieldByName = useCallback(
    (name: string) => {
      const home = FIELD_HOME[name] ?? 'details';
      if (home === 'manuscript') {
        setSheetOpen(false);
        after(() => revealField(`field-${name}`));
        return;
      }
      if (home !== 'publishing') setTab(home);
      openMargin();
      after(() => revealField(`field-${name}`));
    },
    [after, openMargin],
  );

  const jumpTo = useCallback(
    (check: Check) => {
      const target = check.target;
      if (target.kind === 'field') {
        revealFieldByName(target.field);
        return;
      }
      setSheetOpen(false);
      after(() => {
        if (editor) revealPassage(editor, target.kind, target.index);
      });
    },
    [after, editor, revealFieldByName],
  );

  const showProofs = useCallback(() => {
    setTab('proofs');
    openMargin();
  }, [openMargin]);

  /** A gutter mark was chosen: open the margin on its entry and light it. */
  const showProof = useCallback(
    (checkId: string) => {
      setTab('proofs');
      openMargin();
      after(() => revealField(`proof-${checkId}`));
    },
    [after, openMargin],
  );

  // ---------------------------------------------------------------- editing

  const onTitle = (value: string) => {
    const next = value.replace(/\s*\n+\s*/g, ' ');
    // A published address never moves just because the title changed.
    const follow = slugFollows && !article.publishedAt;
    engine.update((d) => {
      const slug = follow ? toSlug(next) : '';
      return { ...d, title: next, slug: slug || d.slug };
    });
  };

  const onSlug = (value: string) => {
    setSlugFollows(false);
    engine.update({ slug: value.toLowerCase().replace(/\s+/g, '-') });
  };

  const onContent = useCallback((html: string) => engine.update({ content: html }), [engine]);

  // ---------------------------------------------------------------- saving and workflow

  const blockedMessage = (action: string) =>
    `${errorCount} proof ${errorCount === 1 ? 'mark blocks' : 'marks block'} ${action}. Clear the red marks first.`;
  const GATED_ACTION: Partial<Record<WorkflowIntent, string>> = {
    publish: 'publishing',
    schedule: 'scheduling',
    approve: 'approval',
  };

  async function save() {
    setActionError(null);
    if (publicBound && errorCount > 0) {
      setBlockedNote(blockedMessage(article.status === 'published' ? 'updating the live article' : 'updating the scheduled article'));
      showProofs();
      return;
    }
    setBusy('save');
    const ok = await engine.save();
    setBusy(null);
    if (ok) {
      setAnnouncement(
        article.status === 'published'
          ? 'Updated. The live article now shows your edits.'
          : article.status === 'scheduled'
            ? 'Saved. The scheduled article includes your edits.'
            : 'Saved.',
      );
      return;
    }
    const first = Object.keys(findProblems(engine.current()))[0];
    if (first) revealFieldByName(first);
  }

  function confirmationFor(intent: WorkflowIntent) {
    switch (intent) {
      case 'publish':
        return {
          title: `Publish “${title}”?`,
          message: `It goes live at ${host}/writing/${doc.slug}${article.status === 'scheduled' ? ' now, instead of at its scheduled time' : ''}.`,
          confirmLabel: 'Publish',
        };
      case 'unpublish':
        return {
          title: `Unpublish “${title}”?`,
          message: 'It leaves the public site and returns to draft. Its address stops working until you publish it again.',
          confirmLabel: 'Unpublish',
          danger: true,
        };
      case 'archive':
        return {
          title: `Archive “${title}”?`,
          message: 'It leaves the public site but is kept, with its history, for restoring later.',
          confirmLabel: 'Archive',
          danger: true,
        };
      case 'unschedule':
        return {
          title: `Unschedule “${title}”?`,
          message: `It returns to draft and will not go live${article.scheduledFor ? ` on ${formatDateTime(article.scheduledFor)}` : ''}.`,
          confirmLabel: 'Unschedule',
        };
      default:
        return null;
    }
  }

  async function runIntent(intent: WorkflowIntent, extra?: { scheduledFor?: string; note?: string }) {
    setActionError(null);
    if (GATED_INTENTS.includes(intent) && errorCount > 0) {
      setBlockedNote(blockedMessage(GATED_ACTION[intent] ?? INTENT_LABELS[intent].toLowerCase()));
      showProofs();
      return;
    }
    const question = confirmationFor(intent);
    if (question && !(await confirm(question))) return;

    setBusy(intent);
    const result = await engine.transition(intent, extra);
    setBusy(null);
    if (result.ok) {
      setServerChecks([]);
      setAnnouncement(
        result.status === 'scheduled' && result.scheduledFor
          ? `Scheduled for ${formatDateTime(result.scheduledFor)}.`
          : `${STATUS_LABELS[result.status]}.`,
      );
      return;
    }
    if (result.reason === 'blocked') {
      setServerChecks(result.checks);
      setBlockedNote(result.message);
      showProofs();
    } else if (result.reason === 'invalid') {
      setActionError(result.message);
      const first = Object.keys(result.fieldErrors)[0];
      if (first) revealFieldByName(first);
    } else if (result.reason === 'error') {
      setActionError(result.message);
    }
  }

  async function preview() {
    const win = window.open('', '_blank');
    await engine.flush();
    const url = `/admin/preview?slug=${encodeURIComponent(engine.rowSlug())}`;
    if (win) {
      win.opener = null;
      win.location.href = url;
    } else {
      window.location.href = url;
    }
  }

  /** A thrown action call: the page is out of date, or the server could not be reached. */
  function unreachable(error: unknown, nothing: string) {
    if (isOutdatedPage(error)) {
      engine.markOutdated();
      return `${nothing}: this page is out of date. Reload it and try again.`;
    }
    return `The Studio could not reach the server, so ${nothing.toLowerCase()}. Try again.`;
  }

  async function duplicate() {
    await engine.flush();
    try {
      await duplicateArticleAction(id);
    } catch (error) {
      // Success opens the copy by redirecting; the router acts on it only while it stays unhandled.
      if (isNavigation(error)) throw error;
      setActionError(unreachable(error, 'Nothing was duplicated'));
      openMargin();
    }
  }

  async function remove() {
    const slug = engine.rowSlug();
    const confirmation = await askToDelete(
      { confirm, prompt },
      { title, slug, status: article.status, everPublished: Boolean(article.publishedAt) },
    );
    if (confirmation === null) return;
    if (confirmation.trim() !== slug) {
      setActionError('The permalink you typed does not match, so nothing was deleted.');
      openMargin();
      return;
    }
    setActionError(null);
    engine.halt();
    let failure: string;
    let resume = true;
    try {
      // Success returns to the article list, by redirect, with a notice.
      const result = await deleteArticleAction(id, slug);
      if (!result?.error) {
        engine.abandon();
        return;
      }
      failure = result.error;
    } catch (error) {
      if (isNavigation(error)) {
        // The article is gone: drop this browser's copy of it, then let the router follow.
        engine.abandon();
        throw error;
      }
      // An outdated page stays halted until it is reloaded.
      resume = !isOutdatedPage(error);
      failure = unreachable(error, 'Nothing was deleted');
    }
    setActionError(failure);
    openMargin();
    if (resume) void engine.resume();
  }

  async function keepMine() {
    const ok = await engine.keepMine();
    if (ok) setAnnouncement('Saved over the newer version. That version is kept in History.');
  }

  function loadNewer() {
    engine.abandon();
    window.location.reload();
  }

  async function discardUnapplied() {
    const ok = await confirm({
      title: 'Discard edits that are not live?',
      message: 'The manuscript returns to the published version. The discarded edits are not kept.',
      confirmLabel: 'Discard edits',
      danger: true,
    });
    if (!ok) return;
    if (await engine.discardUnapplied()) setAnnouncement('Edits discarded. Showing the published version.');
    else setActionError('The Studio could not discard the edits. Try again.');
  }

  // Ctrl/Cmd+S keeps the work. For a live article that means saving aside, never going live.
  const saveShortcut = useRef<() => void>(() => undefined);
  useEffect(() => {
    saveShortcut.current = () => {
      if (publicBound) void engine.flush();
      else void save();
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveShortcut.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!engine.hasUnsaved()) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [engine]);

  // The margin sheet on narrower screens behaves as a dialog.
  useEffect(() => {
    if (wide || !sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      // A confirmation open above the sheet takes Escape for itself.
      if (e.key !== 'Escape' || document.querySelector('[role="dialog"][aria-modal="true"]:not(#article-margin)')) return;
      setSheetOpen(false);
    };
    document.addEventListener('keydown', onKey);
    marginRef.current?.querySelector<HTMLElement>('button, input, select, textarea')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [wide, sheetOpen]);

  // ---------------------------------------------------------------- derived view state

  const intents = useMemo(() => availableIntents(article.status, role), [article.status, role]);
  const canApply =
    unapplied || (sync.kind !== 'idle' && sync.kind !== 'conflict' && sync.kind !== 'gone' && sync.kind !== 'outdated');
  const primary: { kind: 'save'; label: string; disabled: boolean } | { kind: 'intent'; intent: WorkflowIntent; label: string } | null =
    article.status === 'published'
      ? { kind: 'save', label: 'Update', disabled: !canApply }
      : article.status === 'scheduled'
        ? { kind: 'save', label: 'Save changes', disabled: !canApply }
        : (() => {
            const intent: WorkflowIntent =
              article.status === 'archived' ? 'restore' : article.status === 'changes_requested' ? 'back_to_draft' : 'publish';
            return intents.includes(intent) ? { kind: 'intent' as const, intent, label: INTENT_LABELS[intent] } : null;
          })();
  const marginIntents = intents.filter((i) => !(primary?.kind === 'intent' && primary.intent === i));
  const line = syncLine(sync, savedAt, unapplied, now);
  const liveSlug = article.status === 'published' ? article.slug : null;
  const titleProof = proofOf(checks, 'title');
  const bodyProof = proofOf(checks, 'content');
  const slugError = fieldErrors.slug ?? (slugIssue && slugIssue.slug === doc.slug ? slugIssue.message : undefined);

  const menu: MenuItem[] = [
    { label: 'Preview', icon: FiEye, onSelect: preview, className: 'sm:hidden' },
    ...(!publicBound ? [{ label: 'Save now', icon: FiSave, onSelect: save, className: 'sm:hidden' }] : []),
    ...(liveSlug ? [{ label: 'View live article', icon: FiExternalLink, href: `/writing/${liveSlug}` }] : []),
    { label: 'Duplicate', icon: FiCopy, onSelect: duplicate },
    ...(can(role, 'content.delete') ? [{ label: 'Delete…', icon: FiTrash2, onSelect: remove, danger: true }] : []),
  ];

  const onTabKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const at = TABS.findIndex((t) => t.id === tab);
    let next = at;
    if (e.key === 'ArrowRight') next = (at + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (at - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  };

  const sheet = !wide && sheetOpen;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-bg px-3 sm:px-4">
        <Link href="/admin/articles" aria-label="All articles" title="All articles" className={buttonClass('quiet', 'icon')}>
          <FiArrowLeft aria-hidden className="h-4 w-4" />
        </Link>
        <StatusChip status={article.status} className="hidden sm:inline-flex" />
        <p className={cn('min-w-0 truncate font-mono text-eyebrow', line.alert ? 'text-accent' : 'text-ink-muted')} title={line.text}>
          {line.text}
        </p>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {!wide && (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-expanded={sheetOpen}
              aria-controls="article-margin"
              aria-label={`Margin${errorCount ? `, ${errorCount} blocking` : warningCount ? `, ${warningCount} ${warningCount === 1 ? 'suggestion' : 'suggestions'}` : ''}`}
              className={buttonClass('secondary', 'md', 'px-2.5')}
            >
              <FiSidebar aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">Margin</span>
              <ProofMarks errors={errorCount} warnings={errorCount ? 0 : warningCount} showClear={false} />
            </button>
          )}
          <button type="button" onClick={preview} className={buttonClass('quiet', 'md', 'hidden sm:inline-flex')}>
            <FiEye aria-hidden className="h-4 w-4" />
            Preview
          </button>
          {!publicBound && (
            <button
              type="button"
              onClick={() => busy === null && void save()}
              aria-disabled={busy !== null || undefined}
              className={buttonClass('secondary', 'md', 'hidden sm:inline-flex')}
            >
              {busy === 'save' ? 'Saving…' : 'Save'}
            </button>
          )}
          {primary && (
            <button
              type="button"
              onClick={() => {
                if (busy !== null) return;
                void (primary.kind === 'save' ? save() : runIntent(primary.intent));
              }}
              // Unavailable while another action runs, without dropping keyboard focus.
              disabled={primary.kind === 'save' && primary.disabled}
              aria-disabled={busy !== null || undefined}
              aria-busy={busy !== null && (busy === 'save' ? primary.kind === 'save' : primary.kind === 'intent' && busy === primary.intent)}
              // While a conflict is open, the notice's Keep mine is the single red action.
              className={buttonClass(sync.kind === 'conflict' ? 'secondary' : 'primary', 'md')}
            >
              {busy !== null && (busy === 'save' ? primary.kind === 'save' : primary.kind === 'intent' && busy === primary.intent)
                ? 'Working…'
                : primary.label}
            </button>
          )}
          <MoreMenu items={menu} />
        </div>
      </header>

      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="manuscript min-w-0 pb-24 pl-9 pr-5 sm:px-10">
          <div className="mx-auto w-full max-w-[44rem] pt-8">
            <div className="space-y-3 empty:hidden">
              {sync.kind === 'conflict' && (
                <Notice tone="error">
                  <p className="font-medium">This article was saved somewhere else {now === null ? '' : relativeTime(sync.updatedAt, now)}.</p>
                  <p className="mt-0.5 text-ink-secondary">
                    Your edits are still here but not saved. Keep yours to save over that version, which stays in History, or load
                    the newer version and lose these edits.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button type="button" onClick={keepMine} className={buttonClass('primary', 'sm')}>
                      Keep mine
                    </button>
                    <button type="button" onClick={loadNewer} className={buttonClass('secondary', 'sm')}>
                      Load the newer version
                    </button>
                  </div>
                </Notice>
              )}
              {sync.kind === 'signed-out' && (
                <Notice tone="error">
                  <p className="font-medium">Your session has ended, so nothing is being saved.</p>
                  <p className="mt-0.5 text-ink-secondary">
                    Your work is safe here and in this browser.{' '}
                    <a href="/admin/login" target="_blank" rel="noopener" className="text-ink underline underline-offset-2">
                      Sign in again in a new tab
                    </a>
                    , then come back and try again.
                  </p>
                  <button type="button" onClick={() => void engine.resume()} className={buttonClass('secondary', 'sm', 'mt-2.5')}>
                    Try again
                  </button>
                </Notice>
              )}
              {sync.kind === 'outdated' && (
                <Notice tone="error">
                  <p className="font-medium">This page is out of date, so nothing is being saved.</p>
                  <p className="mt-0.5 text-ink-secondary">
                    The Studio was updated after you opened this article. Reload to carry on; edits made here are kept in this
                    browser and offered back when the article reopens.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      engine.allowLeave();
                      window.location.reload();
                    }}
                    className={buttonClass('secondary', 'sm', 'mt-2.5')}
                  >
                    Reload page
                  </button>
                </Notice>
              )}
              {sync.kind === 'gone' && (
                <Notice tone="error">
                  <p className="font-medium">This article was deleted somewhere else.</p>
                  <p className="mt-0.5 text-ink-secondary">
                    Copy anything you want to keep; it can no longer be saved.{' '}
                    <Link href="/admin/articles" className="text-ink underline underline-offset-2">
                      Back to articles
                    </Link>
                  </p>
                </Notice>
              )}
              {localCopy && (
                <Notice tone="info">
                  <p>
                    This browser kept edits from {formatDateTime(new Date(localCopy.at))} that never reached the server.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        engine.update(localCopy.doc);
                        setLocalCopy(null);
                      }}
                      className={buttonClass('secondary', 'sm')}
                    >
                      Restore them
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        forgetLocalCopy(id);
                        setLocalCopy(null);
                      }}
                      className={buttonClass('quiet', 'sm')}
                    >
                      Discard
                    </button>
                  </div>
                </Notice>
              )}
              {keptAside && (
                <Notice tone="info">
                  <p>Edits from {formatDateTime(keptAside.savedAt)} were set aside and never applied.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        engine.update(keptAside.doc);
                        if (!publicBound) void discardBufferAction(id);
                        setKeptAside(null);
                      }}
                      className={buttonClass('secondary', 'sm')}
                    >
                      Restore them
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        // Once this session saves aside, the buffer holds the owner's new edits instead.
                        if (!unapplied) void discardBufferAction(id);
                        setKeptAside(null);
                      }}
                      className={buttonClass('quiet', 'sm')}
                    >
                      Discard
                    </button>
                  </div>
                </Notice>
              )}
              {unapplied && (
                <Notice tone="info">
                  <p>
                    {article.status === 'published'
                      ? 'Your edits are saved but not live yet. Update to publish them.'
                      : 'Your edits are saved aside. Save changes to include them when the article goes live.'}
                  </p>
                  <button type="button" onClick={discardUnapplied} className={buttonClass('quiet', 'sm', 'mt-1.5 -ml-2.5')}>
                    Discard edits
                  </button>
                </Notice>
              )}
              {article.status === 'changes_requested' && (
                <Notice tone="info">
                  <p className="font-medium">Changes requested</p>
                  {article.reviewNote && <p className="mt-0.5 whitespace-pre-line text-ink-secondary">“{article.reviewNote}”</p>}
                  <p className="mt-0.5 text-ink-secondary">Make the changes, then return it to draft and submit it again.</p>
                </Notice>
              )}
              {article.status === 'in_review' && (
                <Notice tone="info">In review. Approve it or request changes from the margin.</Notice>
              )}
            </div>

            <div className="proof-anchor mt-6 font-display text-[2.25rem] leading-[1.08] sm:text-[2.75rem]">
              {titleProof && <GutterMark proof={titleProof} onSelect={showProof} />}
              <label htmlFor="field-title" className="sr-only">
                Title
              </label>
              <AutoGrowTextarea
                id="field-title"
                value={doc.title}
                placeholder="Title"
                onChange={(e) => onTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    subtitleRef.current?.focus();
                  }
                }}
                aria-invalid={fieldErrors.title ? true : undefined}
                aria-describedby={fieldErrors.title ? 'field-title-error' : undefined}
                className="bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
              />
            </div>
            {fieldErrors.title && (
              <p id="field-title-error" className="mt-1 text-xs text-accent">
                {fieldErrors.title}
              </p>
            )}
            <label htmlFor="field-subtitle" className="sr-only">
              Subtitle
            </label>
            <AutoGrowTextarea
              id="field-subtitle"
              ref={subtitleRef}
              value={doc.subtitle}
              placeholder="Subtitle (optional)"
              onChange={(e) => engine.update({ subtitle: e.target.value.replace(/\s*\n+\s*/g, ' ') })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  editor?.commands.focus('start');
                }
              }}
              aria-invalid={fieldErrors.subtitle ? true : undefined}
              className="mt-3 bg-transparent font-display text-[1.375rem] leading-snug text-ink-secondary placeholder:text-ink-muted focus:outline-none"
            />
            {fieldErrors.subtitle && <p className="mt-1 text-xs text-accent">{fieldErrors.subtitle}</p>}
            <p className="mt-4 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              {CONTENT_TYPE_LABELS[doc.contentType]} · {metrics.readingTime} min read
            </p>

            <ManuscriptEditor
              value={doc.content}
              onChange={onContent}
              mediaItems={props.media}
              proofs={proofs}
              bodyProof={bodyProof}
              onProofSelect={showProof}
              onReady={setEditor}
              toolbarClassName="top-14 mt-6"
            />

            <p className="mt-6 border-t border-border pt-3 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
              {metrics.words.toLocaleString('en-GB')} words · {metrics.readingTime} min · {metrics.headings} headings · {metrics.images}{' '}
              {metrics.images === 1 ? 'image' : 'images'} · {metrics.codeBlocks} code · {metrics.characters.toLocaleString('en-GB')} characters
            </p>
          </div>
        </div>

        {sheet && <div aria-hidden className="fixed inset-0 z-40 bg-black/50" onClick={() => setSheetOpen(false)} />}
        <aside
          id="article-margin"
          ref={marginRef}
          aria-label="Margin"
          role={sheet ? 'dialog' : undefined}
          aria-modal={sheet ? true : undefined}
          className={cn(
            'bg-bg xl:sticky xl:top-14 xl:block xl:h-[calc(100dvh-3.5rem)] xl:overflow-y-auto xl:border-l xl:border-border',
            sheet ? 'fixed inset-y-0 right-0 z-50 block w-full max-w-md overflow-y-auto border-l border-border shadow-xl' : 'hidden',
          )}
        >
          {sheet && (
            <div className="flex h-14 items-center justify-between border-b border-border px-5">
              <span className="text-sm font-semibold text-ink">Margin</span>
              <button type="button" onClick={() => setSheetOpen(false)} aria-label="Close the margin" className={buttonClass('quiet', 'icon-sm')}>
                <FiX aria-hidden className="h-4 w-4" />
              </button>
            </div>
          )}

          <PublishingBlock
            article={article}
            slug={doc.slug}
            liveSlug={liveSlug}
            onSlugChange={onSlug}
            slugError={slugError}
            slugFollows={slugFollows && !article.publishedAt}
            siteUrl={siteUrl}
            redirects={props.redirects}
            intents={marginIntents}
            busy={busy}
            onIntent={runIntent}
            errors={{ scheduledFor: fieldErrors.scheduledFor, note: fieldErrors.note }}
            actionError={actionError ?? blockedNote}
          />

          <div role="tablist" aria-label="Margin sections" onKeyDown={onTabKey} className="flex border-b border-border px-3">
            {TABS.map((t) => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                className={cn(
                  '-mb-px flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-2 text-sm transition-colors',
                  tab === t.id ? 'border-accent text-ink' : 'border-transparent text-ink-secondary hover:text-ink',
                )}
              >
                {t.label}
                {t.id === 'proofs' && <ProofMarks errors={errorCount} warnings={errorCount ? 0 : warningCount} showClear={false} />}
                {t.id === 'references' && doc.references.length > 0 && (
                  <span className="font-mono text-eyebrow tabular-nums text-ink-muted">{doc.references.length}</span>
                )}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="px-5 py-5 focus-visible:outline-none">
            {tab === 'proofs' && <ProofsPanel checks={checks} onJump={jumpTo} />}
            {tab === 'details' && (
              <DetailsPanel
                doc={doc}
                update={engine.update}
                errors={fieldErrors}
                categories={props.categories}
                series={props.series}
                media={props.media}
                tagSuggestions={props.tagSuggestions}
              />
            )}
            {tab === 'seo' && <SeoPanel doc={doc} update={engine.update} errors={fieldErrors} media={props.media} siteUrl={siteUrl} />}
            {tab === 'references' && <ReferencesPanel doc={doc} update={engine.update} errors={fieldErrors} />}
            {tab === 'history' && (
              <HistoryPanel
                id={id}
                version={article.version}
                savedAt={article.savedAt}
                current={doc}
                initialRevisions={props.revisions}
                initialActivity={props.activity}
                onRestore={engine.restore}
              />
            )}
          </div>
        </aside>
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
