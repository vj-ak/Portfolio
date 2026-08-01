import Link from 'next/link';
import { FiEdit3, FiFileText, FiPlus } from 'react-icons/fi';
import { countByStatus, listPosts } from '@/lib/repositories/posts';

export const dynamic = 'force-dynamic';

export default async function OverviewPage() {
  const counts = await countByStatus();
  const recent = (await listPosts()).slice(0, 5);
  const total = counts.draft + counts.published + counts.scheduled + counts.archived;

  const stats = [
    { label: 'Total', value: total },
    { label: 'Published', value: counts.published },
    { label: 'Drafts', value: counts.draft },
    { label: 'Archived', value: counts.archived },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h2 text-ink">Overview</h1>
          <p className="mt-1 text-body text-ink-secondary">Your publishing at a glance.</p>
        </div>
        <Link
          href="/admin/blogs/new"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          <FiPlus className="h-4 w-4" />
          New post
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-surface p-5">
            <div className="font-display text-h2 text-ink">{s.value}</div>
            <div className="mt-1 text-caption font-mono uppercase tracking-wider text-ink-muted">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center gap-2 text-caption font-mono uppercase tracking-wider text-ink-muted">
          <FiFileText className="h-4 w-4" />
          Recent posts
        </div>
        <div className="divide-y divide-border rounded-lg border border-border bg-surface">
          {recent.length === 0 && (
            <p className="px-5 py-6 text-body text-ink-secondary">
              No posts yet.{' '}
              <Link href="/admin/blogs/new" className="text-accent hover:underline">
                Write your first one.
              </Link>
            </p>
          )}
          {recent.map((post) => (
            <Link
              key={post.id}
              href={`/admin/blogs/${post.id}`}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-elevated"
            >
              <div className="min-w-0">
                <div className="truncate text-body text-ink">{post.title}</div>
                <div className="mt-0.5 text-caption text-ink-muted">/{post.slug}</div>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge status={post.status} />
                <FiEdit3 className="h-4 w-4 text-ink-muted" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: 'bg-green-500/15 text-green-700 dark:text-green-400',
    draft: 'bg-ink/10 text-ink-secondary',
    scheduled: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    archived: 'bg-amber-500/15 text-amber-700 dark:text-amber-500',
  };
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-mono uppercase tracking-wider ${styles[status] ?? styles.draft}`}
    >
      {status}
    </span>
  );
}
