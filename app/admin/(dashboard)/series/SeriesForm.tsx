'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Field, Notice, buttonClass, inputClass } from '@/components/studio/ui';
import { toSlug } from '@/lib/studio/slug';
import { cn } from '@/lib/utils';
import type { SeriesFormState, SeriesFormValues } from './actions';

type SeriesFormAction = (state: SeriesFormState, formData: FormData) => Promise<SeriesFormState>;

const FIELDS = ['name', 'slug', 'description', 'coverImage'] as const;
const DESCRIPTION_MAX = 500;

/** Creates or edits a series. Refusals come back inline with the typed values kept. */
export function SeriesForm({
  action,
  initial,
  mode,
}: {
  action: SeriesFormAction;
  initial: SeriesFormValues;
  mode: 'create' | 'edit';
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const values = state?.values ?? initial;
  const errors = state?.errors ?? {};
  const [name, setName] = useState(values.name);
  const [slug, setSlug] = useState(values.slug);
  const [descriptionLength, setDescriptionLength] = useState(values.description.length);
  const formRef = useRef<HTMLFormElement>(null);
  const prefix = mode === 'create' ? 'new-series' : 'series';
  const id = (field: string) => `${prefix}-${field}`;

  useEffect(() => {
    const first = state ? FIELDS.find((field) => state.errors[field]) : undefined;
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const describedBy = (field: (typeof FIELDS)[number], hasHint = true) =>
    errors[field] ? `${id(field)}-error` : hasHint ? `${id(field)}-hint` : undefined;
  const derivedSlug = toSlug(slug || name);
  const pagePath = derivedSlug ? (
    <>
      Its page: <span className="break-all font-mono text-ink-secondary">/writing/series/{derivedSlug}</span>.
    </>
  ) : null;

  return (
    <form ref={formRef} action={formAction} className="space-y-5">
      {errors.form && <Notice tone="error">{errors.form}</Notice>}

      <Field id={id('name')} label="Name" error={errors.name}>
        <input
          id={id('name')}
          name="name"
          type="text"
          required
          maxLength={120}
          autoComplete="off"
          defaultValue={values.name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy('name', false)}
          className={inputClass}
        />
      </Field>

      <Field
        id={id('slug')}
        label="Slug"
        aside={<span className="text-xs text-ink-muted">Optional</span>}
        error={errors.slug}
        hint={
          mode === 'edit' ? (
            <>
              {pagePath} Changing the slug moves the page, and the old address stops working.
            </>
          ) : (
            (pagePath ?? 'Left empty, the slug comes from the name.')
          )
        }
      >
        <input
          id={id('slug')}
          name="slug"
          type="text"
          maxLength={120}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          defaultValue={values.slug}
          placeholder={toSlug(name) || 'from-the-name'}
          onChange={(event) => setSlug(event.target.value)}
          aria-invalid={errors.slug ? true : undefined}
          aria-describedby={describedBy('slug')}
          className={cn(inputClass, 'font-mono')}
        />
      </Field>

      <Field
        id={id('description')}
        label="Description"
        aside={
          <span aria-hidden className="font-mono text-eyebrow tabular-nums text-ink-muted">
            {descriptionLength}/{DESCRIPTION_MAX}
          </span>
        }
        error={errors.description}
        hint="A sentence or two that introduces the series on its page."
      >
        <textarea
          id={id('description')}
          name="description"
          rows={3}
          maxLength={DESCRIPTION_MAX}
          defaultValue={values.description}
          onChange={(event) => setDescriptionLength(event.target.value.length)}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={describedBy('description')}
          className={cn(inputClass, 'resize-y')}
        />
      </Field>

      <Field
        id={id('coverImage')}
        label="Cover image URL"
        aside={<span className="text-xs text-ink-muted">Optional</span>}
        error={errors.coverImage}
        hint="A Media address such as /media/cover.webp, or a full https:// address."
      >
        <input
          id={id('coverImage')}
          name="coverImage"
          type="text"
          inputMode="url"
          maxLength={500}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          defaultValue={values.coverImage}
          placeholder="/media/cover.webp"
          aria-invalid={errors.coverImage ? true : undefined}
          aria-describedby={describedBy('coverImage')}
          className={cn(inputClass, 'font-mono')}
        />
      </Field>

      <div className="flex items-start gap-3">
        <input
          id={id('isPublished')}
          name="isPublished"
          type="checkbox"
          defaultChecked={values.isPublished}
          aria-describedby={`${id('isPublished')}-hint`}
          className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-border"
        />
        <div className="min-w-0">
          <label htmlFor={id('isPublished')} className="text-sm text-ink">
            Published
          </label>
          <p id={`${id('isPublished')}-hint`} className="mt-0.5 text-xs text-ink-muted">
            The series shows on the site once at least one of its parts is published. Untick to hide it; its articles
            stay as they are.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          aria-disabled={pending || undefined}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
          className={buttonClass('primary')}
        >
          {pending ? (mode === 'create' ? 'Creating…' : 'Saving…') : mode === 'create' ? 'Create series' : 'Save series'}
        </button>
        <p role="status" className="text-xs text-ink-muted">
          {!pending && state?.message}
        </p>
      </div>
    </form>
  );
}
