import { listTagCounts } from '@/lib/repositories/tags';
import { TagsEditor } from '@/components/admin/TagsEditor';
import { Notice, PageHeader } from '@/components/studio/ui';
import { deleteTagAction, renameTagAction } from './actions';

export const metadata = { title: 'Tags' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function TagsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, tags] = await Promise.all([searchParams, listTagCounts()]);
  const notice = first(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tags"
        description={
          tags.length
            ? 'Edit a name and press Enter to rename it on every article that uses it. Renaming onto an existing tag merges the two.'
            : 'Topics that cut across categories, added to each article in its details.'
        }
      />
      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/tags">
          {notice}
        </Notice>
      )}
      <TagsEditor tags={tags} actions={{ rename: renameTagAction, remove: deleteTagAction }} />
    </div>
  );
}
