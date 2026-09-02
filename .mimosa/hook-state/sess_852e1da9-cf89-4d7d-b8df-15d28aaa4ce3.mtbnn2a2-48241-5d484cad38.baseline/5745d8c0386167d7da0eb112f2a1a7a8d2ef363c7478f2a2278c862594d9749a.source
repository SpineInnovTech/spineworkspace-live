/**
 * useAuth Hook - Authentication state and actions
 */

"use client";

import { useAuthConnectors } from "../components/AuthConnectorsProvider";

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
  } = useAuthConnectors();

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
