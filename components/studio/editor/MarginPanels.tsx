'use client';

import { useEffect, useState } from 'react';
import { FiArrowDown, FiArrowRight, FiArrowUp, FiCheck, FiMinus, FiPlus, FiX } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import type { ArticleDoc } from '@/lib/post-types';
import type { Check, CheckField, CheckTarget } from '@/lib/studio/checks';
import { META_DESCRIPTION_MAX, META_DESCRIPTION_MIN, SEO_TITLE_MAX } from '@/lib/studio/checks';
import { CONTENT_TYPE_HINTS, CONTENT_TYPE_LABELS, DIFFICULTY_LABELS, LANGUAGES } from '@/lib/studio/content-types';
import { contentTypes, difficulties, type Difficulty } from '@/lib/studio/enums';
import { firstParagraphText } from '@/lib/studio/html';
import { toSlug } from '@/lib/studio/slug';
import { isSafeUrl } from '@/lib/validation/article';
import { Field, buttonClass, inputClass, labelText, selectClass } from '@/components/studio/ui';
import { CharCount, CheckRow, ImageField, TagInput, describedBy } from './fields';
import type { MediaOption } from './ManuscriptEditor';

type Update = (patch: Partial<ArticleDoc>) => void;
type Errors = Record<string, string>;

// ---------------------------------------------------------------- proofs

const FIELD_NAMES: Record<CheckField, string> = {
  title: 'Title',
  slug: 'Permalink',
  excerpt: 'Excerpt',
  image: 'Cover image',
  contentType: 'Content type',
  categoryId: 'Category',
  content: 'Body',
  seoTitle: 'SEO title',
  seoDescription: 'Meta description',
  focusKeyword: 'Focus keyword',
  canonicalUrl: 'Canonical URL',
  noIndex: 'Indexing',
  ogImage: 'Social image',
};

export function targetLabel(target: CheckTarget): string {
  if (target.kind === 'field') return FIELD_NAMES[target.field];
  const noun = target.kind === 'heading' ? 'Heading' : target.kind === 'image' ? 'Image' : 'Link';
  return `${noun} ${target.index + 1} in the body`;
}

export function ProofsPanel({ checks, onJump }: { checks: Check[]; onJump: (check: Check) => void }) {
  const blocking = checks.filter((c) => c.severity === 'error');
  const advice = checks.filter((c) => c.severity === 'warning');
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink-secondary">
        {blocking.length
          ? `${blocking.length} ${blocking.length === 1 ? 'mark blocks' : 'marks block'} approval, scheduling and publishing.`
          : 'Nothing blocks publishing.'}{' '}
        Choose a mark to go to what it concerns.
      </p>
      <ProofGroup title="Blocking" checks={blocking} onJump={onJump} empty="None." />
      <ProofGroup title="Suggestions" checks={advice} onJump={onJump} empty="None. Every suggestion is cleared." />
    </div>
  );
}

function ProofGroup({
  title,
  checks,
  onJump,
  empty,
}: {
  title: string;
  checks: Check[];
  onJump: (check: Check) => void;
  empty: string;
}) {
  return (
    <section>
      <h3 className={cn(labelText, 'flex items-center justify-between')}>
        {title}
        <span className="tabular-nums">{checks.length}</span>
      </h3>
      {checks.length ? (
        <ul className="mt-2 border-t border-border">
          {checks.map((check) => (
            <li key={check.id} className="border-b border-border">
              <button
                id={`proof-${check.id}`}
                type="button"
                onClick={() => onJump(check)}
                className="group flex w-full items-start gap-3 px-1 py-2.5 text-left transition-colors hover:bg-surface focus-visible:bg-surface"
              >
                <span
                  aria-hidden
                  className={cn(
                    'proof-mark mt-1 h-3 w-3 min-w-0 shrink-0 p-0',
                    check.severity === 'error' ? 'proof-mark--error' : 'proof-mark--warning',
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-ink">{check.message}</span>
                  <span className="mt-0.5 block font-mono text-eyebrow uppercase tracking-wider text-ink-muted">
                    {targetLabel(check.target)}
                  </span>
                </span>
                <FiArrowRight
                  aria-hidden
                  className="mt-1 h-4 w-4 shrink-0 text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-muted">{empty}</p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- details

export type CategoryOption = { id: number; label: string };
export type SeriesOption = { id: number; name: string; parts: number };

export function DetailsPanel({
  doc,
  update,
  errors,
  categories,
  series,
  media,
  tagSuggestions,
}: {
  doc: ArticleDoc;
  update: Update;
  errors: Errors;
  categories: CategoryOption[];
  series: SeriesOption[];
  media: MediaOption[];
  tagSuggestions: string[];
}) {
  const languages = LANGUAGES.some((l) => l.code === doc.language)
    ? LANGUAGES
    : [...LANGUAGES, { code: doc.language, label: doc.language }];
  const currentSeries = series.find((s) => s.id === doc.seriesId);

  return (
    <div className="space-y-5">
      <Field
        id="field-excerpt"
        label="Excerpt"
        aside={<CharCount value={doc.excerpt} max={600} />}
        hint="Shown on the Writing index, and in link previews when there is no meta description."
        error={errors.excerpt}
      >
        <textarea
          id="field-excerpt"
          rows={4}
          value={doc.excerpt}
          onChange={(e) => update({ excerpt: e.target.value })}
          aria-invalid={errors.excerpt ? true : undefined}
          aria-describedby={describedBy('field-excerpt', errors.excerpt, true)}
          className={cn(inputClass, 'resize-y')}
        />
      </Field>

      <ImageField
        id="field-image"
        label="Cover image"
        value={doc.image}
        onChange={(image) => update({ image })}
        media={media}
        error={errors.image}
        hint="Shown above the article and in link previews."
      />

      <div className="grid grid-cols-2 gap-3">
        <Field id="field-contentType" label="Type" error={errors.contentType}>
          <select
            id="field-contentType"
            value={doc.contentType}
            onChange={(e) => update({ contentType: e.target.value as ArticleDoc['contentType'] })}
            className={selectClass}
          >
            {contentTypes.map((t) => (
              <option key={t} value={t}>
                {CONTENT_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </Field>
        <Field id="field-difficulty" label="Level">
          <select
            id="field-difficulty"
            value={doc.difficulty ?? ''}
            onChange={(e) => update({ difficulty: (e.target.value || null) as Difficulty | null })}
            className={selectClass}
          >
            <option value="">Not set</option>
            {difficulties.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABELS[d]}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className="-mt-3 text-xs text-ink-muted">{CONTENT_TYPE_HINTS[doc.contentType]}</p>

      <Field id="field-categoryId" label="Category" error={errors.categoryId}>
        <select
          id="field-categoryId"
          value={doc.categoryId ?? ''}
          onChange={(e) => update({ categoryId: e.target.value ? Number(e.target.value) : null })}
          aria-invalid={errors.categoryId ? true : undefined}
          className={selectClass}
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>

      <Field
        id="field-tags"
        label="Tags"
        aside={<span className="font-mono text-eyebrow tabular-nums text-ink-muted">{doc.tags.length} / 20</span>}
        hint="Press Enter or type a comma to add one."
        error={errors.tags}
      >
        <TagInput
          id="field-tags"
          value={doc.tags}
          onChange={(tags) => update({ tags })}
          suggestions={tagSuggestions}
          max={20}
          maxLength={40}
          placeholder="react, performance"
          error={errors.tags}
          hint
        />
      </Field>

      <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
        <Field id="field-seriesId" label="Series" error={errors.seriesId}>
          <select
            id="field-seriesId"
            value={doc.seriesId ?? ''}
            onChange={(e) =>
              update({ seriesId: e.target.value ? Number(e.target.value) : null, seriesPosition: null })
            }
            className={selectClass}
          >
            <option value="">Not in a series</option>
            {series.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field id="field-seriesPosition" label="Part" error={errors.seriesPosition}>
          <input
            id="field-seriesPosition"
            type="number"
            inputMode="numeric"
            min={1}
            max={999}
            disabled={doc.seriesId === null}
            value={doc.seriesPosition ?? ''}
            placeholder={currentSeries ? String(currentSeries.parts + 1) : '—'}
            onChange={(e) => {
              const n = Number(e.target.value);
              update({ seriesPosition: e.target.value && Number.isInteger(n) && n > 0 ? Math.min(n, 999) : null });
            }}
            className={inputClass}
          />
        </Field>
      </div>
      {doc.seriesId !== null && (
        <p className="-mt-3 text-xs text-ink-muted">Leave Part empty to add it at the end of the series.</p>
      )}

      <Field id="field-language" label="Language">
        <select
          id="field-language"
          value={doc.language}
          onChange={(e) => update({ language: e.target.value })}
          className={selectClass}
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </Field>

      <CheckRow
        id="field-pinned"
        checked={doc.pinned}
        onChange={(pinned) => update({ pinned })}
        label="Feature this article"
        hint="Marked Featured and listed first on the Writing index."
      />
    </div>
  );
}

// ---------------------------------------------------------------- SEO

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function hostOf(siteUrl: string): string {
  try {
    return new URL(siteUrl).host.replace(/^www\./, '');
  } catch {
    return 'vijayakash.com';
  }
}

export function SeoPanel({
  doc,
  update,
  errors,
  media,
  siteUrl,
}: {
  doc: ArticleDoc;
  update: Update;
  errors: Errors;
  media: MediaOption[];
  siteUrl: string;
}) {
  const host = hostOf(siteUrl);
  const searchTitle = doc.seoTitle.trim() || doc.title.trim() || 'Untitled';
  const description = doc.seoDescription.trim() || doc.excerpt.trim();
  const keyword = doc.focusKeyword.trim().toLowerCase();
  const placement: [string, boolean][] = keyword
    ? [
        ['Search title', searchTitle.toLowerCase().includes(keyword)],
        ['Description', description.toLowerCase().includes(keyword)],
        ['Permalink', doc.slug.includes(toSlug(keyword))],
        ['Opening paragraph', firstParagraphText(doc.content).toLowerCase().includes(keyword)],
      ]
    : [];
  const socialImage = doc.ogImage || doc.image;
  const canonicalError = errors.canonicalUrl ?? (doc.canonicalUrl.trim() && !/^https?:\/\/\S+$/i.test(doc.canonicalUrl.trim())
    ? 'Use a full http(s) address.'
    : undefined);

  return (
    <div className="space-y-6">
      <section aria-labelledby="search-preview-title">
        <h3 id="search-preview-title" className={labelText}>
          In search results
        </h3>
        <div className="mt-2 rounded-md border border-border px-3.5 py-3">
          <p className="truncate text-xs text-ink-secondary">
            {host} › writing › {doc.slug || '…'}
          </p>
          <p className="mt-1 text-[1.0625rem] leading-snug text-ink [overflow-wrap:anywhere]">{clip(searchTitle, SEO_TITLE_MAX)}</p>
          <p className="mt-1 text-[0.8125rem] leading-snug text-ink-secondary [overflow-wrap:anywhere]">
            {description ? clip(description, META_DESCRIPTION_MAX) : 'No description yet: search engines will quote the page instead.'}
          </p>
        </div>
      </section>

      <Field
        id="field-seoTitle"
        label="SEO title"
        aside={<CharCount value={searchTitle} max={SEO_TITLE_MAX} />}
        hint="Leave empty to use the article title."
        error={errors.seoTitle}
      >
        <input
          id="field-seoTitle"
          value={doc.seoTitle}
          placeholder={doc.title}
          onChange={(e) => update({ seoTitle: e.target.value })}
          aria-describedby={describedBy('field-seoTitle', errors.seoTitle, true)}
          className={inputClass}
        />
      </Field>

      <Field
        id="field-seoDescription"
        label="Meta description"
        aside={<CharCount value={description} min={META_DESCRIPTION_MIN} max={META_DESCRIPTION_MAX} />}
        hint="Leave empty to use the excerpt."
        error={errors.seoDescription}
      >
        <textarea
          id="field-seoDescription"
          rows={3}
          value={doc.seoDescription}
          placeholder={doc.excerpt}
          onChange={(e) => update({ seoDescription: e.target.value })}
          aria-describedby={describedBy('field-seoDescription', errors.seoDescription, true)}
          className={cn(inputClass, 'resize-y')}
        />
      </Field>

      <div className="space-y-2">
        <Field id="field-focusKeyword" label="Focus keyword" hint="The phrase you most want this article found for." error={errors.focusKeyword}>
          <input
            id="field-focusKeyword"
            value={doc.focusKeyword}
            onChange={(e) => update({ focusKeyword: e.target.value })}
            aria-describedby={describedBy('field-focusKeyword', errors.focusKeyword, true)}
            className={inputClass}
          />
        </Field>
        {placement.length > 0 && (
          <ul aria-label="Where the focus keyword appears" className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {placement.map(([where, found]) => (
              <li key={where} className={cn('flex items-center gap-1.5', found ? 'text-ink' : 'text-ink-muted')}>
                {found ? <FiCheck aria-hidden className="h-3.5 w-3.5" /> : <FiMinus aria-hidden className="h-3.5 w-3.5" />}
                {where}
                <span className="sr-only">{found ? ': included' : ': missing'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Field
        id="field-secondaryKeywords"
        label="Related keywords"
        aside={<span className="font-mono text-eyebrow tabular-nums text-ink-muted">{doc.secondaryKeywords.length} / 10</span>}
        error={errors.secondaryKeywords}
      >
        <TagInput
          id="field-secondaryKeywords"
          value={doc.secondaryKeywords}
          onChange={(secondaryKeywords) => update({ secondaryKeywords })}
          max={10}
          maxLength={60}
          placeholder="Other phrases readers search for"
          error={errors.secondaryKeywords}
        />
      </Field>

      <Field
        id="field-canonicalUrl"
        label="Canonical URL"
        hint="Only when this article first appeared somewhere else."
        error={canonicalError}
      >
        <input
          id="field-canonicalUrl"
          type="url"
          value={doc.canonicalUrl}
          placeholder="https://"
          onChange={(e) => update({ canonicalUrl: e.target.value })}
          aria-invalid={canonicalError ? true : undefined}
          aria-describedby={describedBy('field-canonicalUrl', canonicalError, true)}
          className={inputClass}
        />
      </Field>

      <fieldset className="space-y-3">
        <legend className={labelText}>Search engines</legend>
        <CheckRow
          id="field-noIndex"
          checked={doc.noIndex}
          onChange={(noIndex) => update({ noIndex })}
          label="Keep out of search results"
          hint="Adds noindex and leaves the article out of the sitemap."
        />
        <CheckRow
          id="field-noFollow"
          checked={doc.noFollow}
          onChange={(noFollow) => update({ noFollow })}
          label="Don’t follow this article’s links"
        />
      </fieldset>

      <section aria-labelledby="social-preview-title" className="space-y-5 border-t border-border pt-5">
        <div>
          <h3 id="social-preview-title" className={labelText}>
            When shared
          </h3>
          <div className="mt-2 overflow-hidden rounded-md border border-border">
            {socialImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={socialImage} alt="" className="aspect-[1.91/1] w-full border-b border-border object-cover" />
            ) : (
              <div className="flex aspect-[1.91/1] items-center justify-center border-b border-border bg-surface text-xs text-ink-muted">
                No image
              </div>
            )}
            <div className="px-3.5 py-2.5">
              <p className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted">{host}</p>
              <p className="mt-0.5 text-sm font-medium leading-snug text-ink [overflow-wrap:anywhere]">
                {clip(doc.ogTitle.trim() || searchTitle, 90)}
              </p>
              {(doc.ogDescription.trim() || description) && (
                <p className="mt-0.5 line-clamp-2 text-xs text-ink-secondary">{doc.ogDescription.trim() || description}</p>
              )}
            </div>
          </div>
        </div>

        <Field id="field-ogTitle" label="Social title" hint="Leave empty to use the SEO title." error={errors.ogTitle}>
          <input
            id="field-ogTitle"
            value={doc.ogTitle}
            placeholder={searchTitle}
            onChange={(e) => update({ ogTitle: e.target.value })}
            aria-describedby={describedBy('field-ogTitle', errors.ogTitle, true)}
            className={inputClass}
          />
        </Field>
        <Field id="field-ogDescription" label="Social description" hint="Leave empty to use the meta description." error={errors.ogDescription}>
          <textarea
            id="field-ogDescription"
            rows={2}
            value={doc.ogDescription}
            placeholder={description}
            onChange={(e) => update({ ogDescription: e.target.value })}
            aria-describedby={describedBy('field-ogDescription', errors.ogDescription, true)}
            className={cn(inputClass, 'resize-y')}
          />
        </Field>
        <ImageField
          id="field-ogImage"
          label="Social image"
          value={doc.ogImage}
          onChange={(ogImage) => update({ ogImage })}
          media={media}
          error={errors.ogImage}
          hint="Leave empty to use the cover image. Best at 1200 × 630."
          aspect="aspect-[1.91/1]"
        />
        <Field id="field-twitterCard" label="Card style">
          <select
            id="field-twitterCard"
            value={doc.twitterCard}
            onChange={(e) => update({ twitterCard: e.target.value as ArticleDoc['twitterCard'] })}
            className={selectClass}
          >
            <option value="summary_large_image">Large image</option>
            <option value="summary">Small image beside the text</option>
          </select>
        </Field>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------- references

export function ReferencesPanel({ doc, update, errors }: { doc: ArticleDoc; update: Update; errors: Errors }) {
  const refs = doc.references;
  const [focusIndex, setFocusIndex] = useState<number | null>(null);

  useEffect(() => {
    if (focusIndex === null) return;
    document.getElementById(`ref-${focusIndex}-title`)?.focus();
    setFocusIndex(null);
  }, [focusIndex]);

  const set = (i: number, patch: Partial<ArticleDoc['references'][number]>) =>
    update({ references: refs.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const move = (i: number, by: -1 | 1) => {
    const next = [...refs];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    update({ references: next });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-secondary">Sources and further reading, listed at the end of the article.</p>
      {errors.references && (
        <p role="alert" className="text-xs text-accent">
          {errors.references}
        </p>
      )}
      {refs.length > 0 ? (
        <ol className="border-t border-border">
          {refs.map((r, i) => {
            const badUrl = !isSafeUrl(r.url.trim());
            return (
              <li key={i} className="space-y-2 border-b border-border py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={labelText}>Reference {i + 1}</span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      aria-label={`Move reference ${i + 1} up`}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                      className={buttonClass('quiet', 'icon-sm')}
                    >
                      <FiArrowUp aria-hidden className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move reference ${i + 1} down`}
                      disabled={i === refs.length - 1}
                      onClick={() => move(i, 1)}
                      className={buttonClass('quiet', 'icon-sm')}
                    >
                      <FiArrowDown aria-hidden className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove reference ${i + 1}`}
                      onClick={() => update({ references: refs.filter((_, j) => j !== i) })}
                      className={buttonClass('quiet', 'icon-sm')}
                    >
                      <FiX aria-hidden className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <input
                  id={`ref-${i}-title`}
                  aria-label={`Reference ${i + 1} title`}
                  value={r.title}
                  placeholder="Title"
                  onChange={(e) => set(i, { title: e.target.value })}
                  className={inputClass}
                />
                <input
                  id={`ref-${i}-url`}
                  aria-label={`Reference ${i + 1} address`}
                  type="url"
                  value={r.url}
                  placeholder="https://"
                  onChange={(e) => set(i, { url: e.target.value })}
                  aria-invalid={badUrl ? true : undefined}
                  aria-describedby={badUrl ? `ref-${i}-url-error` : undefined}
                  className={inputClass}
                />
                {badUrl && (
                  <p id={`ref-${i}-url-error`} className="text-xs text-accent">
                    Use a full https:// address.
                  </p>
                )}
                <textarea
                  aria-label={`Reference ${i + 1} note`}
                  rows={2}
                  value={r.description}
                  placeholder="Why it is worth reading (optional)"
                  onChange={(e) => set(i, { description: e.target.value })}
                  className={cn(inputClass, 'resize-y')}
                />
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="border-y border-border py-6 text-center text-sm text-ink-muted">No references yet.</p>
      )}
      <button
        type="button"
        disabled={refs.length >= 50}
        onClick={() => {
          update({ references: [...refs, { title: '', url: '', description: '' }] });
          setFocusIndex(refs.length);
        }}
        className={buttonClass('secondary', 'sm')}
      >
        <FiPlus aria-hidden className="h-4 w-4" />
        Add reference
      </button>
    </div>
  );
}
