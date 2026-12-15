import { findMediaUsage, listMedia } from '@/lib/repositories/media';
import { MediaManager, type MediaItem } from '@/components/admin/MediaManager';
import { Notice, PageHeader, formatDate, formatDateTime } from '@/components/studio/ui';
import { deleteMediaAction, replaceMediaAction, saveMediaDetailsAction, uploadMediaAction } from './actions';

export const metadata = { title: 'Media' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function MediaPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, rows] = await Promise.all([searchParams, listMedia()]);
  const usage = await Promise.all(rows.map((m) => findMediaUsage(m.filename)));

  const items: MediaItem[] = rows.map((m, i) => ({
    id: m.id,
    filename: m.filename,
    originalName: m.originalName,
    mime: m.mime,
    width: m.width,
    height: m.height,
    sizeBytes: m.sizeBytes,
    hasAvif: m.hasAvif,
    alt: m.alt,
    caption: m.caption,
    credit: m.credit,
    added: formatDate(m.createdAt),
    addedFull: formatDateTime(m.createdAt),
    usage: usage[i],
  }));

  const total = rows.reduce((n, m) => n + m.sizeBytes, 0);
  const unused = usage.filter((u) => u.length === 0).length;
  const notice = first(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Media"
        description={
          items.length
            ? `${items.length} ${items.length === 1 ? 'file' : 'files'} · ${formatSize(total)}${unused ? ` · ${unused} not used anywhere` : ''}`
            : 'Images for articles, series covers and projects.'
        }
      />
      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/media">
          {notice}
        </Notice>
      )}
      <MediaManager
        items={items}
        actions={{
          upload: uploadMediaAction,
          remove: deleteMediaAction,
          replace: replaceMediaAction,
          saveDetails: saveMediaDetailsAction,
        }}
      />
    </div>
  );
}
