import { z } from 'zod';
import type { CredentialInput } from '@/lib/repositories/credentials';
import { credentialKinds } from '@/lib/studio/enums';

const credentialKind = z.enum(credentialKinds);
const publicUrl = z.httpUrl();

export function parseCredential(formData: FormData): CredentialInput | { error: string } {
  const text = (name: string) => String(formData.get(name) ?? '').trim() || null;
  const title = text('title');
  if (!title) return { error: 'Title is required.' };

  const parsedKind = credentialKind.safeParse(text('kind'));
  if (!parsedKind.success) return { error: 'Choose a certification, course, or award.' };
  const kind = parsedKind.data;
  const credentialUrl = kind !== 'award' ? text('credentialUrl') : null;
  if (credentialUrl && !publicUrl.safeParse(credentialUrl).success) {
    return { error: 'Enter a full http:// or https:// credential URL, or leave it blank.' };
  }

  return {
    kind,
    title: title.slice(0, 160),
    issuer: text('issuer'),
    badge: text('badge'),
    credentialUrl,
    org: text('org'),
    year: text('year'),
    detail: text('detail'),
  };
}
