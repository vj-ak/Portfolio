import { FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { listCapabilities } from '@/lib/repositories/capabilities';
import { CapabilityForm } from '@/components/admin/CapabilityForm';
import { iconBtn, iconBtnDanger, labelClass } from '@/components/admin/ui';
import {
  createCapabilityAction,
  deleteCapabilityAction,
  moveCapabilityAction,
  updateCapabilityAction,
} from './actions';

export const dynamic = 'force-dynamic';

export default async function CapabilitiesPage() {
  const items = await listCapabilities();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Capabilities</h1>
        <p className="mt-1 text-body text-ink-secondary">Skill groups shown in the “How I work” section.</p>
      </div>

      <details className="rounded-lg border border-border bg-surface p-5">
        <summary className={`cursor-pointer ${labelClass}`}>Add a group</summary>
        <div className="mt-4">
          <CapabilityForm action={createCapabilityAction} submitLabel="Add group" />
        </div>
      </details>

      <div className="space-y-4">
        {items.map((it, i) => (
          <div key={it.id} className="space-y-3 rounded-lg border border-border bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 text-body text-ink">{it.title}</div>
              <div className="flex items-center gap-1">
                <form action={moveCapabilityAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label="Move up">
                    <FiChevronUp className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveCapabilityAction.bind(null, it.id, 1)}>
                  <button type="submit" disabled={i === items.length - 1} className={iconBtn} aria-label="Move down">
                    <FiChevronDown className="h-4 w-4" />
                  </button>
                </form>
                <form action={deleteCapabilityAction.bind(null, it.id)}>
                  <button type="submit" className={iconBtnDanger} aria-label="Delete">
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <CapabilityForm
              action={updateCapabilityAction.bind(null, it.id)}
              submitLabel="Save changes"
              initial={{ title: it.title, blurb: it.blurb, items: it.items }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
