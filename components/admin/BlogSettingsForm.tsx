'use client';

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { Field, Notice, Section, buttonClass, inputClass, selectClass } from '@/components/studio/ui';
import { CONTENT_TYPE_HINTS, CONTENT_TYPE_LABELS } from '@/lib/studio/content-types';
import { contentTypes, type ContentType } from '@/lib/studio/enums';
import type { BlogSettings } from '@/lib/settings-types';
import { cn } from '@/lib/utils';

export type BlogSettingsField =
  | 'readingSpeed'
  | 'defaultContentType'
  | 'defaultCategoryId'
  | 'autosaveDelayMs'
  | 'revisionLimit'
  | 'pageSize';

export type BlogSettingsActionState =
  | { ok: true; message: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<BlogSettingsField, string>> }
  | null;

export type BlogCategoryOption = { id: number; name: string; depth: number; isActive: boolean };

// The editor's autosave pauses on offer; the server accepts the same list.
const AUTOSAVE_CHOICES = [1000, 1500, 2000, 3000];

const FIELD_ORDER: BlogSettingsField[] = [
  'defaultContentType',
  'defaultCategoryId',
  'readingSpeed',
  'autosaveDelayMs',
  'revisionLimit',
  'pageSize',
];

function seconds(ms: number): string {
  const s = ms / 1000;
  return `${s} ${s === 1 ? 'second' : 'seconds'}`;
}

function CheckRow({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: 'requireCover' | 'requireExcerpt';
  label: string;
  hint: string;
  defaultChecked: boolean;
}) {
  const id = `blog-${name}`;
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        aria-describedby={`${id}-hint`}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-sm"
      />
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-sm text-ink">
          {label}
        </label>
        <p id={`${id}-hint`} className="mt-0.5 text-xs text-ink-muted">
          {hint}
        </p>
      </div>
    </div>
  );
}

export function BlogSettingsForm({
  action,
  initial,
  categories,
  missingDefaultCategory,
}: {
  action: (state: BlogSettingsActionState, formData: FormData) => Promise<BlogSettingsActionState>;
  initial: BlogSettings;
  categories: BlogCategoryOption[];
  missingDefaultCategory: boolean;
}) {
  const [state, dispatch, pending] = useActionState<BlogSettingsActionState, FormData>(action, null);
  const [dirty, setDirty] = useState(false);
  const [contentType, setContentType] = useState<ContentType>(initial.defaultContentType);
  const formRef = useRef<HTMLFormElement>(null);
  const handled = useRef<BlogSettingsActionState>(null);

  useEffect(() => {
    if (!state || handled.current === state) return;
    handled.current = state;
    if (state.ok) {
      setDirty(false);
      return;
    }
    const firstInvalid = FIELD_ORDER.find((field) => state.fieldErrors?.[field]);
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }, [state]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const field = (name: BlogSettingsField) => ({
    id: `blog-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `blog-${name}-error` : `blog-${name}-hint`,
  });
  const autosaveChoices = AUTOSAVE_CHOICES.includes(initial.autosaveDelayMs)
    ? AUTOSAVE_CHOICES
    : [...AUTOSAVE_CHOICES, initial.autosaveDelayMs].sort((a, b) => a - b);
  const savedMessage = state?.ok && !dirty && !pending ? state.message : '';
  const status = pending ? 'Saving…' : dirty ? 'Unsaved changes' : savedMessage;

  return (
    <form ref={formRef} onSubmit={submit} onChange={() => setDirty(true)} noValidate className="max-w-2xl space-y-10">
      {state && !state.ok && <Notice tone="error">{state.error}</Notice>}

      <Section id="blog-new" title="New articles">
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field
            id="blog-defaultContentType"
            label="Default content type"
            hint={`Preselected when you start an article. ${CONTENT_TYPE_HINTS[contentType]}`}
            error={errors.defaultContentType}
          >
            <select
              {...field('defaultContentType')}
              defaultValue={initial.defaultContentType}
              onChange={(event) => setContentType(event.target.value as ContentType)}
              className={selectClass}
            >
              {contentTypes.map((type) => (
                <option key={type} value={type}>
                  {CONTENT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="blog-defaultCategoryId"
            label="Default category"
            hint={
              missingDefaultCategory
                ? 'The saved default was deleted, so new articles start without a category until you choose one.'
                : 'New articles start in this category.'
            }
            error={errors.defaultCategoryId}
          >
            <select
              {...field('defaultCategoryId')}
              defaultValue={initial.defaultCategoryId !== null && !missingDefaultCategory ? String(initial.defaultCategoryId) : ''}
              className={selectClass}
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {`${'\u2002\u2002'.repeat(c.depth)}${c.name}${c.isActive ? '' : ' (inactive)'}`}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section id="blog-rules" title="Publishing rules">
        <div className="mt-4 space-y-4">
          <CheckRow
            name="requireCover"
            label="Require a cover image to publish"
            defaultChecked={initial.requireCover}
            hint="Off, a missing cover is a gold suggestion. On, it’s a red proof mark that blocks approving, scheduling and publishing."
          />
          <CheckRow
            name="requireExcerpt"
            label="Require an excerpt to publish"
            defaultChecked={initial.requireExcerpt}
            hint="On, an article without an excerpt gets a red proof mark that blocks approving, scheduling and publishing."
          />
        </div>
      </Section>

      <Section id="blog-editor" title="Editor and lists">
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field
            id="blog-readingSpeed"
            label="Reading speed"
            hint="100 to 500. Sets each article’s estimated reading time when it’s next saved."
            error={errors.readingSpeed}
          >
            <div className="flex items-center gap-2">
              <input
                {...field('readingSpeed')}
                type="number"
                inputMode="numeric"
                min={100}
                max={500}
                step={5}
                defaultValue={initial.readingSpeed}
                className={cn(inputClass, 'w-28 tabular-nums')}
              />
              <span className="text-sm text-ink-secondary">words a minute</span>
            </div>
          </Field>
          <Field
            id="blog-autosaveDelayMs"
            label="Autosave pause"
            hint="How long the editor waits after you stop typing before it saves."
            error={errors.autosaveDelayMs}
          >
            <select {...field('autosaveDelayMs')} defaultValue={String(initial.autosaveDelayMs)} className={selectClass}>
              {autosaveChoices.map((ms) => (
                <option key={ms} value={ms}>
                  {`${seconds(ms)}${AUTOSAVE_CHOICES.includes(ms) ? '' : ' (current)'}`}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="blog-revisionLimit"
            label="Revisions kept per article"
            hint="10 to 200. Past this number, the oldest revisions are removed."
            error={errors.revisionLimit}
          >
            <input
              {...field('revisionLimit')}
              type="number"
              inputMode="numeric"
              min={10}
              max={200}
              step={1}
              defaultValue={initial.revisionLimit}
              className={cn(inputClass, 'w-28 tabular-nums')}
            />
          </Field>
          <Field
            id="blog-pageSize"
            label="Articles per page"
            hint="10 to 100 rows on each page of the Articles list."
            error={errors.pageSize}
          >
            <input
              {...field('pageSize')}
              type="number"
              inputMode="numeric"
              min={10}
              max={100}
              step={1}
              defaultValue={initial.pageSize}
              className={cn(inputClass, 'w-28 tabular-nums')}
            />
          </Field>
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <button type="submit" aria-disabled={pending || undefined} className={buttonClass('primary')}>
          {pending ? 'Saving…' : 'Save blog settings'}
        </button>
        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
          {savedMessage && <FiCheckCircle aria-hidden className="h-4 w-4 shrink-0" />}
          {status}
        </p>
      </div>
    </form>
  );
}
