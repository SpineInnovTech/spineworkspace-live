import { ReactNode } from 'react';

/**
 * App layout — auth check is handled client-side by ProtectedRoute + AuthProvider.
 * Server-side route protection is handled by middleware.ts (cookie-based).
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
