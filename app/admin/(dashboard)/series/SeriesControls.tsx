'use client';

import { useEffect, useTransition, type ButtonHTMLAttributes } from 'react';
import { useFormStatus } from 'react-dom';
import { FiTrash2 } from 'react-icons/fi';
import { useConfirm } from '@/components/admin/ConfirmDialog';
import { buttonClass } from '@/components/studio/ui';

// Moving a part re-renders the ledger and can carry the pressed button to a new place, which
// drops keyboard focus. The button remembers itself here so it can take focus back.
let refocus: { id: string; fallbackId?: string; until: number } | null = null;

type SubmitButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  /** Take focus back after the action if the re-rendered page dropped it. Needs an `id`. */
  keepFocus?: boolean;
  /** Where focus goes instead when this button ends up disabled, such as a part moved to the top. */
  fallbackFocusId?: string;
};

/** A form's submit button that shows the pending state without disabling itself (focus would drop). */
export function SubmitButton({ keepFocus, fallbackFocusId, onClick, children, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const { id } = props;

  useEffect(() => {
    if (!refocus || refocus.id !== id) return;
    if (Date.now() > refocus.until) {
      refocus = null;
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body) return;
    const self = document.getElementById(refocus.id);
    const target =
      self instanceof HTMLButtonElement && !self.disabled
        ? self
        : refocus.fallbackId
          ? document.getElementById(refocus.fallbackId)
          : null;
    refocus = null;
    target?.focus();
  });

  return (
    <button
      {...props}
      type="submit"
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        if (keepFocus && id) refocus = { id, fallbackId: fallbackFocusId, until: Date.now() + 4000 };
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}

/** Deletes a series after a confirmation; its articles stay. */
export function DeleteSeriesButton({
  action,
  name,
  parts,
}: {
  action: () => Promise<void>;
  name: string;
  parts: number;
}) {
  const confirm = useConfirm();
  const [pending, startTransition] = useTransition();

  async function handleClick() {
    if (pending) return;
    const kept = parts
      ? `${parts === 1 ? 'Its article stays in Articles and simply leaves' : `Its ${parts} articles stay in Articles and simply leave`} the series. `
      : '';
    const confirmed = await confirm({
      title: `Delete “${name}”?`,
      message: `${kept}The series page comes off the site. This can’t be undone.`,
      confirmLabel: 'Delete series',
      danger: true,
    });
    if (confirmed) {
      startTransition(async () => {
        await action();
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-disabled={pending || undefined}
      className={buttonClass('danger')}
    >
      <FiTrash2 aria-hidden className="h-4 w-4" />
      {pending ? 'Deleting…' : 'Delete series'}
    </button>
  );
}
