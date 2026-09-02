/**
 * Auth Guard Component - Protects routes requiring authentication
 */

"use client";

import React from "react";
import { useAuthOnboarding } from "./AuthOnboardingProvider";
import { LoginForm } from "./LoginForm";
import { iwTokens, cssVars } from "../lib/design-tokens";

interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onAuthSuccess?: (user: any) => void;
}

export function AuthGuard({ children, fallback, onAuthSuccess }: AuthGuardProps) {
  const { user, loading } = useAuthOnboarding();

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "400px",
          background: cssVars.background,
        }}
      >
        <div
          style={{
            width: "40px",
            height: "40px",
            border: `3px solid ${cssVars.border}`,
            borderTopColor: cssVars.primary,
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!user) {
    return (
      fallback || (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: cssVars.background,
          }}
        >
          <LoginForm
            onSuccess={(userData) => onAuthSuccess?.(userData)}
            onSwitchToSignup={() => {}}
          />
        </div>
      )
    );
  }

  return <>{children}</>;
}

// Hook version for programmatic use
export function useAuthGuard() {
  const { user, loading, signIn, signOut } = useAuthOnboarding();

  return {
    user,
    loading,
    isAuthenticated: !!user,
    signIn,
    signOut,
  };
}
