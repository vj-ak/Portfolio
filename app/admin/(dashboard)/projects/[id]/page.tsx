import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { getProjectById } from '@/lib/repositories/projects';
import { ProjectForm } from '@/components/admin/ProjectForm';
import { deleteProjectAction, updateProjectAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pid = Number(id);
  const p = Number.isFinite(pid) ? await getProjectById(pid) : undefined;
  if (!p) notFound();

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
          >
            <FiArrowLeft className="h-4 w-4" />
            Projects
          </Link>
          <h1 className="mt-4 font-display text-h2 text-ink">Edit project</h1>
        </div>
        <form action={deleteProjectAction.bind(null, p.id)}>
          <button
            type="submit"
            className="text-caption text-red-600 transition-colors hover:underline dark:text-red-400"
          >
            Delete
          </button>
        </form>
      </div>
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
