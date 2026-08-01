import type { Metadata } from 'next';
import { LoginForm } from '@/components/admin/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-lg border border-border bg-surface p-8 shadow-subtle">
          <span className="font-mono text-eyebrow uppercase tracking-wider text-accent">
            Studio
          </span>
          <h1 className="mt-2 font-display text-h3 text-ink">Sign in</h1>
          <p className="mt-1 text-caption text-ink-muted">
            Manage your writing and site content.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
