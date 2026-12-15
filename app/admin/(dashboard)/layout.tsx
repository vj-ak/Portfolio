import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getStudioUser } from '@/lib/auth/studio-user';
import { redirect } from 'next/navigation';
import { logout } from '../actions';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = {
  title: { default: 'Studio', template: '%s · Studio' },
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getStudioUser();
  if (!user) redirect('/admin/login');

  return (
    <AdminShell logoutAction={logout} userName={user.name}>
      {children}
    </AdminShell>
  );
}
