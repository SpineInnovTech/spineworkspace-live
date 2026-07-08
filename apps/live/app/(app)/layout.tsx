import { ReactNode } from 'react';
import { AppShell } from '@/components/app-shell';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/login');
  }

  return <AppShell>{children}</AppShell>;
}
