/**
 * useAuth Hook - Authentication state and actions
 */

"use client";

import { useAuthOnboarding } from "../components/AuthOnboardingProvider";

export function useAuth() {
  const {
    user,
    session,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    signInWithOAuth,
    resetPassword,
    refreshSession,
    clearError,
    completeOnboarding,
    getOnboardingStatus,
  } = useAuthOnboarding();

  return {
    user,
    session,
    loading,
    error,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    signInWithOAuth,
    resetPassword,
    refreshSession,
    clearError,
    completeOnboarding,
    getOnboardingStatus,
  };
}
