"use client";

import { useEffect, useState } from "react";
import { getNeonAuthClient } from "@/lib/auth/neon-client";
import { usePlatformSessionLogout } from "@/components/providers/descope-auth-provider";

interface OnboardingStateResponse {
  state: {
    completed: boolean;
    tenantId: string | null;
  } | null;
}

interface NeonSessionUser {
  id?: string;
  email?: string;
  name?: string;
}

const client = getNeonAuthClient();
/**
 * `client` is resolved once from an env var and never changes for the life of
 * this module, so this fallback keeps `.useSession()` called unconditionally
 * on every render — only the receiver object differs — instead of branching
 * around the hook call itself.
 */
const unconfiguredAuth = {
  useSession: () => ({
    data: null as { user?: NeonSessionUser | null } | null,
    isPending: false,
  }),
};

/**
 * Auth surface for the Workbench shell. `onboardingComplete` reflects the
 * signed server-side onboarding state (D2/D3) — never hardcoded. Until the
 * state endpoint answers, the value is `false` (fail-closed: an unknown state
 * must not open guarded surfaces).
 *
 * Backed by Neon Auth, the product login authority (ADR-2026-11-03-01).
 */
export function useAuth() {
  const session = (client?.auth ?? unconfiguredAuth).useSession() as {
    data?: { user?: NeonSessionUser | null } | null;
    isPending?: boolean;
  };
  const neonUser = session?.data?.user ?? null;
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const signOut = usePlatformSessionLogout();

  useEffect(() => {
    if (!neonUser) {
      setOnboardingComplete(false);
      return;
    }
    let cancelled = false;
    fetch("/api/onboarding/state")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OnboardingStateResponse | null) => {
        if (!cancelled) setOnboardingComplete(Boolean(data?.state?.completed));
      })
      .catch(() => {
        if (!cancelled) setOnboardingComplete(false);
      });
    return () => {
      cancelled = true;
    };
  }, [neonUser?.id]);

  return {
    user: neonUser
      ? {
          id: neonUser.id,
          email: neonUser.email,
          fullName: neonUser.name,
          onboardingComplete,
        }
      : null,
    isLoading: Boolean(session?.isPending),
    isSignedIn: !!neonUser,
    signOut,
  };
}
