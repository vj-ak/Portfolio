'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import type { ArticleState } from '@/lib/studio/editor-types';
import { INTENT_LABELS, type WorkflowIntent } from '@/lib/studio/workflow';
import { Field, StatusChip, buttonClass, formatDate, formatDateTime, inputClass } from '@/components/studio/ui';
import { describedBy } from './fields';
import { hostOf } from './MarginPanels';

const DANGER: readonly WorkflowIntent[] = ['unpublish', 'archive'];

function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function tomorrowAtNine(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return toLocalInput(d);
}

export function PublishingBlock({
  article,
  slug,
  liveSlug,
  onSlugChange,
  slugError,
  slugFollows,
  siteUrl,
  redirects,
  intents,
  busy,
  onIntent,
  errors,
  actionError,
}: {
  article: ArticleState;
  slug: string;
  /** The slug the public article answers at right now, when it is published. */
  liveSlug: string | null;
  onSlugChange: (slug: string) => void;
  slugError?: string;
  slugFollows: boolean;
  siteUrl: string;
  redirects: string[];
  intents: WorkflowIntent[];
  busy: WorkflowIntent | 'save' | null;
  onIntent: (intent: WorkflowIntent, extra?: { scheduledFor?: string; note?: string }) => void;
  errors: { scheduledFor?: string; note?: string };
  actionError: string | null;
}) {
  const [when, setWhen] = useState('');
  const [minWhen, setMinWhen] = useState<string | undefined>(undefined);
  const [zone, setZone] = useState('');
  const [note, setNote] = useState('');

  // Times depend on the owner's clock and zone, so they are read after hydration.
  useEffect(() => {
    setWhen((w) => w || tomorrowAtNine());
    setMinWhen(toLocalInput(new Date(Date.now() + 5 * 60_000)));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  const canSchedule = intents.includes('schedule');
  const canRequestChanges = intents.includes('request_changes');
  const buttons = intents.filter((i) => i !== 'schedule' && i !== 'request_changes');
  const host = hostOf(siteUrl);
  const movingLiveAddress = liveSlug !== null && slug !== liveSlug && !slugError;

  return (
    <section aria-labelledby="publishing-title" className="space-y-4 border-b border-border px-5 py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="publishing-title" className="text-sm font-semibold text-ink">
          Publishing
        </h2>
        <StatusChip status={article.status} />
      </div>

      {(article.publishedAt || article.scheduledFor) && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {article.scheduledFor && article.status === 'scheduled' && (
            <>
              <dt className="text-ink-muted">Goes live</dt>
              <dd className="flex items-center gap-1.5 text-ink">
                <span aria-hidden className="h-2 w-2 rounded-full border border-[var(--color-night)] bg-foil" />
                {formatDateTime(article.scheduledFor)}
              </dd>
            </>
          )}
          {article.publishedAt && (
            <>
              <dt className="text-ink-muted">First published</dt>
              <dd className="text-ink">{formatDate(article.publishedAt)}</dd>
            </>
          )}
        </dl>
      )}

      <Field
        id="field-slug"
        label="Permalink"
        error={slugError}
        hint={
          movingLiveAddress
            ? `When you update, /writing/${liveSlug} will redirect here.`
            : slugFollows
              ? 'Follows the title until you edit it.'
              : `${host}/writing/${slug}`
        }
      >
        <div
          data-field
          className={cn(
            'flex items-center rounded-md border bg-elevated transition-colors focus-within:border-accent focus-within:ring-1 focus-within:ring-accent',
            slugError ? 'border-accent' : 'border-border hover:border-ink-muted/70',
          )}
        >
          <span aria-hidden className="select-none pl-3 font-mono text-xs text-ink-muted">
            /writing/
          </span>
          <input
            id="field-slug"
            value={slug}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            onChange={(e) => onSlugChange(e.target.value)}
            aria-invalid={slugError ? true : undefined}
            aria-describedby={describedBy('field-slug', slugError, true)}
            className="h-9 min-w-0 flex-1 bg-transparent pl-0.5 pr-3 font-mono text-[0.8125rem] text-ink focus:outline-none"
          />
        </div>
      </Field>
      {redirects.length > 0 && (
        <p className="-mt-2 text-xs text-ink-muted [overflow-wrap:anywhere]">
          Old {redirects.length === 1 ? 'address that redirects' : 'addresses that redirect'} here:{' '}
          {redirects.map((r) => `/writing/${r}`).join(', ')}
        </p>
      )}

      {actionError && (
        <p role="alert" className="rounded-md border border-accent/50 px-3 py-2 text-sm text-ink">
          {actionError}
        </p>
      )}

      {canRequestChanges && (
        <Field id="field-note" label="Review note" hint="Required to request changes; shown to the writer." error={errors.note}>
          <textarea
            id="field-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={describedBy('field-note', errors.note, true)}
            className={cn(inputClass, 'resize-y')}
          />
          <button
            type="button"
            aria-disabled={busy !== null || undefined}
            onClick={() => busy === null && onIntent('request_changes', { note })}
            className={buttonClass('secondary', 'sm', 'mt-2')}
          >
            {busy === 'request_changes' ? 'Sending…' : 'Request changes'}
          </button>
        </Field>
      )}

      {canSchedule && (
        <Field id="field-scheduledFor" label="Schedule for" hint={zone ? `Your time zone: ${zone}` : undefined} error={errors.scheduledFor}>
          <div className="flex gap-2">
            <input
              id="field-scheduledFor"
              type="datetime-local"
              value={when}
              min={minWhen}
              onChange={(e) => setWhen(e.target.value)}
              aria-invalid={errors.scheduledFor ? true : undefined}
              aria-describedby={describedBy('field-scheduledFor', errors.scheduledFor, !!zone)}
              className={cn(inputClass, 'h-9 min-w-0 py-0')}
            />
            <button
              type="button"
              disabled={!when}
              aria-disabled={busy !== null || undefined}
              onClick={() => {
                if (busy !== null) return;
                const date = new Date(when);
                if (!Number.isNaN(date.getTime())) onIntent('schedule', { scheduledFor: date.toISOString() });
              }}
              className={buttonClass('secondary', 'md')}
            >
              {busy === 'schedule' ? 'Scheduling…' : 'Schedule'}
            </button>
          </div>
        </Field>
      )}

      {buttons.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {buttons.map((intent) => (
            <button
              key={intent}
              type="button"
              aria-disabled={busy !== null || undefined}
              onClick={() => busy === null && onIntent(intent)}
              className={buttonClass(DANGER.includes(intent) ? 'danger' : 'secondary', 'sm')}
            >
              {busy === intent
                ? 'Working…'
                : intent === 'publish' && article.status === 'scheduled'
                  ? 'Publish now'
                  : INTENT_LABELS[intent]}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
