/**
 * Login Form Component
 */

"use client";

import React, { useEffect, useState } from "react";
import { useAuthOnboarding } from "./AuthOnboardingProvider";
import { OAuthButtons } from "./OAuthButtons";
import { iwTokens, cssVars } from "../lib/design-tokens";

interface LoginFormProps {
  onSuccess: (user: unknown) => void;
  onSwitchToSignup: () => void;
}

export function LoginForm({ onSuccess, onSwitchToSignup }: LoginFormProps) {
  const { signIn, loading, clearError, user } = useAuthOnboarding();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user) onSuccess?.(user);
  }, [user, onSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    await signIn(email, password);
    // onSuccess will be called by the provider
    // For now, trigger manually after signIn
  };

  return (
    <div
      style={{
        maxWidth: "400px",
        margin: "0 auto",
        padding: iwTokens.spacing["2xl"],
        background: cssVars.card,
        border: `1px solid ${cssVars.border}`,
        borderRadius: iwTokens.borderRadius.xl,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: iwTokens.spacing["2xl"] }}>
        <h1
          style={{
            fontSize: iwTokens.typography.fontSize["2xl"],
            fontWeight: 600,
            color: cssVars.foreground,
            marginBottom: iwTokens.spacing.xs,
          }}
        >
          Welcome back
        </h1>
        <p style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.base }}>
          Sign in to your SpineWorkspace account
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}
      >
        <div>
          <label
            htmlFor="email"
            style={{
              display: "block",
              fontSize: iwTokens.typography.fontSize.sm,
              fontWeight: 500,
              color: cssVars.foreground,
              marginBottom: iwTokens.spacing.xs,
            }}
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${cssVars.border}`,
              background: cssVars.inputBackground,
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize.base,
              outline: "none",
              boxSizing: "border-box",
            }}
            placeholder="you@company.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            style={{
              display: "block",
              fontSize: iwTokens.typography.fontSize.sm,
              fontWeight: 500,
              color: cssVars.foreground,
              marginBottom: iwTokens.spacing.xs,
            }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${cssVars.border}`,
              background: cssVars.inputBackground,
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize.base,
              outline: "none",
              boxSizing: "border-box",
            }}
            placeholder="••••••••"
          />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={() => {}}
            style={{
              padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.md}`,
              fontSize: iwTokens.typography.fontSize.sm,
              color: cssVars.primary,
              background: "transparent",
              border: "none",
              cursor: "pointer",
            }}
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            background: cssVars.primary,
            color: cssVars.primaryForeground,
            border: "none",
            fontSize: iwTokens.typography.fontSize.base,
            fontWeight: 500,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
            transition: "opacity 150ms ease",
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div
        style={{
          marginTop: iwTokens.spacing.lg,
          paddingTop: iwTokens.spacing.lg,
          borderTop: `1px solid ${cssVars.border}`,
        }}
      >
        <OAuthButtons />
      </div>

      <p
        style={{
          marginTop: iwTokens.spacing.lg,
          textAlign: "center",
          color: cssVars.mutedForeground,
          fontSize: iwTokens.typography.fontSize.sm,
        }}
      >
        Don't have an account?{" "}
        <button
          onClick={onSwitchToSignup}
          style={{
            color: cssVars.primary,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontWeight: 500,
            padding: 0,
          }}
        >
          Sign up
        </button>
      </p>
    </div>
  );
}
