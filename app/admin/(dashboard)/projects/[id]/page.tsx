import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft, FiTrash2 } from 'react-icons/fi';
import { getProjectById } from '@/lib/repositories/projects';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { PageHeader, buttonClass, navLinkClass } from '@/components/studio/ui';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import { deleteProjectAction, updateProjectAction } from '../actions';

export const metadata = { title: 'Edit project' };

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pid = Number(id);
  const p = Number.isFinite(pid) ? await getProjectById(pid) : undefined;
  if (!p) notFound();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Edit project"
        description={p.title}
        actions={
          <>
            <Link href="/admin/projects" className={navLinkClass}>
              <FiArrowLeft aria-hidden className="h-4 w-4" />
              All projects
            </Link>
            <form action={deleteProjectAction.bind(null, p.id)}>
              <ConfirmSubmit
                title={`Delete “${p.title}”?`}
                message="The project and its case study leave the site. This can’t be undone."
                confirmLabel="Delete"
                danger
                className={buttonClass('danger', 'sm')}
              >
                <FiTrash2 aria-hidden className="h-4 w-4" />
                Delete
              </ConfirmSubmit>
            </form>
          </>
        }
      />
      <ProjectForm
        action={updateProjectAction.bind(null, p.id)}
        submitLabel="Save changes"
        initial={{
          title: p.title,
          slug: p.slug,
          year: p.year,
          role: p.role,
          category: p.category,
          summary: p.summary,
          tech: p.tech,
          featured: p.featured,
          image: p.image,
          imageAlt: p.imageAlt,
          linksGithub: p.links.github ?? '',
          linksLive: p.links.live ?? '',
          problem: p.problem ?? '',
          challenge: p.challenge ?? '',
          approach: p.approach,
          architectureSummary: p.architectureSummary ?? '',
          pipeline: (p.architectureDiagram?.pipeline ?? []).map((n) => ({
            label: n.label,
            sub: n.sub ?? '',
            kind: n.kind ?? 'service',
          })),
          stores: (p.architectureDiagram?.stores ?? []).map((s) => ({ label: s.label, sub: s.sub ?? '' })),
          impact: p.impact.map((m) => ({ value: m.value, label: m.label })),
          timeline: p.timeline.map((t) => ({ phase: t.phase, detail: t.detail })),
          lessons: p.lessons,
          screens: p.screens.map((s) => ({ src: s.src, alt: s.alt, caption: s.caption })),
        }}
      />
    </div>
  );
}
