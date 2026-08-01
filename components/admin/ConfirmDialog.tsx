'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { FiAlertTriangle, FiX } from 'react-icons/fi';

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

type PromptOptions = ConfirmOptions & {
  defaultValue?: string;
  placeholder?: string;
};

type DialogState =
  | ({ kind: 'confirm'; resolve: (v: boolean) => void } & ConfirmOptions)
  | ({ kind: 'prompt'; resolve: (v: string | null) => void } & PromptOptions);

type ConfirmContextValue = {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  prompt: (opts: PromptOptions) => Promise<string | null>;
};

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx.confirm;
}

export function usePrompt() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('usePrompt must be used within ConfirmProvider');
  return ctx.prompt;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const confirm = useCallback(
    (opts: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setDialog({ kind: 'confirm', resolve, ...opts })),
    [],
  );

  const prompt = useCallback((opts: PromptOptions) => {
    setValue(opts.defaultValue ?? '');
    return new Promise<string | null>((resolve) =>
      setDialog({ kind: 'prompt', resolve, ...opts }),
    );
  }, []);

  const close = useCallback(
    (result: boolean | string | null) => {
      setDialog((d) => {
        if (d) d.resolve(result as never);
        return null;
      });
    },
    [],
  );

  const cancel = useCallback(
    () => close(dialog?.kind === 'prompt' ? null : false),
    [close, dialog],
  );

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cancel();
    };
    document.addEventListener('keydown', onKey);
    if (dialog.kind === 'prompt') inputRef.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [dialog, cancel]);

  function accept() {
    if (!dialog) return;
    if (dialog.kind === 'prompt') close(value);
    else close(true);
  }

  return (
    <ConfirmContext.Provider value={{ confirm, prompt }}>
      {children}
      {dialog && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
          onClick={cancel}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={dialog.title}
            className="w-full max-w-md rounded-lg border border-border bg-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              {dialog.danger && (
                <span className="mt-0.5 shrink-0 text-red-600 dark:text-red-400">
                  <FiAlertTriangle className="h-5 w-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-h3 text-ink">{dialog.title}</h2>
                {dialog.message && (
                  <p className="mt-1.5 text-body text-ink-secondary">{dialog.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={cancel}
                aria-label="Close"
                className="shrink-0 text-ink-muted transition-colors hover:text-ink"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            {dialog.kind === 'prompt' && (
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    accept();
                  }
                }}
                placeholder={dialog.placeholder}
                className="mt-4 w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent"
              />
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={cancel}
                className="rounded-md border border-border px-4 py-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
              >
                {dialog.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                onClick={accept}
                autoFocus={dialog.kind === 'confirm'}
                className={`rounded-md px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors ${
                  dialog.danger
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-accent hover:bg-accent-hover'
                }`}
              >
                {dialog.confirmLabel ?? (dialog.kind === 'prompt' ? 'Save' : 'Confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
