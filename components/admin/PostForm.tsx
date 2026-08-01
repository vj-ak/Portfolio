'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { FiCopy, FiExternalLink, FiImage, FiLoader, FiRotateCcw, FiStar, FiX } from 'react-icons/fi';
import { RichTextEditor } from './RichTextEditor';
import { useConfirm } from './ConfirmDialog';
import { slugify } from '@/lib/utils';
import type { PostActionState } from '@/lib/admin';
import type { PostSnapshot } from '@/lib/post-types';

type InitialValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  tags: string;
  status: string;
  pinned: boolean;
  categoryId: string;
  scheduledFor: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
};

const EMPTY: InitialValues = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  image: '',
  tags: '',
  status: 'draft',
  pinned: false,
  categoryId: '',
  scheduledFor: '',
  seoTitle: '',
  seoDescription: '',
  ogImage: '',
};

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';
const labelClass = 'text-caption font-mono uppercase tracking-wider text-ink-muted';

type MediaItem = { filename: string; originalName: string; alt: string };
type Revision = { id: number; label: string; when: string };

type Props = {
  action: (state: PostActionState, formData: FormData) => Promise<PostActionState>;
  submitLabel: string;
  initial?: Partial<InitialValues>;
  postId?: number;
  postSlug?: string;
  saved?: boolean;
  publishedLabel?: string;
  updatedLabel?: string;
  categories?: { id: number; name: string }[];
  mediaItems?: MediaItem[];
  autosave?: { snapshot: PostSnapshot; when: string } | null;
  revisions?: Revision[];
  deleteAction?: () => Promise<void>;
  duplicateAction?: () => Promise<void>;
  autosaveAction?: (postId: number, formData: FormData) => Promise<void>;
  discardAutosaveAction?: (postId: number) => Promise<void>;
  restoreRevisionAction?: (postId: number, revisionId: number) => Promise<void>;
};

function snapshotToForm(s: PostSnapshot): InitialValues {
  return {
    title: s.title,
    slug: s.slug,
    excerpt: s.excerpt,
    content: s.content,
    image: s.image,
    tags: s.tags.join(', '),
    status: s.status,
    pinned: s.pinned,
    categoryId: s.categoryId != null ? String(s.categoryId) : '',
    scheduledFor: s.scheduledFor ?? '',
    seoTitle: s.seoTitle,
    seoDescription: s.seoDescription,
    ogImage: s.ogImage,
  };
}

export function PostForm({
  action,
  submitLabel,
  initial,
  postId,
  postSlug,
  saved,
  publishedLabel,
  updatedLabel,
  categories = [],
  mediaItems = [],
  autosave = null,
  revisions = [],
  deleteAction,
  duplicateAction,
  autosaveAction,
  discardAutosaveAction,
  restoreRevisionAction,
}: Props) {
  const [state, formAction, pending] = useActionState<PostActionState, FormData>(action, null);
  const [form, setForm] = useState<InitialValues>({ ...EMPTY, ...initial });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showRecovery, setShowRecovery] = useState(Boolean(autosave));
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const confirm = useConfirm();

  const formRef = useRef<HTMLFormElement>(null);
  const dirtyRef = useRef(false);

  const fieldError = (name: string) => state?.fieldErrors?.[name];

  function set<K extends keyof InitialValues>(key: K, value: InitialValues[K]) {
    dirtyRef.current = true;
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onTitle(value: string) {
    dirtyRef.current = true;
    setForm((f) => ({ ...f, title: value, slug: slugTouched ? f.slug : slugify(value) }));
  }

  // Debounced autosave for existing posts.
  useEffect(() => {
    if (!postId || !autosaveAction || !dirtyRef.current) return;
    const timer = setTimeout(() => {
      if (!formRef.current) return;
      autosaveAction(postId, new FormData(formRef.current))
        .then(() =>
          setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
        )
        .catch(() => {});
    }, 4000);
    return () => clearTimeout(timer);
  }, [form, postId, autosaveAction]);

  function restoreAutosave() {
    if (!autosave) return;
    setForm(snapshotToForm(autosave.snapshot));
    setShowRecovery(false);
    dirtyRef.current = true;
  }

  function discardAutosave() {
    setShowRecovery(false);
    if (postId && discardAutosaveAction) startTransition(() => discardAutosaveAction(postId));
  }

  function restoreRevision(revisionId: number) {
    if (!postId || !restoreRevisionAction) return;
    void confirm({
      title: 'Restore this version?',
      message: 'Your current content is saved to history first.',
      confirmLabel: 'Restore',
    }).then((ok) => {
      if (ok) startTransition(() => restoreRevisionAction(postId, revisionId));
    });
  }

  return (
    <>
      <form ref={formRef} action={formAction} className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {showRecovery && autosave && (
            <div className="flex flex-wrap items-center gap-3 rounded-md border border-accent/40 bg-accent/5 px-4 py-3">
              <span className="text-caption text-ink">Unsaved changes recovered from {autosave.when}.</span>
              <button
                type="button"
                onClick={restoreAutosave}
                className="text-caption font-mono uppercase tracking-wider text-accent hover:underline"
              >
                Restore
              </button>
              <button
                type="button"
                onClick={discardAutosave}
                className="text-caption font-mono uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
              >
                Discard
              </button>
            </div>
          )}

          <div>
            <label htmlFor="title" className={labelClass}>
              Title
            </label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={(e) => onTitle(e.target.value)}
              placeholder="Post title"
              className={`mt-1.5 ${inputClass}`}
            />
            {fieldError('title') && <FieldError>{fieldError('title')}</FieldError>}
          </div>

          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-caption text-ink-muted">/writing/</span>
              <input
                id="slug"
                name="slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set('slug', e.target.value);
                }}
                placeholder="post-slug"
                className={inputClass}
              />
            </div>
            {fieldError('slug') && <FieldError>{fieldError('slug')}</FieldError>}
          </div>

          <div>
            <label htmlFor="excerpt" className={labelClass}>
              Excerpt
            </label>
            <textarea
              id="excerpt"
              name="excerpt"
              value={form.excerpt}
              onChange={(e) => set('excerpt', e.target.value)}
              rows={3}
              placeholder="A short summary shown in listings and previews."
              className={`mt-1.5 ${inputClass}`}
            />
            {fieldError('excerpt') && <FieldError>{fieldError('excerpt')}</FieldError>}
          </div>

          <div>
            <span className={labelClass}>Content</span>
            <input type="hidden" name="content" value={form.content} />
            <div className="mt-1.5">
              <RichTextEditor value={form.content} onChange={(html) => set('content', html)} mediaItems={mediaItems} />
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="space-y-4 rounded-lg border border-border bg-surface p-4">
            {state?.error && (
              <p role="alert" className="text-caption text-red-600 dark:text-red-400">
                {state.error}
              </p>
            )}
            {saved && !state?.error && (
              <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>
            )}

            <div>
              <label htmlFor="status" className={labelClass}>
                Status
              </label>
              <select
                id="status"
                name="status"
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
                className={`mt-1.5 ${inputClass}`}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {form.status === 'scheduled' && (
              <div>
                <label htmlFor="scheduledFor" className={labelClass}>
                  Publish at
                </label>
                <input
                  id="scheduledFor"
                  name="scheduledFor"
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={(e) => set('scheduledFor', e.target.value)}
                  className={`mt-1.5 ${inputClass}`}
                />
              </div>
            )}

            <div>
              <label htmlFor="categoryId" className={labelClass}>
                Category
              </label>
              <select
                id="categoryId"
                name="categoryId"
                value={form.categoryId}
                onChange={(e) => set('categoryId', e.target.value)}
                className={`mt-1.5 ${inputClass}`}
              >
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-caption text-ink">
              <input
                type="checkbox"
                name="pinned"
                checked={form.pinned}
                onChange={(e) => set('pinned', e.target.checked)}
                className="h-4 w-4 rounded border-border accent-[var(--color-accent)]"
              />
              <span className="flex items-center gap-1.5">
                <FiStar className="h-3.5 w-3.5 text-accent" />
                Pin &amp; highlight this post
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                name="intent"
                value="save"
                disabled={pending}
                className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
              >
                {pending && <FiLoader className="h-4 w-4 animate-spin" />}
                {submitLabel}
              </button>
              <button
                type="submit"
                name="intent"
                value="draft"
                disabled={pending}
                className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink disabled:opacity-60"
              >
                Save draft
              </button>
              {postSlug && (
                <a
                  href={`/admin/preview?slug=${encodeURIComponent(form.slug || postSlug)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
                >
                  Preview
                  <FiExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
            {lastSaved && <p className="text-[0.7rem] text-ink-muted">Draft autosaved at {lastSaved}</p>}
            {(publishedLabel || updatedLabel) && (
              <div className="space-y-1 border-t border-border pt-3 text-[0.7rem] text-ink-muted">
                {publishedLabel && (
                  <p>
                    Published <span className="text-ink-secondary">{publishedLabel}</span>
                    <span className="ml-1 opacity-70">(fixed)</span>
                  </p>
                )}
                {updatedLabel && (
                  <p>
                    Last updated <span className="text-ink-secondary">{updatedLabel}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-lg border border-border bg-surface p-4">
            <div>
              <label htmlFor="image" className={labelClass}>
                Cover image
              </label>
              <input
                id="image"
                name="image"
                value={form.image}
                onChange={(e) => set('image', e.target.value)}
                placeholder="/media/cover.webp"
                className={`mt-1.5 ${inputClass}`}
              />
              <div className="mt-2 flex items-center gap-3">
                {mediaItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-[0.7rem] font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
                  >
                    <FiImage className="h-3.5 w-3.5" />
                    Browse
                  </button>
                )}
                {form.image && (
                  <button
                    type="button"
                    onClick={() => set('image', '')}
                    className="text-[0.7rem] font-mono uppercase tracking-wider text-ink-muted transition-colors hover:text-ink"
                  >
                    Clear
                  </button>
                )}
              </div>
              {form.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.image}
                  alt=""
                  className="mt-2 aspect-[16/9] w-full rounded-md border border-border object-cover"
                />
              )}
              {fieldError('image') && <FieldError>{fieldError('image')}</FieldError>}
            </div>
            <div>
              <label htmlFor="tags" className={labelClass}>
                Tags
              </label>
              <input
                id="tags"
                name="tags"
                value={form.tags}
                onChange={(e) => set('tags', e.target.value)}
                placeholder="React, Architecture"
                className={`mt-1.5 ${inputClass}`}
              />
              <p className="mt-1 text-[0.7rem] text-ink-muted">Comma-separated</p>
            </div>
          </div>

          <details className="rounded-lg border border-border bg-surface p-4">
            <summary className={`cursor-pointer ${labelClass}`}>SEO</summary>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="seoTitle" className={labelClass}>
                  SEO title
                </label>
                <input
                  id="seoTitle"
                  name="seoTitle"
                  value={form.seoTitle}
                  onChange={(e) => set('seoTitle', e.target.value)}
                  className={`mt-1.5 ${inputClass}`}
                />
              </div>
              <div>
                <label htmlFor="seoDescription" className={labelClass}>
                  SEO description
                </label>
                <textarea
                  id="seoDescription"
                  name="seoDescription"
                  value={form.seoDescription}
                  onChange={(e) => set('seoDescription', e.target.value)}
                  rows={2}
                  className={`mt-1.5 ${inputClass}`}
                />
              </div>
              <div>
                <label htmlFor="ogImage" className={labelClass}>
                  OG image URL
                </label>
                <input
                  id="ogImage"
                  name="ogImage"
                  value={form.ogImage}
                  onChange={(e) => set('ogImage', e.target.value)}
                  className={`mt-1.5 ${inputClass}`}
                />
              </div>
            </div>
          </details>

          {postId && revisions.length > 0 && (
            <details className="rounded-lg border border-border bg-surface p-4">
              <summary className={`cursor-pointer ${labelClass}`}>
                Version history ({revisions.length})
              </summary>
              <ul className="mt-4 space-y-2">
                {revisions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 text-caption">
                    <span className="text-ink-secondary">{r.when}</span>
                    <button
                      type="button"
                      onClick={() => restoreRevision(r.id)}
                      className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent"
                    >
                      <FiRotateCcw className="h-3.5 w-3.5" />
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="flex items-center gap-4">
            {duplicateAction && (
              <button
                type="button"
                onClick={() => startTransition(() => duplicateAction())}
                className="inline-flex items-center gap-1.5 text-caption text-ink-secondary transition-colors hover:text-ink"
              >
                <FiCopy className="h-3.5 w-3.5" />
                Duplicate
              </button>
            )}
            {deleteAction && (
              <button
                type="button"
                onClick={() => {
                  void confirm({
                    title: 'Delete this post?',
                    message: 'This permanently removes the post and its version history.',
                    confirmLabel: 'Delete',
                    danger: true,
                  }).then((ok) => {
                    if (ok) startTransition(() => deleteAction());
                  });
                }}
                className="text-caption text-red-600 transition-colors hover:underline dark:text-red-400"
              >
                Delete post
              </button>
            )}
          </div>
        </aside>
      </form>

      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-border bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-h3 text-ink">Choose an image</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
                className="text-ink-muted transition-colors hover:text-ink"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {mediaItems.map((m) => (
                <button
                  key={m.filename}
                  type="button"
                  onClick={() => {
                    set('image', `/media/${m.filename}`);
                    setPickerOpen(false);
                  }}
                  className="overflow-hidden rounded-md border border-border transition-colors hover:border-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/media/${m.filename}`}
                    alt={m.alt || m.originalName}
                    className="aspect-[16/10] w-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-[0.75rem] text-red-600 dark:text-red-400">{children}</p>;
}
