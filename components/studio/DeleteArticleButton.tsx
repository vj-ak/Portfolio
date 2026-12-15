'use client';

import { useState } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import { useConfirm, usePrompt } from '@/components/admin/ConfirmDialog';
import { cn } from '@/lib/utils';
import type { PostStatus } from '@/lib/studio/enums';
import { deleteArticleAction } from '@/app/admin/(dashboard)/articles/actions';
import { OUTDATED_PAGE, isNavigation, isOutdatedPage } from './action-errors';
import { buttonClass } from './ui';

type Dialogs = { confirm: ReturnType<typeof useConfirm>; prompt: ReturnType<typeof usePrompt> };
type Target = { title: string; slug: string; status: PostStatus; everPublished: boolean };

/**
 * Asks for the explicit confirmation a permanent delete needs (SRS 6). A draft that never went
 * out takes one clear confirmation; anything that is or was public takes its permalink, typed.
 * Returns the confirmation to send to the server, or null when the owner backs out.
 */
export async function askToDelete({ confirm, prompt }: Dialogs, target: Target): Promise<string | null> {
  const name = target.title.trim() || 'Untitled';
  const isPublic = target.status === 'published' || target.status === 'scheduled';
  if (!target.everPublished && !isPublic) {
    const ok = await confirm({
      title: `Delete “${name}” permanently?`,
      message: 'The draft and its history are removed for good. This cannot be undone.',
      confirmLabel: 'Delete permanently',
      danger: true,
    });
    return ok ? target.slug : null;
  }
  const consequence =
    target.status === 'published'
      ? 'It is live now: deleting takes it off the site at once and its address stops working.'
      : target.status === 'scheduled'
        ? 'It is scheduled: deleting cancels that and removes it.'
        : 'It was published before, so links to it may still exist.';
  return prompt({
    title: `Delete “${name}” permanently?`,
    message: `${consequence} Its history goes too. Type its permalink, ${target.slug}, to confirm.`,
    placeholder: target.slug,
    confirmLabel: 'Delete permanently',
    danger: true,
  });
}

/** The list's Delete action: confirms, deletes, and returns to the list with a notice. */
export function DeleteArticleButton({
  id,
  returnTo,
  className,
  ...target
}: Target & { id: number; returnTo: string; className?: string }) {
  const confirm = useConfirm();
  const prompt = usePrompt();
  const [busy, setBusy] = useState(false);
  const name = target.title.trim() || 'Untitled';

  async function remove() {
    if (busy) return;
    const confirmation = await askToDelete({ confirm, prompt }, target);
    if (confirmation === null) return;
    setBusy(true);
    let failure: unknown = null;
    try {
      // Success, and a permalink mismatch, both return to the list with the outcome as a notice.
      await deleteArticleAction(id, confirmation, returnTo);
    } catch (error) {
      // That return arrives as a redirect the router must see, so it passes straight through.
      if (isNavigation(error)) throw error;
      failure = error;
    } finally {
      // After a mismatch this row stays on the list, so it has to be usable again.
      setBusy(false);
    }
    if (failure === null) return;
    const outdated = isOutdatedPage(failure);
    const reload = await confirm({
      title: 'Nothing was deleted',
      message: outdated ? OUTDATED_PAGE : 'The Studio could not reach the server. Check the connection and try again.',
      confirmLabel: outdated ? 'Reload page' : 'OK',
    });
    if (reload && outdated) window.location.reload();
  }

  return (
    <button
      type="button"
      onClick={remove}
      aria-disabled={busy || undefined}
      aria-label={`Delete “${name}”`}
      title="Delete"
      className={buttonClass('quiet', 'icon-sm', cn('hover:text-accent', className))}
    >
      <FiTrash2 aria-hidden className="h-4 w-4" />
    </button>
  );
}
