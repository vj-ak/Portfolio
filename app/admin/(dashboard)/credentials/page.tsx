import { FiChevronDown, FiChevronUp, FiPlus, FiTrash2 } from 'react-icons/fi';
import { listCredentials } from '@/lib/repositories/credentials';
import { CredentialForm } from '@/components/admin/CredentialForm';
import { EmptyState, PageHeader, labelText } from '@/components/studio/ui';
import { iconBtn, iconBtnDanger } from '@/components/admin/ui';
import { ConfirmSubmit } from '@/components/studio/ConfirmSubmit';
import {
  createCredentialAction,
  deleteCredentialAction,
  moveCredentialAction,
  updateCredentialAction,
} from './actions';

export const metadata = { title: 'Credentials' };

export const dynamic = 'force-dynamic';

export default async function CredentialsPage() {
  const items = await listCredentials();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        title="Credentials"
        description="Manage the certifications, courses, and awards shown on the portfolio."
      />

      <details className="group border-y border-border py-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
          <FiPlus aria-hidden className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45" />
          Add a credential
        </summary>
        <div className="mt-4">
          <CredentialForm action={createCredentialAction} submitLabel="Add credential" />
        </div>
      </details>

      {items.length === 0 ? (
        <EmptyState title="No credentials yet">Open Add a credential to list a certification, course, or award.</EmptyState>
      ) : (
        <ul className="border-t border-border">
          {items.map((it, i) => (
            <li key={it.id} className="space-y-4 border-b border-border py-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-medium text-ink">{it.title}</h2>
                  <p className={`mt-0.5 ${labelText}`}>{it.kind}</p>
                </div>
                <div className="flex items-center gap-1">
                  <form action={moveCredentialAction.bind(null, it.id, -1)}>
                    <button type="submit" disabled={i === 0} className={iconBtn} aria-label={`Move ${it.title} up`}>
                      <FiChevronUp aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={moveCredentialAction.bind(null, it.id, 1)}>
                    <button
                      type="submit"
                      disabled={i === items.length - 1}
                      className={iconBtn}
                      aria-label={`Move ${it.title} down`}
                    >
                      <FiChevronDown aria-hidden className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={deleteCredentialAction.bind(null, it.id)}>
                    <ConfirmSubmit
                      title={`Delete “${it.title}”?`}
                      message="The credential leaves the site. This can’t be undone."
                      confirmLabel="Delete"
                      danger
                      className={iconBtnDanger}
                      aria-label={`Delete ${it.title}`}
                    >
                      <FiTrash2 aria-hidden className="h-4 w-4" />
                    </ConfirmSubmit>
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
                  credentialUrl: it.credentialUrl ?? '',
                  org: it.org ?? '',
                  year: it.year ?? '',
                  detail: it.detail ?? '',
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
