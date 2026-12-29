import type { ButtonHTMLAttributes } from 'react';
import { FiAlertCircle, FiCheck, FiLoader } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { pill } from './pill';

export type ActionState = 'idle' | 'loading' | 'success' | 'error';

const ICONS = { idle: null, loading: FiLoader, success: FiCheck, error: FiAlertCircle };

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  state: ActionState;
  labels: Partial<Record<ActionState, string>> & { idle: string };
};

/**
 * A button for work that takes time: it shows the work going on, then how it went, in its own place. Every
 * face shares one cell, so the button never changes size. It stays focusable while it works (`aria-disabled`,
 * never `disabled`), so the caller guards against a second click, and says the outcome in a status line.
 */
export function ActionButton({ state, labels, className, ...props }: Props) {
  return (
    <button
      {...props}
      aria-disabled={state === 'loading' || undefined}
      data-state={state}
      className={cn(pill.primary, 'action-button', className)}
    >
      {(Object.keys(labels) as ActionState[]).map((name) => {
        const Icon = ICONS[name];
        return (
          <span key={name} aria-hidden={name !== state || undefined} data-shown={name === state || undefined} className="action-face">
            {Icon && <Icon aria-hidden className={cn('h-4 w-4 shrink-0', name === 'loading' && 'action-spinner')} />}
            {labels[name]}
          </span>
        );
      })}
    </button>
  );
}
