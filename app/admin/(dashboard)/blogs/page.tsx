import Link from 'next/link';
import { FiPlus, FiStar } from 'react-icons/fi';
import { listPosts } from '@/lib/repositories/posts';

export const dynamic = 'force-dynamic';

const dateFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export default async function BlogsPage() {
  const posts = (await listPosts()).sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h2 text-ink">Blogs</h1>
          <p className="mt-1 text-body text-ink-secondary">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'}
          </p>
        </div>
        <Link
          href="/admin/blogs/new"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          <FiPlus className="h-4 w-4" />
          New post
        </Link>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {posts.length === 0 && (
          <p className="px-5 py-8 text-body text-ink-secondary">
            No posts yet.{' '}
            <Link href="/admin/blogs/new" className="text-accent hover:underline">
              Create your first post.
            </Link>
          </p>
        )}
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/admin/blogs/${post.id}`}
            className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-elevated"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {post.pinned && (
                  <FiStar className="h-3.5 w-3.5 shrink-0 fill-accent text-accent" aria-label="Pinned" />
                )}
                <span className="truncate text-body text-ink">{post.title || 'Untitled'}</span>
              </div>
              <div className="mt-0.5 text-caption text-ink-muted">
                /{post.slug} · updated {dateFmt.format(post.updatedAt)}
              </div>
            </div>
            <StatusBadge status={post.status} />
          </Link>
        ))}
      </div>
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
      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.7rem] font-mono uppercase tracking-wider ${styles[status] ?? styles.draft}`}
    >
      {status}
    </span>
  );
}
