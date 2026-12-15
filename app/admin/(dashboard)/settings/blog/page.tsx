import { getBlogSettings } from '@/lib/blog-settings';
import { listCategories } from '@/lib/repositories/categories';
import { BlogSettingsForm, type BlogCategoryOption } from '@/components/admin/BlogSettingsForm';
import { Notice, PageHeader } from '@/components/studio/ui';
import { categoryTree } from '../../categories/tree';
import { SettingsTabs } from '../SettingsTabs';
import { saveBlogSettingsAction } from '../actions';

export const metadata = { title: 'Blog settings' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function BlogSettingsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, settings, categories] = await Promise.all([searchParams, getBlogSettings(), listCategories()]);

  const options: BlogCategoryOption[] = categoryTree(categories).map((c) => ({
    id: c.id,
    name: c.name,
    depth: c.depth,
    isActive: c.isActive,
  }));
  const missingDefaultCategory =
    settings.defaultCategoryId !== null && !options.some((c) => c.id === settings.defaultCategoryId);
  const notice = first(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Defaults for new articles, the rules they must pass to publish, and how the editor behaves."
      />
      <SettingsTabs active="blog" />
      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/settings/blog">
          {notice}
        </Notice>
      )}
      <BlogSettingsForm
        action={saveBlogSettingsAction}
        initial={settings}
        categories={options}
        missingDefaultCategory={missingDefaultCategory}
      />
    </div>
  );
}
