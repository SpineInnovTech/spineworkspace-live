'use client';

import { AuthProvider } from '@descope/nextjs-sdk';

const DESCOPE_PROJECT_ID = process.env.NEXT_PUBLIC_Auth_DESCOPE_PROJECT_ID!;

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider projectId={DESCOPE_PROJECT_ID}>
      {children}
    </AuthProvider>
  );
}
