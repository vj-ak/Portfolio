import { listTagCounts } from '@/lib/repositories/tags';
import { TagsEditor } from '@/components/admin/TagsEditor';
import { deleteTagAction, renameTagAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function TagsPage() {
  const tags = await listTagCounts();

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Tags</h1>
        <p className="mt-1 text-body text-ink-secondary">
          Rename or remove tags across all posts.
        </p>
      </div>
      <TagsEditor tags={tags} actions={{ rename: renameTagAction, remove: deleteTagAction }} />
    </div>
  );
}
