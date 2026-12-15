import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { listCapabilities } from '@/lib/repositories/capabilities';
import { CapabilityForm } from '@/components/admin/CapabilityForm';
import { EmptyState, PageHeader } from '@/components/studio/ui';
import { iconBtn, iconBtnDanger } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import {
  createCapabilityAction,
  deleteCapabilityAction,
  moveCapabilityAction,
  updateCapabilityAction,
} from './actions';

export const metadata = { title: 'Capabilities' };

export const dynamic = 'force-dynamic';

export default async function CapabilitiesPage() {
  const items = await listCapabilities();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="Capabilities" description="Skill groups shown in the “How I work” section, in this order." />

      <details className="group border-y border-border py-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
          <FiPlus aria-hidden className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
          Add a group
        </summary>
        <div className="mt-4">
          <CapabilityForm action={createCapabilityAction} submitLabel="Add group" />
        </div>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No groups yet">Open Add a group to fill the “How I work” section.</EmptyState>
      ) : (
        <ul className="border-t border-border">
          {items.map((it, i) => (
            <li key={it.id} className="space-y-4 border-b border-border py-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-sm font-medium text-ink">{it.title}</h2>
                <div className="flex items-center gap-1">
                  <form action={moveCapabilityAction.bind(null, it.id, -1)}>
                    <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Move ${it.title} up`}>
                      <FiChevronUp aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={moveCapabilityAction.bind(null, it.id, 1)}>
                    <button
                      type="submit"
                      disabled={i === items.length - 1}
                      className={iconBtn}
                      aria-label={`Move ${it.title} down`}
                    >
                      <FiChevronDown aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={deleteCapabilityAction.bind(null, it.id)}>
                    <ConfirmSubmit
                      title={`Delete “${it.title}”?`}
                      message="The group leaves the “How I work” section. This can’t be undone."
                      confirmLabel="Delete"
                      danger
                      className={iconBtnDanger}
                      aria-label={`Delete ${it.title}`}
                    >
                      <FiTrash2 aria-hidden className="h-4 w-4" />
                    </ConfirmSubmit>
                  </form>
                </div>
              </div>
              <CapabilityForm
                action={updateCapabilityAction.bind(null, it.id)}
                submitLabel="Save changes"
                initial={{ title: it.title, blurb: it.blurb, items: it.items }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
