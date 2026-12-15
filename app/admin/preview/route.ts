import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';

// Enables Next.js Draft Mode so the admin can preview unpublished posts.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dm = await draftMode();

  if (searchParams.get('exit')) {
    dm.disable();
    redirect('/admin/articles');
  }

  const session = await getSession();
  if (!session) redirect('/admin/login');

  const slug = searchParams.get('slug');
  dm.enable();
  redirect(slug ? `/writing/${slug}` : '/');
}
