import { FiChevronDown, FiChevronUp, FiTrash2 } from 'react-icons/fi';
import { listCredentials } from '@/lib/repositories/credentials';
import { CredentialForm } from '@/components/admin/CredentialForm';
import { iconBtn, iconBtnDanger, labelClass } from '@/components/admin/ui';
import {
  createCredentialAction,
  deleteCredentialAction,
  moveCredentialAction,
  updateCredentialAction,
} from './actions';

export const dynamic = 'force-dynamic';

export default async function CredentialsPage() {
  const items = await listCredentials();

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-h2 text-ink">Credentials & awards</h1>
        <p className="mt-1 text-body text-ink-secondary">Certifications and awards for the credentials section.</p>
      </div>

      <details className="rounded-lg border border-border bg-surface p-5">
        <summary className={`cursor-pointer ${labelClass}`}>Add a credential</summary>
        <div className="mt-4">
          <CredentialForm action={createCredentialAction} submitLabel="Add credential" />
        </div>
      </details>

      <div className="space-y-4">
        {items.map((it, i) => (
          <div key={it.id} className="space-y-3 rounded-lg border border-border bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-body text-ink">{it.title}</div>
                <div className="text-caption font-mono uppercase tracking-wider text-ink-muted">
                  {it.kind}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <form action={moveCredentialAction.bind(null, it.id, -1)}>
                  <button type="submit" disabled={i === 0} className={iconBtn} aria-label="Move up">
                    <FiChevronUp className="h-4 w-4" />
                  </button>
                </form>
                <form action={moveCredentialAction.bind(null, it.id, 1)}>
                  <button type="submit" disabled={i === items.length - 1} className={iconBtn} aria-label="Move down">
                    <FiChevronDown className="h-4 w-4" />
                  </button>
                </form>
                <form action={deleteCredentialAction.bind(null, it.id)}>
                  <button type="submit" className={iconBtnDanger} aria-label="Delete">
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
            <CredentialForm
              action={updateCredentialAction.bind(null, it.id)}
              submitLabel="Save changes"
              initial={{
                kind: it.kind,
                title: it.title,
                issuer: it.issuer ?? '',
                badge: it.badge ?? '',
                org: it.org ?? '',
                year: it.year ?? '',
                detail: it.detail ?? '',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
