import { FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { listExperience } from '@/lib/repositories/experience';
import { ExperienceForm } from '@/components/admin/ExperienceForm';
import { iconBtn, iconBtnDanger, labelClass } from '@/components/admin/ui';
import {
  createExperienceAction,
  deleteExperienceAction,
  moveExperienceAction,
  updateExperienceAction,
} from './actions';

export const dynamic = 'force-dynamic';

export default async function ExperiencePage() {
  const items = await listExperience();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Experience</h1>
        <p className="mt-1 text-body text-ink-secondary">Roles and outcomes shown on your homepage.</p>
      </div>

      <details className="rounded-lg border border-border bg-surface p-5">
        <summary className={`cursor-pointer ${labelClass}`}>Add a role</summary>
        <div className="mt-4">
          <ExperienceForm action={createExperienceAction} submitLabel="Add role" />
        </div>
      </details>

      <div className="space-y-4">
        {items.map((it, i) => (
          <div key={it.id} className="space-y-3 rounded-lg border border-border bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-body text-ink">
                  {it.role} · {it.company}
                </div>
                <div className="text-caption text-ink-muted">{it.period}</div>
              </div>
              <div className="flex items-center gap-1">
                <form action={moveExperienceAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label="Move up">
                    <FiChevronUp className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveExperienceAction.bind(null, it.id, 1)}>
                  <button type="submit" disabled={i === items.length - 1} className={iconBtn} aria-label="Move down">
                    <FiChevronDown className="h-4 w-4" />
                  </button>
                </form>
                <form action={deleteExperienceAction.bind(null, it.id)}>
                  <button type="submit" className={iconBtnDanger} aria-label="Delete">
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <ExperienceForm
              action={updateExperienceAction.bind(null, it.id)}
              submitLabel="Save changes"
              initial={{
                company: it.company,
                role: it.role,
                period: it.period,
                location: it.location,
                type: it.type,
                current: it.current,
                outcomes: it.outcomes,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
