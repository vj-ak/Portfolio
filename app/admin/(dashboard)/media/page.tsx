import { listMedia } from '@/lib/repositories/media';
import { MediaManager } from '@/components/admin/MediaManager';
import {
  deleteMediaAction,
  replaceMediaAction,
  setAltAction,
  uploadMediaAction,
} from './actions';

export const dynamic = 'force-dynamic';

export default async function MediaPage() {
  const rows = await listMedia();
  const items = rows.map((m) => ({
    id: m.id,
    filename: m.filename,
    originalName: m.originalName,
    width: m.width,
    height: m.height,
    sizeBytes: m.sizeBytes,
    alt: m.alt,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Media</h1>
        <p className="mt-1 text-body text-ink-secondary">
          {items.length} {items.length === 1 ? 'file' : 'files'}
        </p>
      </div>
      <MediaManager
        items={items}
        actions={{
          upload: uploadMediaAction,
          remove: deleteMediaAction,
          replace: replaceMediaAction,
          setAlt: setAltAction,
        }}
      />
    </div>
  );
}
