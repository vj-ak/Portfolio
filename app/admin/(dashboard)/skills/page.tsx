import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { listSkills } from '@/lib/repositories/skills';
import { SkillForm } from '@/components/admin/SkillForm';
import { EmptyState, PageHeader } from '@/components/studio/ui';
import { iconBtn, iconBtnDanger } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import {
  createSkillAction,
  deleteSkillAction,
  moveSkillAction,
  updateSkillAction,
} from './actions';

export const metadata = { title: 'Skills' };

export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const items = await listSkills();
  const categories = Array.from(new Set(items.map((s) => s.category).filter(Boolean)));

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Skills"
        description={`The scrolling tech marquee on the home page. ${items.length} ${items.length === 1 ? 'item' : 'items'}.`}
      />

      <details className="group border-y border-border py-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
          <FiPlus aria-hidden className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
          Add a skill
        </summary>
        <div className="mt-4">
          <SkillForm action={createSkillAction} submitLabel="Add skill" categories={categories} />
        </div>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No skills yet">Open Add a skill to start the marquee.</EmptyState>
      ) : (
        <ul className="border-t border-border">
          {items.map((it, i) => (
            <li key={it.id} className="flex items-center gap-2 border-b border-border py-3">
              <div className="min-w-0 flex-1">
                <SkillForm
                  action={updateSkillAction.bind(null, it.id)}
                  submitLabel="Save"
                  initial={{ name: it.name, category: it.category }}
                  categories={categories}
                />
              </div>
              <div className="flex items-center gap-1">
                <form action={moveSkillAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Move ${it.name} up`}>
                    <FiChevronUp aria-hidden className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveSkillAction.bind(null, it.id, 1)}>
                  <button
                    type="submit"
                    disabled={i === items.length - 1}
                    className={iconBtn}
                    aria-label={`Move ${it.name} down`}
                  >
                    <FiChevronDown aria-hidden className="h-4 w-4" />
                  </button>
                </form>
                <form action={deleteSkillAction.bind(null, it.id)}>
                  <ConfirmSubmit
                    title={`Delete “${it.name}”?`}
                    message="The skill leaves the site. This can’t be undone."
                    confirmLabel="Delete"
                    danger
                    className={iconBtnDanger}
                    aria-label={`Delete ${it.name}`}
                  >
                    <FiTrash2 aria-hidden className="h-4 w-4" />
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
