'use client';

import { useActionState, useState } from 'react';
import { FiEye, FiEyeOff, FiLoader } from 'react-icons/fi';
import { login, type LoginState } from '@/app/admin/login/actions';
import { buttonRed } from '@/components/ui/pill';

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p
          role="alert"
          className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-caption text-red-600 dark:text-red-400"
        >
          {state.error}
        </p>
      )}

      <label className="block">
        <span className="text-caption font-mono uppercase tracking-wider text-ink-muted">
          Email or username
        </span>
        <input
          name="identifier"
          type="text"
          autoComplete="username"
          required
          autoFocus
          className={`mt-1.5 ${inputClass}`}
        />
      </label>

      <label className="block">
        <span className="text-caption font-mono uppercase tracking-wider text-ink-muted">
          Password
        </span>
        <div className="relative mt-1.5">
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className={`${inputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted transition-colors hover:text-ink"
          >
            {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
          </button>
        </div>
      </label>

      <label className="flex items-center gap-2">
        <input
          name="remember"
          type="checkbox"
          className="h-4 w-4 rounded border-border accent-[var(--color-accent)]"
        />
        <span className="text-caption text-ink-secondary">Remember me for 30 days</span>
      </label>

      <button
        type="submit"
        disabled={pending}
        className={`flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-caption font-mono uppercase tracking-wider transition-colors disabled:opacity-60 ${buttonRed}`}
      >
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
