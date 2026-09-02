"use client";

import { useAuth as useWorkbenchAuth } from "@/lib/auth-context";

export { AuthProvider } from "@/lib/auth-context";

/**
 * PR #3 imported the monorepo auth adapter from this path. The standalone
 * Workbench already owns a local auth context, so expose it through the old
 * seam and retain the onboarding update method expected by those screens.
 */
export function useAuth() {
  const auth = useWorkbenchAuth();
  return {
    ...auth,
    updateUser: async (_patch: Record<string, unknown>) => auth.user,
  };
}
