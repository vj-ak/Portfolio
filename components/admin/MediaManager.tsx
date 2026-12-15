'use client';

import Link from 'next/link';
import { Fragment, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  FiAlertTriangle,
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiGlobe,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUploadCloud,
  FiX,
} from 'react-icons/fi';
import { EmptyState, Field, Notice, buttonClass, inputClass, labelText, ledgerCell, ledgerHead, selectClass } from '@/components/studio/ui';
import { RevealImg } from '@/components/ui/RevealImage';
import { cn } from '@/lib/utils';
import { useConfirm } from './ConfirmDialog';

export type MediaUsageItem = {
  kind: 'article' | 'series' | 'project' | 'settings';
  label: string;
  href: string;
  live: boolean;
};

export type MediaItem = {
  id: number;
  filename: string;
  originalName: string;
  mime: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  hasAvif: boolean;
  alt: string;
  caption: string;
  credit: string;
  /** Formatted on the server, so the server render and the browser agree on the text. */
  added: string;
  addedFull: string;
  usage: MediaUsageItem[];
};

type Result = { error?: string; success?: string } | null;
type Details = { alt: string; caption: string; credit: string };
type Message = { tone: 'ok' | 'error'; text: string };

type Props = {
  items: MediaItem[];
  actions: {
    upload: (formData: FormData) => Promise<Result>;
    remove: (id: number, confirmDraftUse?: boolean) => Promise<Result>;
    replace: (id: number, formData: FormData) => Promise<Result>;
    saveDetails: (id: number, details: Details) => Promise<Result>;
  };
};

// Mirrored by the server checks in app/admin/(dashboard)/media/actions.ts.
const MAX_BYTES = 15 * 1024 * 1024;
const ALT_MAX = 300;
const CAPTION_MAX = 300;
const CREDIT_MAX = 200;
const OFFLINE = 'didn’t reach the server. It may be larger than the server accepts, or the connection dropped.';

const KIND_LABEL: Record<MediaUsageItem['kind'], string> = {
  article: 'Article',
  series: 'Series',
  project: 'Project',
  settings: 'Settings',
};

type Filter = 'all' | 'used' | 'unused' | 'no-alt';
type SortKey = 'newest' | 'oldest' | 'name' | 'name-desc' | 'largest' | 'smallest';

const sorters: Record<SortKey, (a: MediaItem, b: MediaItem) => number> = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  name: (a, b) => a.originalName.localeCompare(b.originalName),
  'name-desc': (a, b) => b.originalName.localeCompare(a.originalName),
  largest: (a, b) => b.sizeBytes - a.sizeBytes,
  smallest: (a, b) => a.sizeBytes - b.sizeBytes,
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function typeLabel(mime: string): string {
  return (mime.split('/')[1] ?? mime).toUpperCase();
}

function dimensions(m: MediaItem): string {
  return m.width && m.height ? `${m.width} × ${m.height}` : 'size unknown';
}

function usageNames(usage: MediaUsageItem[]): string {
  const names = usage.map((u) => (u.kind === 'settings' ? u.label : `“${u.label}”`));
  if (names.length > 4) return `${names.slice(0, 4).join(', ')} and ${names.length - 4} more`;
  if (names.length > 1) return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return names[0] ?? '';
}

function hasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer.types).includes('Files');
}

function LiveChip() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border border-transparent bg-ink px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none text-bg">
      <FiGlobe aria-hidden className="h-3 w-3 shrink-0" />
      Live
    </span>
  );
}

/** Gold Foil: advice, not a block. */
function NoAltMark() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm bg-foil px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none text-foil-contrast">
      <FiAlertTriangle aria-hidden className="h-3 w-3 shrink-0" />
      No alt text
    </span>
  );
}

function UsageSummary({ usage }: { usage: MediaUsageItem[] }) {
  if (!usage.length) return <span className="text-ink-muted">Not used</span>;
  return (
    <ul className="space-y-1">
      {usage.slice(0, 2).map((u, i) => (
        <li key={`${u.href}-${i}`} className="flex min-w-0 items-center gap-1.5">
          <Link href={u.href} className="min-w-0 truncate text-ink underline-offset-4 hover:text-accent hover:underline">
            {u.label}
          </Link>
          {u.live && <LiveChip />}
        </li>
      ))}
      {usage.length > 2 && <li className="text-xs text-ink-muted">and {usage.length - 2} more</li>}
    </ul>
  );
}

function shortUsage(usage: MediaUsageItem[]): string {
  if (!usage.length) return 'Not used';
  const live = usage.some((u) => u.live);
  return `Used in ${usage.length} ${usage.length === 1 ? 'place' : 'places'}${live ? ', live' : ''}`;
}

// ---------------------------------------------------------------- details panel

function MediaDetailsPanel({
  item,
  onSave,
}: {
  item: MediaItem;
  onSave: (id: number, details: Details) => Promise<Result>;
}) {
  const uid = `media-${item.id}`;
  const [values, setValues] = useState<Details>({ alt: item.alt, caption: item.caption, credit: item.credit });
  const [result, setResult] = useState<Result>(null);
  const [saving, setSaving] = useState(false);
  const dirty = values.alt !== item.alt || values.caption !== item.caption || values.credit !== item.credit;

  const set = (key: keyof Details) => (event: { target: { value: string } }) => {
    setResult(null);
    setValues((v) => ({ ...v, [key]: event.target.value }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !dirty) return;
    setSaving(true);
    setResult(null);
    let next: Result;
    try {
      next = await onSave(item.id, values);
    } catch {
      next = { error: 'The details weren’t saved. Check your connection and try again.' };
    }
    setSaving(false);
    setResult(next);
  }

  const status = saving
    ? 'Saving…'
    : result?.error
      ? result.error
      : dirty
        ? 'Unsaved changes'
        : (result?.success ?? '');

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8">
      <div className="space-y-4">
        <a
          href={`/media/${item.filename}`}
          target="_blank"
          rel="noopener"
          aria-label={`Open ${item.originalName} at full size in a new tab`}
          className="image-well relative block overflow-hidden rounded-md border border-border bg-surface transition-colors hover:border-ink-muted"
        >
          <RevealImg src={`/media/${item.filename}`} alt="" loading="lazy" decoding="async" className="max-h-56 w-full object-contain" />
        </a>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 text-sm">
          <dt className={labelText}>Type</dt>
          <dd className="text-ink">
            {typeLabel(item.mime)}
            {item.hasAvif && <span className="text-ink-secondary"> + AVIF copy</span>}
          </dd>
          <dt className={labelText}>Size</dt>
          <dd className="font-mono text-xs tabular-nums text-ink">
            {dimensions(item)} · {formatSize(item.sizeBytes)}
          </dd>
          <dt className={labelText}>Added</dt>
          <dd className="text-ink">{item.addedFull}</dd>
          <dt className={labelText}>Address</dt>
          <dd className="min-w-0 break-all font-mono text-xs text-ink-secondary">/media/{item.filename}</dd>
        </dl>
      </div>

      <div className="min-w-0 space-y-6">
        <form onSubmit={submit} noValidate aria-label={`Details for ${item.originalName}`} className="space-y-4">
          <Field
            id={`${uid}-alt`}
            label="Alt text"
            hint="Say what the image shows for readers who can’t see it. Leave it empty only for decoration."
            aside={
              <span aria-hidden className="font-mono text-xs tabular-nums text-ink-muted">
                {values.alt.length}/{ALT_MAX}
              </span>
            }
          >
            <textarea
              id={`${uid}-alt`}
              rows={2}
              maxLength={ALT_MAX}
              value={values.alt}
              onChange={set('alt')}
              aria-describedby={`${uid}-alt-hint`}
              className={cn(inputClass, 'resize-y')}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`${uid}-caption`} label="Caption" hint="A line that can run under the image.">
              <input
                id={`${uid}-caption`}
                maxLength={CAPTION_MAX}
                value={values.caption}
                onChange={set('caption')}
                aria-describedby={`${uid}-caption-hint`}
                className={inputClass}
              />
            </Field>
            <Field id={`${uid}-credit`} label="Credit" hint="Who made it, e.g. “Photo: Jane Doe”.">
              <input
                id={`${uid}-credit`}
                maxLength={CREDIT_MAX}
                value={values.credit}
                onChange={set('credit')}
                aria-describedby={`${uid}-credit-hint`}
                className={inputClass}
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" aria-disabled={saving || !dirty || undefined} className={buttonClass('secondary')}>
              {saving ? 'Saving…' : 'Save details'}
            </button>
            <p role="status" className={cn('text-sm', result?.error ? 'text-accent' : 'text-ink-secondary')}>
              {status}
            </p>
          </div>
        </form>

        <section aria-labelledby={`${uid}-usage`}>
          <h3 id={`${uid}-usage`} className="text-sm font-semibold text-ink">
            Where it’s used
          </h3>
          {item.usage.length === 0 ? (
            <p className="mt-1.5 text-sm text-ink-secondary">Nowhere yet, so it’s safe to replace or delete.</p>
          ) : (
            <ul className="mt-2 border-t border-border">
              {item.usage.map((u, i) => (
                <li key={`${u.href}-${i}`} className="flex items-center gap-3 border-b border-border py-2 text-sm">
                  <span className={cn(labelText, 'w-16 shrink-0')}>{KIND_LABEL[u.kind]}</span>
                  <Link
                    href={u.href}
                    className="min-w-0 flex-1 truncate text-ink underline-offset-4 hover:text-accent hover:underline"
                  >
                    {u.label}
                  </Link>
                  {u.live ? (
                    <LiveChip />
                  ) : (
                    <span className="shrink-0 font-mono text-eyebrow uppercase tracking-wider text-ink-muted">Not live</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- library

export function MediaManager({ items, actions }: Props) {
  const confirm = useConfirm();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [dragDepth, setDragDepth] = useState(0);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [notice, setNotice] = useState<Message | null>(null);
  const [rowNote, setRowNote] = useState<(Message & { id: number }) | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const uploadInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<{ id: number; confirmed: boolean } | null>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const focusNotice = useRef(false);
  const uploading = useRef(false);
  const working = useRef(false);

  // A deleted row takes its focused button with it, so focus moves to the result instead.
  useEffect(() => {
    if (notice && focusNotice.current) {
      focusNotice.current = false;
      noticeRef.current?.focus();
    }
  }, [notice]);

  const counts = useMemo(
    () => ({
      used: items.filter((m) => m.usage.length > 0).length,
      noAlt: items.filter((m) => !m.alt.trim()).length,
    }),
    [items],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((m) => {
        if (filter === 'used' && !m.usage.length) return false;
        if (filter === 'unused' && m.usage.length) return false;
        if (filter === 'no-alt' && m.alt.trim()) return false;
        if (!q) return true;
        return [m.originalName, m.filename, m.alt, m.caption, m.credit].some((s) => s.toLowerCase().includes(q));
      })
      .sort(sorters[sort]);
  }, [items, query, filter, sort]);

  // One request per file: each stays small, progress is honest, and one bad file can't sink the rest.
  async function uploadFiles(list: FileList | File[]) {
    const files = Array.from(list);
    if (!files.length || uploading.current) return;
    uploading.current = true;
    const failed = files.filter((f) => f.size > MAX_BYTES).map((f) => `${f.name} is larger than 15 MB`);
    const queue = files.filter((f) => f.size <= MAX_BYTES);
    const uploaded: string[] = [];
    setNotice(null);
    setProgress({ done: 0, total: queue.length });
    for (let i = 0; i < queue.length; i++) {
      const file = queue[i];
      const data = new FormData();
      data.append('files', file);
      try {
        const result = await actions.upload(data);
        if (result?.success) uploaded.push(file.name);
        if (result?.error) failed.push(result.error.replace(/^Not uploaded: /, '').replace(/\.$/, ''));
      } catch {
        failed.push(`${file.name} ${OFFLINE.replace(/\.$/, '')}`);
      }
      setProgress({ done: i + 1, total: queue.length });
    }
    setProgress(null);
    uploading.current = false;
    if (uploaded.length) {
      // Show the new files where they land: at the top of the full list.
      setQuery('');
      setFilter('all');
      setSort('newest');
    }
    const text = [
      uploaded.length ? `Uploaded ${uploaded.length === 1 ? `“${uploaded[0]}”` : `${uploaded.length} images`}.` : '',
      failed.length ? `Not uploaded: ${failed.join('; ')}.` : '',
    ]
      .filter(Boolean)
      .join(' ');
    setNotice({ tone: failed.length ? 'error' : 'ok', text });
  }

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setDragDepth((d) => d + 1);
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setDragDepth(0);
    void uploadFiles(event.dataTransfer.files);
  }

  async function onDelete(item: MediaItem) {
    if (working.current) return;
    const live = item.usage.filter((u) => u.live);
    if (live.length) {
      setRowNote({
        id: item.id,
        tone: 'error',
        text: `“${item.originalName}” can’t be deleted while live content uses it: ${usageNames(live)}. Choose another image there first.`,
      });
      return;
    }
    const used = item.usage.length > 0;
    const ok = await confirm({
      title: `Delete “${item.originalName}”?`,
      message: used
        ? `Unpublished content uses it: ${usageNames(item.usage)}. It will show a broken image there until you choose another. This can’t be undone.`
        : 'Nothing uses this image. The file is removed for good.',
      confirmLabel: used ? 'Delete anyway' : 'Delete file',
      danger: true,
    });
    if (!ok) return;
    working.current = true;
    setBusyId(item.id);
    setRowNote(null);
    let result: Result;
    try {
      result = await actions.remove(item.id, used);
    } catch {
      result = { error: `“${item.originalName}” wasn’t deleted. Check your connection and try again.` };
    }
    working.current = false;
    setBusyId(null);
    if (!result?.error) setOpenId((current) => (current === item.id ? null : current));
    focusNotice.current = true;
    setNotice(
      result?.error
        ? { tone: 'error', text: result.error }
        : { tone: 'ok', text: result?.success ?? `Deleted “${item.originalName}”.` },
    );
  }

  async function onReplace(item: MediaItem) {
    if (working.current) return;
    const live = item.usage.filter((u) => u.live);
    if (live.length) {
      setRowNote({
        id: item.id,
        tone: 'error',
        text: `“${item.originalName}” can’t be replaced while live content uses it: ${usageNames(live)}. A replacement gets a new address, so the image would disappear there. Upload the new image, switch those places to it, then delete this one.`,
      });
      return;
    }
    if (item.usage.length) {
      const ok = await confirm({
        title: `Replace “${item.originalName}”?`,
        message: `A replacement gets a new address. Unpublished content that uses this image (${usageNames(item.usage)}) will show a broken image until you insert it again.`,
        confirmLabel: 'Choose a replacement',
      });
      if (!ok) return;
    }
    replaceTarget.current = { id: item.id, confirmed: item.usage.length > 0 };
    replaceInput.current?.click();
  }

  async function replaceWith(file: File | undefined) {
    const target = replaceTarget.current;
    replaceTarget.current = null;
    if (!file || !target || working.current) return;
    if (file.size > MAX_BYTES) {
      setRowNote({ id: target.id, tone: 'error', text: `${file.name} is larger than 15 MB.` });
      return;
    }
    const data = new FormData();
    data.append('file', file);
    if (target.confirmed) data.append('confirmDraftUse', '1');
    working.current = true;
    setBusyId(target.id);
    setRowNote(null);
    let result: Result;
    try {
      result = await actions.replace(target.id, data);
    } catch {
      result = { error: `${file.name} ${OFFLINE}` };
    }
    working.current = false;
    setBusyId(null);
    setRowNote({
      id: target.id,
      tone: result?.error ? 'error' : 'ok',
      text: result?.error ?? result?.success ?? 'Replaced.',
    });
  }

  async function copyAddress(item: MediaItem) {
    const url = `/media/${item.filename}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      setAnnouncement(`Copied ${url}`);
      window.setTimeout(() => setCopiedId((current) => (current === item.id ? null : current)), 1600);
    } catch {
      setRowNote({ id: item.id, tone: 'error', text: `Couldn’t copy to the clipboard. The address is ${url}` });
    }
  }

  const dragging = dragDepth > 0;
  const filtered = query.trim() !== '' || filter !== 'all';

  return (
    <div className="space-y-6">
      <div
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={() => setDragDepth((d) => Math.max(0, d - 1))}
        onDrop={onDrop}
        className={cn(
          'flex flex-col gap-4 rounded-md border border-dashed px-5 py-5 transition-colors sm:flex-row sm:items-center',
          dragging ? 'border-accent bg-accent/5' : 'border-border',
        )}
      >
        <FiUploadCloud aria-hidden className={cn('h-6 w-6 shrink-0', dragging ? 'text-accent' : 'text-ink-muted')} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-ink" aria-live="polite">
            {progress
              ? `Uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…`
              : dragging
                ? 'Drop to upload.'
                : 'Drop images here, or choose them from your computer.'}
          </p>
          <p className="mt-0.5 text-xs text-ink-muted">
            JPEG, PNG, WebP, AVIF, GIF or TIFF, up to 15 MB each. Saved as WebP up to 1600 px wide, with an AVIF copy when
            possible.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!uploading.current) uploadInput.current?.click();
          }}
          aria-disabled={progress ? true : undefined}
          className={buttonClass('primary')}
        >
          <FiUploadCloud aria-hidden className="h-4 w-4" />
          {progress ? 'Uploading…' : 'Choose images'}
        </button>
        <input
          ref={uploadInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = '';
            void uploadFiles(files);
          }}
        />
        <input
          ref={replaceInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            void replaceWith(file);
          }}
        />
      </div>

      <div ref={noticeRef} tabIndex={-1} className="empty:hidden">
        {notice && (
          <Notice tone={notice.tone}>
            <div className="flex items-start justify-between gap-3">
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss"
                className={buttonClass('quiet', 'icon-sm', '-my-1.5 -mr-1.5 normal-case')}
              >
                <FiX aria-hidden className="h-4 w-4" />
              </button>
            </div>
          </Notice>
        )}
      </div>
      <p className="sr-only" role="status">
        {announcement}
      </p>

      {items.length === 0 ? (
        <EmptyState title="The library is empty">
          Upload images to use in articles, series covers and projects. Each one keeps its alt text, caption and credit
          here.
        </EmptyState>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[12rem] flex-1 space-y-1.5 sm:max-w-sm">
              <label htmlFor="media-search" className={labelText}>
                Search
              </label>
              <div className="relative">
                <FiSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  id="media-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Name, alt text or caption"
                  autoComplete="off"
                  className={cn(inputClass, 'h-9 pl-9')}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="media-filter" className={labelText}>
                Show
              </label>
              <select
                id="media-filter"
                value={filter}
                onChange={(event) => setFilter(event.target.value as Filter)}
                className={cn(selectClass, 'w-auto min-w-[11rem]')}
              >
                <option value="all">All files ({items.length})</option>
                <option value="used">In use ({counts.used})</option>
                <option value="unused">Not used ({items.length - counts.used})</option>
                <option value="no-alt">Missing alt text ({counts.noAlt})</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="media-sort" className={labelText}>
                Sort
              </label>
              <select
                id="media-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className={cn(selectClass, 'w-auto min-w-[9.5rem]')}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name">Name, A–Z</option>
                <option value="name-desc">Name, Z–A</option>
                <option value="largest">Largest first</option>
                <option value="smallest">Smallest first</option>
              </select>
            </div>
            <p className="ml-auto pb-2 font-mono text-xs tabular-nums text-ink-muted" aria-live="polite">
              {filtered ? `${visible.length} of ${items.length}` : `${items.length} ${items.length === 1 ? 'file' : 'files'}`}
            </p>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title="No files match"
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                  className={buttonClass('secondary')}
                >
                  Show all files
                </button>
              }
            >
              Nothing in the library fits this search and filter.
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[22rem] border-collapse text-sm">
                <caption className="sr-only">Media files</caption>
                <thead>
                  <tr>
                    <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                      File
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'hidden w-56 pr-4 md:table-cell')}>
                      Alt text
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'hidden w-48 pr-4 sm:table-cell')}>
                      Used in
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'hidden w-28 pr-4 lg:table-cell')}>
                      Added
                    </th>
                    <th scope="col" className={cn(ledgerHead, 'text-right')}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const open = openId === item.id;
                    const note = rowNote?.id === item.id ? rowNote : null;
                    const busy = busyId === item.id;
                    const cell = cn(ledgerCell, (open || note) && 'border-b-0');
                    return (
                      <Fragment key={item.id}>
                        <tr className={cn(!open && !note && 'hover:bg-surface', busy && 'opacity-60')}>
                          <td className={cn(cell, 'w-full max-w-0 pr-4')}>
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="image-well relative block h-12 w-16 shrink-0 overflow-hidden rounded-sm border border-border bg-surface">
                                <RevealImg
                                  src={`/media/${item.filename}`}
                                  alt=""
                                  width={64}
                                  height={48}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover"
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink" title={item.originalName}>
                                  {item.originalName}
                                </p>
                                <p className="truncate font-mono text-xs tabular-nums text-ink-muted">
                                  {typeLabel(item.mime)} · {dimensions(item)} · {formatSize(item.sizeBytes)}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 md:hidden">
                                  {!item.alt.trim() && <NoAltMark />}
                                  <span className="text-xs text-ink-secondary sm:hidden">{shortUsage(item.usage)}</span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className={cn(cell, 'hidden pr-4 md:table-cell')}>
                            {item.alt.trim() ? (
                              <p className="line-clamp-2 text-ink-secondary">{item.alt}</p>
                            ) : (
                              <NoAltMark />
                            )}
                          </td>
                          <td className={cn(cell, 'hidden max-w-[12rem] pr-4 sm:table-cell')}>
                            <UsageSummary usage={item.usage} />
                          </td>
                          <td className={cn(cell, 'hidden whitespace-nowrap pr-4 font-mono text-xs text-ink-muted lg:table-cell')}>
                            <span title={item.addedFull}>{item.added}</span>
                          </td>
                          <td className={cn(cell, 'whitespace-nowrap text-right')}>
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => void copyAddress(item)}
                                aria-label={`Copy the address of ${item.originalName}`}
                                title={copiedId === item.id ? 'Copied' : 'Copy address'}
                                className={buttonClass('quiet', 'icon-sm')}
                              >
                                {copiedId === item.id ? (
                                  <FiCheck aria-hidden className="h-4 w-4 text-ink" />
                                ) : (
                                  <FiCopy aria-hidden className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => void onReplace(item)}
                                aria-disabled={busy || undefined}
                                aria-label={`Replace ${item.originalName}`}
                                title="Replace"
                                className={buttonClass('quiet', 'icon-sm')}
                              >
                                <FiRefreshCw aria-hidden className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenId((current) => (current === item.id ? null : item.id));
                                  if (note) setRowNote(null);
                                }}
                                aria-expanded={open}
                                aria-controls={`media-details-${item.id}`}
                                className={buttonClass('quiet', 'sm', 'max-sm:w-8 max-sm:px-0')}
                              >
                                <span className="sr-only sm:not-sr-only">Details</span>
                                <span className="sr-only"> for {item.originalName}</span>
                                <FiChevronDown aria-hidden className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
                              </button>
                              <button
                                type="button"
                                onClick={() => void onDelete(item)}
                                aria-disabled={busy || undefined}
                                aria-label={`Delete ${item.originalName}`}
                                title="Delete"
                                className={buttonClass('danger', 'icon-sm')}
                              >
                                <FiTrash2 aria-hidden className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                        {open && (
                          <tr id={`media-details-${item.id}`}>
                            <td colSpan={5} className={cn('pb-6 pt-2', !note && 'border-b border-border')}>
                              <MediaDetailsPanel item={item} onSave={actions.saveDetails} />
                            </td>
                          </tr>
                        )}
                        {note && (
                          <tr>
                            <td colSpan={5} className="border-b border-border pb-4 pt-1">
                              <Notice tone={note.tone}>
                                <div className="flex items-start justify-between gap-3">
                                  <span>{note.text}</span>
                                  <button
                                    type="button"
                                    onClick={() => setRowNote(null)}
                                    aria-label="Dismiss"
                                    className={buttonClass('quiet', 'icon-sm', '-my-1.5 -mr-1.5 normal-case')}
                                  >
                                    <FiX aria-hidden className="h-4 w-4" />
                                  </button>
                                </div>
                              </Notice>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
