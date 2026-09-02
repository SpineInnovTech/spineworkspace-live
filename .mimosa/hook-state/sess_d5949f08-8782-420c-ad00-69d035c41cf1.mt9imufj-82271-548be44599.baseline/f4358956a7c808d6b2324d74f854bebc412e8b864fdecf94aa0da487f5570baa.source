"use client";

import { useUser, useClerk } from "@clerk/nextjs";

export function useAuth() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();

  return {
    user: user
      ? {
          id: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          fullName: user.fullName,
          onboardingComplete: true,
        }
      : null,
    isLoading: !isLoaded,
    isSignedIn: !!isSignedIn,
    signOut,
  };
}
