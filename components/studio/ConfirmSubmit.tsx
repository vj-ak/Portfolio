'use client';

import type { ReactNode } from 'react';
import { useConfirm } from '@/components/admin/ConfirmDialog';

/**
 * A submit button that asks first. Without scripts the form simply submits; with them, the
 * owner confirms in the Studio's dialog before a consequential action (publishing from a list).
 */
export function ConfirmSubmit({
  title,
  message,
  confirmLabel,
  danger,
  className,
  children,
  ...rest
}: {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
  name?: string;
  value?: string;
  disabled?: boolean;
}) {
  const confirm = useConfirm();
  return (
    <button
      type="submit"
      className={className}
      title={rest['aria-label']}
      {...rest}
      onClick={(event) => {
        const form = event.currentTarget.form;
        if (!form || event.currentTarget.dataset.confirmed === 'true') return;
        event.preventDefault();
        const button = event.currentTarget;
        void confirm({ title, message, confirmLabel, danger }).then((ok) => {
          if (!ok) return;
          button.dataset.confirmed = 'true';
          form.requestSubmit(button);
          delete button.dataset.confirmed;
        });
      }}
    >
      {children}
    </button>
  );
}
