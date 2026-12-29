import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { listExperience } from '@/lib/repositories/experience';
import { ExperienceForm } from '@/components/admin/ExperienceForm';
import { EmptyState, PageHeader } from '@/components/studio/ui';
import { iconBtn, iconBtnDanger } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import {
  createExperienceAction,
  deleteExperienceAction,
  moveExperienceAction,
  updateExperienceAction,
} from './actions';

export const metadata = { title: 'Experience' };

export const dynamic = 'force-dynamic';

export default async function ExperiencePage() {
  const items = await listExperience();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="Experience" description="Roles and outcomes shown on your homepage, in this order." />

      <details className="group border-y border-border py-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
          <FiPlus aria-hidden className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
          Add a role
        </summary>
        <div className="mt-4">
          <ExperienceForm action={createExperienceAction} submitLabel="Add role" />
        </div>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No roles yet">Open Add a role to put your first position on the homepage.</EmptyState>
      ) : (
        <ul className="border-t border-border">
          {items.map((it, i) => (
            <li key={it.id} className="space-y-4 border-b border-border py-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-ink">
                    {it.role} · {it.company}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-ink-muted">{it.period}</p>
                </div>
                <div className="flex items-center gap-1">
                  <form action={moveExperienceAction.bind(null, it.id, -1)}>
                    <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Move ${it.role} up`}>
                      <FiChevronUp aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={moveExperienceAction.bind(null, it.id, 1)}>
                    <button
                      type="submit"
                      disabled={i === items.length - 1}
                      className={iconBtn}
                      aria-label={`Move ${it.role} down`}
                    >
                      <FiChevronDown aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={deleteExperienceAction.bind(null, it.id)}>
                    <ConfirmSubmit
                      title={`Delete ${it.role} at ${it.company}?`}
                      message="The role leaves the experience ledger. This can’t be undone."
                      confirmLabel="Delete"
                      danger
                      className={iconBtnDanger}
                      aria-label={`Delete ${it.role} at ${it.company}`}
                    >
                      <FiTrash2 aria-hidden className="h-4 w-4" />
                    </ConfirmSubmit>
                  </form>
                </div>
              </div>
              <ExperienceForm
                action={updateExperienceAction.bind(null, it.id)}
                submitLabel="Save changes"
                initial={{
                  company: it.company,
                  client: it.client,
                  clientPeriod: it.clientPeriod,
                  clientOutcomes: it.clientOutcomes,
                  role: it.role,
                  period: it.period,
                  location: it.location,
                  type: it.type,
                  current: it.current,
                  outcomes: it.outcomes,
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
