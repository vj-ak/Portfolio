'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheck, FiCopy, FiRefreshCw, FiSearch, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { useConfirm } from './ConfirmDialog';

export type MediaItem = {
  id: number;
  filename: string;
  originalName: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  alt: string;
};

type Props = {
  items: MediaItem[];
  actions: {
    upload: (formData: FormData) => Promise<{ error?: string; success?: string } | null>;
    remove: (id: number) => Promise<void>;
    replace: (id: number, formData: FormData) => Promise<void>;
    setAlt: (id: number, alt: string) => Promise<void>;
  };
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type SortKey = 'newest' | 'oldest' | 'name' | 'name-desc' | 'largest' | 'smallest';

const sorters: Record<SortKey, (a: MediaItem, b: MediaItem) => number> = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  name: (a, b) => a.originalName.localeCompare(b.originalName),
  'name-desc': (a, b) => b.originalName.localeCompare(a.originalName),
  largest: (a, b) => b.sizeBytes - a.sizeBytes,
  smallest: (a, b) => a.sizeBytes - b.sizeBytes,
};

export function MediaManager({ items, actions }: Props) {
  const router = useRouter();
  const confirm = useConfirm();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [dragOver, setDragOver] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const uploadInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceTargetId = useRef<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(
          (m) => m.originalName.toLowerCase().includes(q) || m.alt.toLowerCase().includes(q),
        )
      : [...items];
    return list.sort(sorters[sort]);
  }, [items, query, sort]);

  function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    const fd = new FormData();
    for (const f of list) fd.append('files', f);
    setMessage(null);
    start(async () => {
      const res = await actions.upload(fd);
      setMessage(res?.error ?? res?.success ?? null);
      router.refresh();
    });
  }

  function remove(id: number) {
    void confirm({
      title: 'Delete this file?',
      message: 'This permanently removes the image from your library.',
      confirmLabel: 'Delete',
      danger: true,
    }).then((ok) => {
      if (!ok) return;
      start(async () => {
        await actions.remove(id);
        router.refresh();
      });
    });
  }

  function pickReplace(id: number) {
    replaceTargetId.current = id;
    replaceInput.current?.click();
  }

  function replace(files: FileList | null) {
    const file = files?.[0];
    const id = replaceTargetId.current;
    if (!file || id == null) return;
    const fd = new FormData();
    fd.append('file', file);
    start(async () => {
      await actions.replace(id, fd);
      router.refresh();
    });
  }

  function copyUrl(item: MediaItem) {
    const url = `/media/${item.filename}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((v) => (v === item.id ? null : v)), 1500);
  }

  function saveAlt(item: MediaItem, value: string) {
    if (value === item.alt) return;
    start(async () => {
      await actions.setAlt(item.id, value);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          upload(e.dataTransfer.files);
        }}
        onClick={() => uploadInput.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
          dragOver ? 'border-accent bg-accent/5' : 'border-border bg-surface hover:border-accent/60'
        }`}
      >
        <FiUploadCloud className="h-7 w-7 text-ink-muted" />
        <p className="text-body text-ink">
          {pending ? 'Working…' : 'Drop images here, or click to upload'}
        </p>
        <p className="text-caption text-ink-muted">
          JPEG, PNG, WebP, AVIF, GIF · optimized to WebP/AVIF · max 15 MB
        </p>
        <input
          ref={uploadInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            upload(e.target.files ?? []);
            e.target.value = '';
          }}
        />
        <input
          ref={replaceInput}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            replace(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {message && <p className="text-caption text-ink-secondary">{message}</p>}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or alt text"
            className="w-full rounded-md border border-border bg-elevated py-2 pl-9 pr-3 text-body text-ink outline-none focus:border-accent"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="Sort media"
          className="rounded-md border border-border bg-elevated px-3 py-2 text-caption text-ink outline-none focus:border-accent sm:w-48"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
          <option value="name-desc">Name Z–A</option>
          <option value="largest">Largest first</option>
          <option value="smallest">Smallest first</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface px-5 py-8 text-body text-ink-secondary">
          {items.length === 0 ? 'No media yet. Upload your first image above.' : 'No matches.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="relative aspect-[16/10] bg-elevated">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/media/${item.filename}`}
                  alt={item.alt || item.originalName}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="space-y-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-caption text-ink" title={item.originalName}>
                    {item.originalName}
                  </p>
                  <p className="text-[0.7rem] text-ink-muted">
                    {item.width}×{item.height} · {formatSize(item.sizeBytes)}
                  </p>
                </div>
                <input
                  defaultValue={item.alt}
                  placeholder="Alt text"
                  onBlur={(e) => saveAlt(item, e.target.value)}
                  className="w-full rounded border border-border bg-elevated px-2 py-1 text-caption text-ink outline-none focus:border-accent"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => copyUrl(item)}
                    className="inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-[0.7rem] font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
                  >
                    {copiedId === item.id ? <FiCheck className="h-3.5 w-3.5" /> : <FiCopy className="h-3.5 w-3.5" />}
                    {copiedId === item.id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => pickReplace(item.id)}
                    className="inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-[0.7rem] font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
                  >
                    <FiRefreshCw className="h-3.5 w-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-[0.7rem] font-mono uppercase tracking-wider text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                  >
                    <FiTrash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
