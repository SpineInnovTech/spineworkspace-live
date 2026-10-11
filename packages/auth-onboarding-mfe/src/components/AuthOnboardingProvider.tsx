/**
 * Auth Onboarding Provider
 * Simplified provider for auth + onboarding only (no connectors)
 */

"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import type { User, Session, OnboardingData } from "../types";

interface AuthOnboardingContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signInWithOAuth: (provider: "google" | "github") => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  refreshSession: () => Promise<Session | null>;
  completeOnboarding: (data: OnboardingData) => Promise<void>;
  getOnboardingStatus: () => Promise<{ complete: boolean; data?: OnboardingData }>;
  clearError: () => void;
}

const AuthOnboardingContext = createContext<AuthOnboardingContextValue | null>(null);

export function AuthOnboardingProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate session check
    setTimeout(() => setLoading(false), 500);
  }, []);

  const signIn = useCallback(async (email: string, _password: string) => {
    setLoading(true);
    setError(null);
    try {
      const mockUser: User = {
        id: "usr_123",
        email,
        name: "Test User",
        tenantId: "tenant_456",
        role: "Operator",
        permissions: ["work.read", "work.operate", "governance.decide"],
        metadata: {
          onboardingComplete: true,
          useCase: "work",
        },
      };
      const mockSession: Session = {
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: Date.now() + 3600000,
        user: mockUser,
      };
      setUser(mockUser);
      setSession(mockSession);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (name: string, email: string, _password: string) => {
    setLoading(true);
    setError(null);
    try {
      const mockUser: User = {
        id: "usr_new",
        email,
        name,
        tenantId: "tenant_new",
        role: "Operator",
        permissions: ["work.read"],
        metadata: {
          onboardingComplete: false,
        },
      };
      const mockSession: Session = {
        accessToken: "mock_access_token",
        refreshToken: "mock_refresh_token",
        expiresAt: Date.now() + 3600000,
        user: mockUser,
      };
      setUser(mockUser);
      setSession(mockSession);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    setUser(null);
    setSession(null);
    setLoading(false);
  }, []);

  const signInWithOAuth = useCallback(async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);
    try {
      console.log(`OAuth sign in with ${provider}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "OAuth sign in failed");
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      console.log(`Password reset for ${email}`);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Password reset failed");
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshSession = useCallback(async () => {
    return session;
  }, [session]);

  const completeOnboarding = useCallback(
    async (data: OnboardingData) => {
      if (user) {
        setUser({
          ...user,
          metadata: {
            ...user.metadata,
            ...data,
            onboardingComplete: true,
          },
        });
      }
    },
    [user]
  );

  const getOnboardingStatus = useCallback(async () => {
    return {
      complete: user?.metadata.onboardingComplete ?? false,
      data: user?.metadata as OnboardingData | undefined,
    };
  }, [user]);

  const clearError = useCallback(() => setError(null), []);

  const value: AuthOnboardingContextValue = {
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
    completeOnboarding,
    getOnboardingStatus,
    clearError,
  };

  return <AuthOnboardingContext.Provider value={value}>{children}</AuthOnboardingContext.Provider>;
}

export function useAuthOnboarding() {
  const context = useContext(AuthOnboardingContext);
  if (!context) {
    throw new Error("useAuthOnboarding must be used within AuthOnboardingProvider");
  }
  return context;
}
