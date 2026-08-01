import 'server-only';
import { cookies } from 'next/headers';
import {
  DEFAULT_MAX_AGE,
  REMEMBER_MAX_AGE,
  SESSION_COOKIE_NAME,
  signSession,
  verifySession,
} from './jwt';

const isSecure = () => process.env.COOKIE_SECURE === 'true';

export async function startSession(subject: string, remember: boolean): Promise<void> {
  const maxAge = remember ? REMEMBER_MAX_AGE : DEFAULT_MAX_AGE;
  const token = await signSession(subject, maxAge);
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isSecure(),
    sameSite: 'lax',
    path: '/',
    maxAge,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: isSecure(),
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');
  return session;
}
