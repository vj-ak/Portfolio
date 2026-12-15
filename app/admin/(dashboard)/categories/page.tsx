import { FiPlus } from 'react-icons/fi';
import { countPostsPerCategory, listCategories } from '@/lib/repositories/categories';
import { CategoryForm, CategoryLedger, type CategoryRowData } from '@/components/admin/CategoryManager';
import { Notice, PageHeader, Section, buttonClass } from '@/components/studio/ui';
import { createCategoryAction, deleteCategoryAction, updateCategoryAction } from './actions';
import { categoryTree } from './tree';

export const metadata = { title: 'Categories' };

export const dynamic = 'force-dynamic';

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

function count(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [params, categories, counts] = await Promise.all([searchParams, listCategories(), countPostsPerCategory()]);

  const rows: CategoryRowData[] = categoryTree(categories).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    parentId: c.parentId,
    parentName: c.parentName,
    sortOrder: c.sortOrder,
    isActive: c.isActive,
    depth: c.depth,
    articles: counts[c.id] ?? 0,
    children: c.childCount,
  }));

  const inactive = rows.filter((r) => !r.isActive).length;
  const filed = rows.reduce((n, r) => n + r.articles, 0);
  const notice = first(params.notice);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Categories"
        description={
          rows.length
            ? `${count(rows.length, 'category', 'categories')}${inactive ? `, ${inactive} inactive` : ''} · ${count(filed, 'article')} filed`
            : 'Sort articles into sections, and nest sections where it helps.'
        }
        actions={
          rows.length > 0 && (
            <a href="#new-category" className={buttonClass('secondary', 'sm', 'lg:hidden')}>
              <FiPlus aria-hidden className="h-4 w-4" />
              New category
            </a>
          )
        }
      />

      {notice && (
        <Notice tone={first(params.tone) === 'error' ? 'error' : 'ok'} dismissHref="/admin/categories">
          {notice}
        </Notice>
      )}

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
        <div className="min-w-0">
          <CategoryLedger rows={rows} update={updateCategoryAction} remove={deleteCategoryAction} />
        </div>

        <div id="new-category" className="scroll-mt-20 lg:sticky lg:top-20">
          <Section id="new-category" title="New category">
            <div className="pt-4">
              <CategoryForm mode="create" rows={rows} action={createCategoryAction} />
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
