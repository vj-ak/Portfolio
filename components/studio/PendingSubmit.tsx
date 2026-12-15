'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * A form's submit button while its action runs (DESIGN.md › Busy and unavailable): it keeps focus
 * and full strength behind a click guard, shows the progress cursor, and names its progress. A text
 * button swaps to `pendingLabel` ("Creating…"); an icon button breathes its icon and says what it
 * is doing through `pendingName`.
 */
export function PendingSubmit({
  pendingLabel,
  pendingName,
  onClick,
  children,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & { pendingLabel?: ReactNode; pendingName?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      {...props}
      type="submit"
      aria-disabled={pending || undefined}
      aria-label={pending && pendingName ? pendingName : props['aria-label']}
      onClick={(event) => {
        if (pending) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {!pending ? children : (pendingLabel ?? <span className="bone-wait inline-flex">{children}</span>)}
    </button>
  );
}
