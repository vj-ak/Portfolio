'use client';

import { useEffect, useState } from 'react';
import { FiArrowLeft, FiMinus, FiPlus } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import type { ArticleDoc, PostSnapshot } from '@/lib/post-types';
import { describeActivityAction } from '@/lib/studio/activity';
import { diffBlocks, type DiffOp } from '@/lib/studio/diff';
import { blockTexts } from '@/lib/studio/html';
import type { ArticleActivityItem, RestoreResult, RevisionItem } from '@/lib/studio/editor-types';
import { useConfirm } from '@/components/admin/ConfirmDialog';
import { buttonClass, formatDateTime, labelText, relativeTime } from '@/components/studio/ui';
import { getRevisionAction, loadHistoryAction } from '@/app/admin/(dashboard)/articles/actions';

type Selected =
  | { id: number; state: 'loading' }
  | { id: number; state: 'error'; message: string }
  | { id: number; state: 'ready'; snapshot: PostSnapshot; version: number | null; label: string; createdAt: string };

function versionName(version: number | null): string {
  return version ? `Version ${version}` : 'Earlier copy';
}

export function HistoryPanel({
  id,
  version,
  savedAt,
  current,
  initialRevisions,
  initialActivity,
  onRestore,
}: {
  id: number;
  version: number;
  savedAt: string;
  current: ArticleDoc;
  initialRevisions: RevisionItem[];
  initialActivity: ArticleActivityItem[];
  onRestore: (revisionId: number) => Promise<RestoreResult>;
}) {
  const confirm = useConfirm();
  const [revisions, setRevisions] = useState(initialRevisions);
  const [activity, setActivity] = useState(initialActivity);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  // Fresh lists whenever the article moves on to a new version while History is open.
  useEffect(() => {
    let cancelled = false;
    loadHistoryAction(id)
      .then((result) => {
        if (cancelled || !result.ok) return;
        setRevisions(result.revisions);
        setActivity(result.activity);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [id, version]);

  async function open(revision: RevisionItem) {
    setRestoreError(null);
    setSelected({ id: revision.id, state: 'loading' });
    try {
      const result = await getRevisionAction(id, revision.id);
      setSelected(
        result.ok
          ? { id: revision.id, state: 'ready', snapshot: result.snapshot, version: result.version, label: result.label, createdAt: result.createdAt }
          : { id: revision.id, state: 'error', message: result.message },
      );
    } catch {
      setSelected({ id: revision.id, state: 'error', message: 'The Studio could not reach the server. Try again.' });
    }
  }

  async function restore(sel: Extract<Selected, { state: 'ready' }>) {
    const ok = await confirm({
      title: `Restore ${versionName(sel.version).toLowerCase()}?`,
      message:
        'The text and details go back to how they were. The current version is kept in history first, so this can be undone.',
      confirmLabel: 'Restore',
    });
    if (!ok) return;
    setRestoring(true);
    const result = await onRestore(sel.id);
    setRestoring(false);
    if (result.ok) setSelected(null);
    else setRestoreError(result.message);
  }

  if (selected) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => setSelected(null)} className={buttonClass('quiet', 'sm', '-ml-2.5')}>
          <FiArrowLeft aria-hidden className="h-4 w-4" />
          All versions
        </button>
        {selected.state === 'loading' && <p className="text-sm text-ink-muted">Opening this version…</p>}
        {selected.state === 'error' && (
          <p role="alert" className="text-sm text-accent">
            {selected.message}
          </p>
        )}
        {selected.state === 'ready' && (
          <Comparison
            selected={selected}
            current={current}
            restoring={restoring}
            error={restoreError}
            onRestore={() => restore(selected)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section aria-labelledby="versions-title">
        <h3 id="versions-title" className={labelText}>
          Versions
        </h3>
        <ol className="mt-2 border-t border-border">
          <li className="flex items-baseline justify-between gap-3 border-b border-border px-1 py-2.5">
            <span className="text-sm text-ink">
              <span className="font-mono text-xs">{versionName(version)}</span> · Current
            </span>
            <span className="shrink-0 text-xs text-ink-muted">{relativeTime(savedAt)}</span>
          </li>
          {revisions.map((r) => (
            <li key={r.id} className="border-b border-border">
              <button
                type="button"
                onClick={() => open(r)}
                className="flex w-full items-baseline justify-between gap-3 px-1 py-2.5 text-left transition-colors hover:bg-surface focus-visible:bg-surface"
              >
                <span className="min-w-0 text-sm text-ink-secondary">
                  <span className="font-mono text-xs text-ink">{versionName(r.version)}</span> · {r.label}
                  {r.actor && <span className="text-ink-muted"> · {r.actor}</span>}
                </span>
                <span className="shrink-0 text-xs text-ink-muted" title={formatDateTime(r.createdAt)}>
                  {relativeTime(r.createdAt)}
                </span>
              </button>
            </li>
          ))}
        </ol>
        {revisions.length === 0 && (
          <p className="mt-2 text-sm text-ink-muted">
            Saving, publishing and other changes keep earlier versions here.
          </p>
        )}
      </section>

      <section aria-labelledby="article-activity-title">
        <h3 id="article-activity-title" className={labelText}>
          Activity
        </h3>
        {activity.length ? (
          <ol className="mt-2 border-t border-border">
            {activity.map((a) => (
              <li key={a.id} className="border-b border-border px-1 py-2.5">
                <p className="text-sm text-ink">
                  {describeActivityAction(a.action)}
                  {a.actor && <span className="text-ink-muted"> · {a.actor}</span>}
                </p>
                {a.detail && <p className="mt-0.5 text-xs text-ink-secondary [overflow-wrap:anywhere]">{a.detail}</p>}
                <p className="mt-0.5 font-mono text-eyebrow text-ink-muted">{formatDateTime(a.createdAt)}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">Nothing recorded yet.</p>
        )}
      </section>
    </div>
  );
}

type Row = { kind: 'op'; op: DiffOp } | { kind: 'gap'; count: number };

// Details a restore brings back beyond the text compared above, in the margin's own words.
const OTHER_DETAILS = {
  image: 'cover image',
  tags: 'tags',
  categoryId: 'category',
  seriesId: 'series',
  seriesPosition: 'series part',
  contentType: 'content type',
  difficulty: 'level',
  language: 'language',
  pinned: 'featured',
  references: 'references',
  seoTitle: 'SEO title',
  seoDescription: 'meta description',
  focusKeyword: 'focus keyword',
  secondaryKeywords: 'related keywords',
  canonicalUrl: 'canonical URL',
  noIndex: 'search indexing',
  noFollow: 'link following',
  ogTitle: 'social title',
  ogDescription: 'social description',
  ogImage: 'social image',
  twitterCard: 'card style',
} as const satisfies Partial<Record<keyof ArticleDoc, string>>;

/** Keeps one unchanged block of context on each side of a change and folds the rest. */
function foldUnchanged(ops: DiffOp[]): Row[] {
  const changed = (op: DiffOp | undefined) => op !== undefined && op.type !== 'same';
  const rows: Row[] = [];
  let gap = 0;
  ops.forEach((op, i) => {
    if (changed(op) || changed(ops[i - 1]) || changed(ops[i + 1])) {
      if (gap) rows.push({ kind: 'gap', count: gap });
      gap = 0;
      rows.push({ kind: 'op', op });
    } else {
      gap += 1;
    }
  });
  if (gap) rows.push({ kind: 'gap', count: gap });
  return rows;
}

function Comparison({
  selected,
  current,
  restoring,
  error,
  onRestore,
}: {
  selected: Extract<Selected, { state: 'ready' }>;
  current: ArticleDoc;
  restoring: boolean;
  error: string | null;
  onRestore: () => void;
}) {
  const before = selected.snapshot;
  const fields: [string, string, string][] = (
    [
      ['Title', before.title, current.title],
      ['Subtitle', before.subtitle, current.subtitle],
      ['Permalink', before.slug, current.slug],
      ['Excerpt', before.excerpt, current.excerpt],
    ] as [string, string, string][]
  ).filter(([, a, b]) => a !== b);
  const ops = diffBlocks(blockTexts(before.content), blockTexts(current.content));
  const added = ops.filter((o) => o.type === 'added').length;
  const removed = ops.filter((o) => o.type === 'removed').length;
  const rows = foldUnchanged(ops);
  const otherChanges = (Object.keys(OTHER_DETAILS) as (keyof typeof OTHER_DETAILS)[]).filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(current[key]),
  );

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-ink">
          {versionName(selected.version)} · {selected.label}
        </h3>
        <p className="mt-0.5 text-xs text-ink-muted">{formatDateTime(selected.createdAt)}</p>
      </div>

      <p className="text-sm text-ink-secondary">
        {added || removed
          ? `Since this version, the body gained ${added} ${added === 1 ? 'block' : 'blocks'} and lost ${removed}.`
          : 'The body text is the same as now.'}
      </p>

      {fields.length > 0 && (
        <dl className="space-y-2 border-t border-border pt-3 text-sm">
          {fields.map(([name, was, now]) => (
            <div key={name}>
              <dt className={labelText}>{name}</dt>
              <dd className="mt-0.5 text-ink-secondary [overflow-wrap:anywhere]">
                <span className="line-through decoration-accent/70">{was || 'Empty'}</span>
                <span className="text-ink-muted"> → </span>
                <span className="text-ink">{now || 'Empty'}</span>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {otherChanges.length > 0 && (
        <p className="text-sm text-ink-secondary">
          Restoring also returns {otherChanges.length === 1 ? 'this detail to how it was' : 'these details to how they were'}:{' '}
          <span className="text-ink">{otherChanges.map((key) => OTHER_DETAILS[key]).join(', ')}</span>.
        </p>
      )}

      {(added > 0 || removed > 0) && (
        <ol aria-label="Changes to the body since this version" className="space-y-1 border-t border-border pt-3">
          {rows.map((row, i) =>
            row.kind === 'gap' ? (
              <li key={i} className="py-0.5 font-mono text-eyebrow text-ink-muted">
                {row.count} unchanged {row.count === 1 ? 'block' : 'blocks'}
              </li>
            ) : (
              <li
                key={i}
                className={cn(
                  'flex gap-2 text-[0.8125rem] leading-snug',
                  row.op.type === 'same' && 'text-ink-muted',
                  row.op.type === 'removed' && 'text-ink-secondary',
                  row.op.type === 'added' && 'text-ink',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm',
                    row.op.type === 'added' && 'border border-ink text-ink',
                    row.op.type === 'removed' && 'border border-accent text-accent',
                  )}
                >
                  {row.op.type === 'added' && <FiPlus className="h-3 w-3" />}
                  {row.op.type === 'removed' && <FiMinus className="h-3 w-3" />}
                </span>
                <span className={cn('min-w-0 [overflow-wrap:anywhere]', row.op.type === 'removed' && 'line-through decoration-accent/60', row.op.type === 'same' && 'line-clamp-2')}>
                  <span className="sr-only">{row.op.type === 'added' ? 'Added since: ' : row.op.type === 'removed' ? 'Only in this version: ' : 'Unchanged: '}</span>
                  {row.op.text}
                </span>
              </li>
            ),
          )}
        </ol>
      )}

      {error && (
        <p role="alert" className="text-sm text-accent">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={() => !restoring && onRestore()}
        aria-disabled={restoring || undefined}
        className={buttonClass('secondary', 'md', 'w-full')}
      >
        {restoring ? 'Restoring…' : 'Restore this version'}
      </button>
    </div>
  );
}
