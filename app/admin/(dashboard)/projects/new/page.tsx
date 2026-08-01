import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { createProjectAction } from '../actions';

export default function NewProjectPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
        >
          <FiArrowLeft className="h-4 w-4" />
          Projects
        </Link>
        <h1 className="mt-4 font-display text-h2 text-ink">New project</h1>
      </div>
      <ProjectForm action={createProjectAction} submitLabel="Create project" />
    </div>
  );
}
