'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { loginSchema } from '@/lib/validation/auth';
import { verifyPassword } from '@/lib/auth/password';
import { startSession } from '@/lib/auth/session';
import { rateLimit } from '@/lib/auth/rate-limit';

export type LoginState = { error: string } | null;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get('identifier'),
    password: formData.get('password'),
    remember: formData.get('remember') === 'on',
  });

  if (!parsed.success) {
    return { error: 'Enter your email or username and password.' };
  }

  const { identifier, password, remember } = parsed.data;

  const hdrs = await headers();
  const ip =
    hdrs.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    hdrs.get('x-real-ip') ||
    'local';
  const limited = rateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (!limited.ok) {
    const mins = Math.max(1, Math.ceil(limited.retryAfterSec / 60));
    return { error: `Too many attempts. Try again in ${mins} minute${mins > 1 ? 's' : ''}.` };
  }

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const hash = process.env.ADMIN_PASSWORD_HASH ?? '';
  const id = identifier.toLowerCase();

  const identifierMatches = Boolean((email && id === email) || (username && id === username));
  // Always run the hash comparison to keep timing consistent.
  const passwordMatches = await verifyPassword(hash, password);

  if (!identifierMatches || !passwordMatches) {
    return { error: 'Invalid credentials. Please try again.' };
  }

  await startSession(username || email || 'admin', remember);
  redirect('/admin');
}
