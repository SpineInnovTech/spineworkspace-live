import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function RootPage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('iw_session');

  if (sessionCookie?.value) {
    redirect('/dashboard');
  } else {
    redirect('/landing');
  }
}
