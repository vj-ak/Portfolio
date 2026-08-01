import { FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { listSkills } from '@/lib/repositories/skills';
import { SkillForm } from '@/components/admin/SkillForm';
import { iconBtn, iconBtnDanger, labelClass } from '@/components/admin/ui';
import {
  createSkillAction,
  deleteSkillAction,
  moveSkillAction,
  updateSkillAction,
} from './actions';

export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const items = await listSkills();
  const categories = Array.from(new Set(items.map((s) => s.category).filter(Boolean)));

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Skills</h1>
        <p className="mt-1 text-body text-ink-secondary">
          The scrolling tech marquee on the home page. {items.length}{' '}
          {items.length === 1 ? 'item' : 'items'}.
        </p>
      </div>

      <details className="rounded-lg border border-border bg-surface p-5">
        <summary className={`cursor-pointer ${labelClass}`}>Add a skill</summary>
        <div className="mt-4">
          <SkillForm action={createSkillAction} submitLabel="Add skill" categories={categories} />
        </div>
      </details>

      {items.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface px-5 py-8 text-body text-ink-secondary">
          No skills yet. Add your first above.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {items.map((it, i) => (
            <li key={it.id} className="flex items-center gap-2 px-4 py-3">
              <div className="flex-1">
                <SkillForm
                  action={updateSkillAction.bind(null, it.id)}
                  submitLabel="Save"
                  initial={{ name: it.name, category: it.category }}
                  categories={categories}
                />
              </div>
              <div className="flex items-center gap-1">
                <form action={moveSkillAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label="Move up">
                    <FiChevronUp className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveSkillAction.bind(null, it.id, 1)}>
                  <button
                    type="submit"
                    disabled={i === items.length - 1}
                    className={iconBtn}
                    aria-label="Move down"
                  >
                    <FiChevronDown className="h-4 w-4" />
                  </button>
                </form>
                <form action={deleteSkillAction.bind(null, it.id)}>
                  <button type="submit" className={iconBtnDanger} aria-label="Delete">
                    <FiTrash2 className="h-4 w-4" />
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
