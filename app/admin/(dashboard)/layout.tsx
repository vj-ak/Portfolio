import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { logout } from '../actions';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  return <AdminShell logoutAction={logout}>{children}</AdminShell>;
}
