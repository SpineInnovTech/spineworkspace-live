/**
 * Sign Up Form Component
 */

"use client";

import React, { useEffect, useState } from "react";
import { useAuthConnectors } from "./AuthConnectorsProvider";
import { OAuthButtons } from "./OAuthButtons";
import { iwTokens, cssVars } from "../lib/design-tokens";

interface SignUpFormProps {
  onSuccess: (user: unknown) => void;
  onSwitchToLogin: () => void;
}

export function SignUpForm({ onSuccess, onSwitchToLogin }: SignUpFormProps) {
  const { signUp, loading, clearError, user } = useAuthConnectors();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (user) onSuccess?.(user);
  }, [user, onSuccess]);
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      clearError();
      // We can't set error from here without modifying the provider
      return;
    }
    clearError();
    await signUp(name, email, password);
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
          Create your account
        </h1>
        <p style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.base }}>
          Join SpineWorkspace to connect your tools and workflows
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}
      >
        <div>
          <label
            htmlFor="name"
            style={{
              display: "block",
              fontSize: iwTokens.typography.fontSize.sm,
              fontWeight: 500,
              color: cssVars.foreground,
              marginBottom: iwTokens.spacing.xs,
            }}
          >
            Full Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            placeholder="John Doe"
          />
        </div>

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
            minLength={8}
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

        <div>
          <label
            htmlFor="confirmPassword"
            style={{
              display: "block",
              fontSize: iwTokens.typography.fontSize.sm,
              fontWeight: 500,
              color: cssVars.foreground,
              marginBottom: iwTokens.spacing.xs,
            }}
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
          {loading ? "Creating account..." : "Create Account"}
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
        Already have an account?{" "}
        <button
          onClick={onSwitchToLogin}
          style={{
            color: cssVars.primary,
            background: "transparent",
            border: "none",
            cursor: "pointer",
            fontWeight: 500,
            padding: 0,
          }}
        >
          Sign in
        </button>
      </p>
    </div>
  );
}
