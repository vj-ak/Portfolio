import Link from 'next/link';
import { FiChevronDown, FiChevronUp, FiPlus, FiStar } from 'react-icons/fi';
import { listProjects } from '@/lib/repositories/projects';
import { EmptyState, PageHeader, buttonClass } from '@/components/studio/ui';
import { iconBtn } from '@/components/admin/ui';
import { moveProjectAction } from './actions';

export const metadata = { title: 'Projects' };

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const items = await listProjects();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Projects"
        description={`${items.length} ${items.length === 1 ? 'project' : 'projects'}, in the order the site shows them.`}
        actions={
          <Link href="/admin/projects/new" className={buttonClass('primary')}>
            <FiPlus aria-hidden className="h-4 w-4" />
            New project
          </Link>
        }
      />

      {items.length === 0 ? (
        <EmptyState title="No projects yet">
          Add a project with New project. Each one gets a case-study page and a row in the site’s project index.
        </EmptyState>
      ) : (
        <ul className="border-t border-border">
          {items.map((it, i) => (
            <li key={it.id} className="flex items-center justify-between gap-4 border-b border-border py-3">
              <Link href={`/admin/projects/${it.id}`} className="group min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-medium text-ink transition-colors group-hover:text-accent">
                    {it.title}
                  </span>
                  {it.featured && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-border px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none text-ink-secondary">
                      <FiStar aria-hidden className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate font-mono text-xs text-ink-muted">
                  /{it.slug} · {it.category}
                </span>
              </Link>
              <div className="flex items-center gap-1">
                <form action={moveProjectAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Move ${it.title} up`}>
                    <FiChevronUp aria-hidden className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveProjectAction.bind(null, it.id, 1)}>
                  <button
                    type="submit"
                    disabled={i === items.length - 1}
                    className={iconBtn}
                    aria-label={`Move ${it.title} down`}
                  >
                    <FiChevronDown aria-hidden className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
