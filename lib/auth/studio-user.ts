import 'server-only';
import { redirect } from 'next/navigation';
import { getSession } from './session';
import { can, type Capability, type Role } from '@/lib/studio/workflow';

export type StudioUser = { name: string; role: Role };

/** The signed-in Studio user, or null. Sessions predating roles are treated as the admin. */
export async function getStudioUser(): Promise<StudioUser | null> {
  const session = await getSession();
  if (!session) return null;
  const role: Role = session.role === 'editor' || session.role === 'author' ? session.role : 'admin';
  return { name: typeof session.sub === 'string' && session.sub ? session.sub : 'admin', role };
}

/**
 * For form actions and pages: sends a signed-out visitor to the login page and refuses a
 * missing capability. Actions that return results to the editor use getStudioUser instead, so
 * an expired session never navigates away from unsaved work.
 */
export async function requireStudioUser(capability?: Capability): Promise<StudioUser> {
  const user = await getStudioUser();
  if (!user) redirect('/admin/login');
  if (capability && !can(user.role, capability)) throw new Error('You do not have permission to do that.');
  return user;
}
