'use client';

import Link from 'next/link';
import {
  Fragment,
  startTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { FiCheck, FiCheckCircle, FiChevronDown, FiCornerDownRight, FiMinusCircle, FiTrash2 } from 'react-icons/fi';
import { EmptyState, Field, Notice, buttonClass, inputClass, labelText, ledgerCell, ledgerHead, selectClass } from '@/components/studio/ui';
import { toSlug } from '@/lib/studio/slug';
import { cn } from '@/lib/utils';
import { useConfirm } from './ConfirmDialog';

export type CategoryRowData = {
  id: number;
  name: string;
  slug: string;
  description: string;
  parentId: number | null;
  parentName: string | null;
  sortOrder: number;
  isActive: boolean;
  depth: number;
  articles: number;
  children: number;
};

export type CategoryField = 'name' | 'slug' | 'description' | 'parentId' | 'sortOrder';

export type CategoryFormState =
  | { ok: true; id: number; message: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<CategoryField, string>> }
  | null;

export type CategoryDeleteResult = { ok: true; message: string } | { ok: false; error: string };

type FormAction = (state: CategoryFormState, formData: FormData) => Promise<CategoryFormState>;

// Mirrored by the server checks in app/admin/(dashboard)/categories/actions.ts.
const CATEGORY_NAME_MAX = 80;
const CATEGORY_DESCRIPTION_MAX = 300;

const FIELD_ORDER: CategoryField[] = ['name', 'slug', 'parentId', 'sortOrder', 'description'];

type Values = {
  name: string;
  slug: string;
  description: string;
  parentId: string;
  sortOrder: string;
  isActive: boolean;
};

function valuesOf(row?: CategoryRowData): Values {
  return {
    name: row?.name ?? '',
    slug: row?.slug ?? '',
    description: row?.description ?? '',
    parentId: row?.parentId != null ? String(row.parentId) : '',
    sortOrder: String(row?.sortOrder ?? 0),
    isActive: row?.isActive ?? true,
  };
}

function count(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** The category and everything beneath it: none of these can become its parent. */
function branchOf(id: number, rows: CategoryRowData[]): Set<number> {
  const branch = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const r of rows) {
      if (r.parentId !== null && branch.has(r.parentId) && !branch.has(r.id)) {
        branch.add(r.id);
        grew = true;
      }
    }
  }
  return branch;
}

// ---------------------------------------------------------------- form (create and inline edit)

export function CategoryForm({
  mode,
  category,
  rows,
  action,
  onSaved,
  onCancel,
}: {
  mode: 'create' | 'edit';
  category?: CategoryRowData;
  rows: CategoryRowData[];
  action: FormAction;
  onSaved?: (message: string) => void;
  onCancel?: () => void;
}) {
  const uid = category ? `category-${category.id}` : 'category-new';
  const [values, setValues] = useState<Values>(() => valuesOf(category));
  const [state, dispatch, pending] = useActionState<CategoryFormState, FormData>(action, null);
  const [added, setAdded] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const handled = useRef<CategoryFormState>(null);

  useEffect(() => {
    if (!state || handled.current === state) return;
    handled.current = state;
    if (state.ok) {
      if (mode === 'create') {
        setValues(valuesOf());
        setAdded(state.message);
      } else {
        onSaved?.(state.message);
      }
      return;
    }
    const firstInvalid = FIELD_ORDER.find((field) => state.fieldErrors?.[field]);
    if (firstInvalid) formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
  }, [state, mode, onSaved]);

  const parents = useMemo(() => {
    const excluded = category ? branchOf(category.id, rows) : new Set<number>();
    return rows.filter((r) => !excluded.has(r.id));
  }, [category, rows]);

  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const autoSlug = toSlug(values.name);
  const typedSlug = values.slug.trim();
  const slugHint = !typedSlug
    ? `Optional. Built from the name: /${autoSlug || '…'}`
    : toSlug(typedSlug) !== typedSlug
      ? `Saved as /${toSlug(typedSlug) || '…'}`
      : 'Lowercase letters, numbers and hyphens.';

  const set =
    (key: 'name' | 'slug' | 'description' | 'parentId' | 'sortOrder') =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setAdded(null);
      setValues((v) => ({ ...v, [key]: event.target.value }));
    };

  const described = (field: CategoryField, hasHint = false) =>
    errors[field] ? `${uid}-${field}-error` : hasHint ? `${uid}-${field}-hint` : undefined;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setAdded(null);
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (mode === 'edit' && event.key === 'Escape') {
      event.preventDefault();
      onCancel?.();
    }
  }

  const wide = mode === 'edit';

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      onKeyDown={onKeyDown}
      noValidate
      aria-label={category ? `Edit ${category.name}` : 'New category'}
      className="space-y-4"
    >
      {category && <input type="hidden" name="id" value={category.id} />}
      {state && !state.ok && <Notice tone="error">{state.error}</Notice>}

      <div className={cn('grid gap-4', wide && 'sm:grid-cols-2 sm:gap-x-6')}>
        <Field id={`${uid}-name`} label="Name" error={errors.name}>
          <input
            id={`${uid}-name`}
            name="name"
            value={values.name}
            onChange={set('name')}
            maxLength={CATEGORY_NAME_MAX}
            required
            autoComplete="off"
            autoFocus={mode === 'edit'}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={described('name')}
            className={inputClass}
          />
        </Field>

        <Field id={`${uid}-slug`} label="Slug" hint={slugHint} error={errors.slug}>
          <input
            id={`${uid}-slug`}
            name="slug"
            value={values.slug}
            onChange={set('slug')}
            placeholder={autoSlug || undefined}
            maxLength={120}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={errors.slug ? true : undefined}
            aria-describedby={described('slug', true)}
            className={cn(inputClass, 'font-mono')}
          />
        </Field>

        <Field id={`${uid}-parentId`} label="Parent" error={errors.parentId}>
          <select
            id={`${uid}-parentId`}
            name="parentId"
            value={values.parentId}
            onChange={set('parentId')}
            aria-invalid={errors.parentId ? true : undefined}
            aria-describedby={described('parentId')}
            className={selectClass}
          >
            <option value="">None (top level)</option>
            {parents.map((r) => (
              <option key={r.id} value={r.id}>
                {`${'\u2002\u2002'.repeat(r.depth)}${r.name}${r.isActive ? '' : ' (inactive)'}`}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-4">
          <Field id={`${uid}-sortOrder`} label="Order" hint="Lower comes first." error={errors.sortOrder}>
            <input
              id={`${uid}-sortOrder`}
              name="sortOrder"
              type="number"
              inputMode="numeric"
              min={0}
              max={9999}
              step={1}
              value={values.sortOrder}
              onChange={set('sortOrder')}
              aria-invalid={errors.sortOrder ? true : undefined}
              aria-describedby={described('sortOrder', true)}
              className={cn(inputClass, 'tabular-nums')}
            />
          </Field>
          <fieldset className="space-y-1.5">
            <legend className={labelText}>Status</legend>
            <label htmlFor={`${uid}-isActive`} className="flex h-9 cursor-pointer items-center gap-2.5 text-sm text-ink">
              <input
                id={`${uid}-isActive`}
                name="isActive"
                type="checkbox"
                checked={values.isActive}
                onChange={(event) => {
                  setAdded(null);
                  setValues((v) => ({ ...v, isActive: event.target.checked }));
                }}
                aria-describedby={`${uid}-isActive-hint`}
                className="h-4 w-4 shrink-0 cursor-pointer rounded-sm"
              />
              Active
            </label>
            <p id={`${uid}-isActive-hint`} className="text-xs text-ink-muted">
              Off retires it without deleting.
            </p>
          </fieldset>
        </div>

        <Field
          id={`${uid}-description`}
          label="Description"
          error={errors.description}
          className={wide ? 'sm:col-span-2' : undefined}
          aside={
            <span className="font-mono text-xs tabular-nums text-ink-muted" aria-hidden>
              {values.description.length}/{CATEGORY_DESCRIPTION_MAX}
            </span>
          }
        >
          <textarea
            id={`${uid}-description`}
            name="description"
            rows={wide ? 2 : 3}
            value={values.description}
            onChange={set('description')}
            maxLength={CATEGORY_DESCRIPTION_MAX}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={described('description')}
            className={cn(inputClass, 'resize-y')}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          aria-disabled={pending || undefined}
          className={buttonClass(mode === 'create' ? 'primary' : 'secondary')}
        >
          {mode === 'create' ? (pending ? 'Adding…' : 'Add category') : pending ? 'Saving…' : 'Save changes'}
        </button>
        {mode === 'edit' && (
          <button type="button" onClick={onCancel} className={buttonClass('quiet')}>
            Cancel
          </button>
        )}
        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
          {added && (
            <>
              <FiCheckCircle aria-hidden className="h-4 w-4 shrink-0" />
              {added}
            </>
          )}
        </p>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------- ledger

function ActiveChip({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none',
        active ? 'border-ink/40 text-ink' : 'border-border text-ink-muted',
      )}
    >
      {active ? <FiCheck aria-hidden className="h-3 w-3 shrink-0" /> : <FiMinusCircle aria-hidden className="h-3 w-3 shrink-0" />}
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

export function CategoryLedger({
  rows,
  update,
  remove,
}: {
  rows: CategoryRowData[];
  update: FormAction;
  remove: (id: number) => Promise<CategoryDeleteResult>;
}) {
  const confirm = useConfirm();
  const [openId, setOpenId] = useState<number | null>(null);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const focusStatus = useRef(false);
  const editButtons = useRef(new Map<number, HTMLButtonElement>());

  // A deleted row takes its focused button with it, so focus moves to the result instead.
  useEffect(() => {
    if (status && focusStatus.current) {
      focusStatus.current = false;
      statusRef.current?.focus();
    }
  }, [status]);

  function toggle(id: number) {
    setStatus(null);
    setOpenId((current) => (current === id ? null : id));
  }

  function closeEditor(id: number, message?: string) {
    setOpenId(null);
    if (message) setStatus({ tone: 'ok', text: message });
    requestAnimationFrame(() => editButtons.current.get(id)?.focus());
  }

  async function onDelete(row: CategoryRowData) {
    if (deletingId !== null) return;
    const consequences = [
      row.articles ? `${count(row.articles, 'article')} will become uncategorised` : '',
      row.children ? `${count(row.children, 'subcategory', 'subcategories')} will move to the top level` : '',
    ].filter(Boolean);
    const ok = await confirm({
      title: `Delete “${row.name}”?`,
      message: consequences.length
        ? `${consequences.join(' and ')}.${row.articles ? ' The articles themselves are kept.' : ''} This can’t be undone.`
        : 'No articles or subcategories use it. This can’t be undone.',
      confirmLabel: 'Delete category',
      danger: true,
    });
    if (!ok) return;
    setDeletingId(row.id);
    let result: CategoryDeleteResult;
    try {
      result = await remove(row.id);
    } catch {
      result = { ok: false, error: `“${row.name}” wasn’t deleted. Check your connection and try again.` };
    }
    setDeletingId(null);
    focusStatus.current = true;
    if (result.ok) {
      setOpenId((current) => (current === row.id ? null : current));
      setStatus({ tone: 'ok', text: result.message });
    } else {
      setStatus({ tone: 'error', text: result.error });
    }
  }

  return (
    <div className="space-y-4">
      <div ref={statusRef} tabIndex={-1} className="empty:hidden">
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No categories yet">
          Categories group articles into sections. Add the first one under New category, then nest others beneath it
          when a section needs parts of its own.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] border-collapse text-sm">
            <caption className="sr-only">Categories, each followed by its subcategories</caption>
            <thead>
              <tr>
                <th scope="col" className={cn(ledgerHead, 'pr-4')}>
                  Category
                </th>
                <th scope="col" className={cn(ledgerHead, 'pr-4 text-right')}>
                  Articles
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 text-right sm:table-cell')}>
                  Order
                </th>
                <th scope="col" className={cn(ledgerHead, 'hidden pr-4 md:table-cell')}>
                  Status
                </th>
                <th scope="col" className={cn(ledgerHead, 'text-right')}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const open = openId === row.id;
                const deleting = deletingId === row.id;
                const cell = cn(ledgerCell, open && 'border-b-0');
                return (
                  <Fragment key={row.id}>
                    <tr className={cn(!open && 'hover:bg-surface', deleting && 'opacity-60')}>
                      <td className={cn(cell, 'w-full max-w-0 pr-4')}>
                        <div className="flex min-w-0 items-start gap-2" style={{ paddingLeft: `${row.depth * 1.25}rem` }}>
                          {row.depth > 0 && <FiCornerDownRight aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />}
                          <div className="min-w-0">
                            <p className={cn('truncate font-medium', row.isActive ? 'text-ink' : 'text-ink-secondary')}>
                              {row.name}
                              {row.parentName && <span className="sr-only">, under {row.parentName}</span>}
                            </p>
                            <p className="truncate font-mono text-xs text-ink-muted">/{row.slug}</p>
                            {!row.isActive && (
                              <p className="mt-1 md:hidden">
                                <ActiveChip active={false} />
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className={cn(cell, 'pr-4 text-right font-mono tabular-nums')}>
                        {row.articles > 0 ? (
                          <Link
                            href={`/admin/articles?category=${row.id}`}
                            aria-label={`${count(row.articles, 'article')} in ${row.name}`}
                            className="text-ink underline-offset-4 hover:text-accent hover:underline"
                          >
                            {row.articles}
                          </Link>
                        ) : (
                          <span className="text-ink-muted">0</span>
                        )}
                      </td>
                      <td className={cn(cell, 'hidden pr-4 text-right font-mono tabular-nums text-ink-secondary sm:table-cell')}>
                        {row.sortOrder}
                      </td>
                      <td className={cn(cell, 'hidden pr-4 md:table-cell')}>
                        <ActiveChip active={row.isActive} />
                      </td>
                      <td className={cn(cell, 'text-right')}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            ref={(el) => {
                              if (el) editButtons.current.set(row.id, el);
                              else editButtons.current.delete(row.id);
                            }}
                            onClick={() => toggle(row.id)}
                            aria-expanded={open}
                            aria-controls={`category-edit-${row.id}`}
                            className={buttonClass('quiet', 'sm')}
                          >
                            Edit<span className="sr-only"> {row.name}</span>
                            <FiChevronDown aria-hidden className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDelete(row)}
                            aria-disabled={deleting || undefined}
                            aria-label={`Delete ${row.name}`}
                            title="Delete"
                            className={buttonClass('danger', 'icon-sm')}
                          >
                            <FiTrash2 aria-hidden className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {open && (
                      <tr id={`category-edit-${row.id}`}>
                        <td colSpan={5} className="border-b border-border pb-6 pt-1">
                          <CategoryForm
                            mode="edit"
                            category={row}
                            rows={rows}
                            action={update}
                            onSaved={(message) => closeEditor(row.id, message)}
                            onCancel={() => closeEditor(row.id)}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
