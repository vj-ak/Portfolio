import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { PageHeader, navLinkClass } from '@/components/studio/ui';
import { createProjectAction } from '../actions';

export const metadata = { title: 'New project' };

export default function NewProjectPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="New project"
        actions={
          <Link href="/admin/projects" className={navLinkClass}>
            <FiArrowLeft aria-hidden className="h-4 w-4" />
            All projects
          </Link>
        }
      />
      <ProjectForm action={createProjectAction} submitLabel="Create project" />
    </div>
  );
}
