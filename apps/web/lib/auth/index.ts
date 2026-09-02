"use client";

import { useEffect, useState } from "react";
import { useUser, useClerk } from "@clerk/nextjs";

interface OnboardingStateResponse {
  state: {
    completed: boolean;
    tenantId: string | null;
  } | null;
}

/**
 * Auth surface for the Workbench shell. `onboardingComplete` reflects the
 * signed server-side onboarding state (D2/D3) — never hardcoded. Until the
 * state endpoint answers, the value is `false` (fail-closed: an unknown state
 * must not open guarded surfaces).
 */
export function useAuth() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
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
  }, []);

  return {
    user: user
      ? {
          id: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          fullName: user.fullName,
          onboardingComplete,
        }
      : null,
    isLoading: !isLoaded,
    isSignedIn: !!isSignedIn,
    signOut,
  };
}
