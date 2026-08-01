import Link from 'next/link';
import { FiChevronDown, FiChevronUp, FiPlus, FiStar } from 'react-icons/fi';
import { listProjects } from '@/lib/repositories/projects';
import { iconBtn } from '@/components/admin/ui';
import { moveProjectAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const items = await listProjects();

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-h2 text-ink">Projects</h1>
          <p className="mt-1 text-body text-ink-secondary">
            {items.length} {items.length === 1 ? 'project' : 'projects'}
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover"
        >
          <FiPlus className="h-4 w-4" />
          New project
        </Link>
      </div>

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {items.length === 0 && (
          <p className="px-5 py-6 text-body text-ink-secondary">No projects yet.</p>
        )}
        {items.map((it, i) => (
          <div key={it.id} className="flex items-center justify-between gap-4 px-5 py-4">
            <Link href={`/admin/projects/${it.id}`} className="min-w-0 flex-1">
              <div className="flex items-center gap-2 truncate text-body text-ink">
                {it.title}
                {it.featured && <FiStar className="h-3.5 w-3.5 shrink-0 text-accent" />}
              </div>
              <div className="text-caption text-ink-muted">
                /{it.slug} · {it.category}
              </div>
            </Link>
            <div className="flex items-center gap-1">
              <form action={moveProjectAction.bind(null, it.id, -1)}>
                <button type="submit" disabled={i === 0} className={iconBtn} aria-label="Move up">
                  <FiChevronUp className="h-4 w-4" />
                </button>
              </form>
              <form action={moveProjectAction.bind(null, it.id, 1)}>
                <button type="submit" disabled={i === items.length - 1} className={iconBtn} aria-label="Move down">
                  <FiChevronDown className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
