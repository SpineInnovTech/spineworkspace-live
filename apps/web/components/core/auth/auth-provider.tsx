"use client";

import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";

export { AuthenticatedUserProvider as AuthProvider } from "@/lib/hooks/use-authenticated-user";

/** Legacy view adapter over the same verified identity used by the shell. */
export function useAuth() {
  const { user, status } = useAuthenticatedUser();
  return {
    user: status === "authenticated" && user?.userId ? { ...user, id: user.userId } : null,
    isLoading: status === "loading",
    status,
  };
}
