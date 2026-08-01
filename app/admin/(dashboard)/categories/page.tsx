import { FiTrash2 } from 'react-icons/fi';
import { countPostsPerCategory, listCategories } from '@/lib/repositories/categories';
import { CategoryCreateForm } from '@/components/admin/CategoryCreateForm';
import { createCategoryAction, deleteCategoryAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function CategoriesPage() {
  const [cats, counts] = await Promise.all([listCategories(), countPostsPerCategory()]);

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Categories</h1>
        <p className="mt-1 text-body text-ink-secondary">Organize posts into sections.</p>
      </div>

      <CategoryCreateForm action={createCategoryAction} />

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {cats.length === 0 && (
          <p className="px-5 py-6 text-body text-ink-secondary">No categories yet.</p>
        )}
        {cats.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <div className="truncate text-body text-ink">{c.name}</div>
              <div className="mt-0.5 text-caption text-ink-muted">
                /{c.slug} · {counts[c.id] ?? 0} {(counts[c.id] ?? 0) === 1 ? 'post' : 'posts'}
              </div>
            </div>
            <form action={deleteCategoryAction.bind(null, c.id)}>
              <button
                type="submit"
                aria-label={`Delete ${c.name}`}
                className="rounded border border-border p-1.5 text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
              >
                <FiTrash2 className="h-4 w-4" />
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
