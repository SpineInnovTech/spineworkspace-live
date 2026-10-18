/**
 * Auth + Connectors Shell - Main container component
 */

"use client";

import React, { useState } from "react";
import { useAuthConnectors } from "./AuthConnectorsProvider";
import { LoginForm } from "./LoginForm";
import { SignUpForm } from "./SignUpForm";
import { OnboardingFlow } from "./OnboardingFlow";
import { ConnectedToolsDisplay } from "./ConnectedToolsDisplay";
import { HostSelector } from "./HostSelector";
import { UserAvatar } from "./UserAvatar";
import { iwTokens, cssVars } from "../lib/design-tokens";
import {
  createWorkspaceDiscoveryClient,
  type WorkspaceDiscoveryLoader,
} from "../lib/workspace-discovery";

export interface AuthConnectorsShellProps {
  mode?: "auth" | "connectors" | "onboarding" | "full";
  onAuthSuccess?: (user: unknown) => void;
  onComplete?: () => void;
  gatewayUrl?: string;
  loadDiscovery?: WorkspaceDiscoveryLoader;
  onAddTool?: () => void;
}

export function AuthConnectorsShell({
  mode = "full",
  onAuthSuccess,
  onComplete,
  gatewayUrl,
  loadDiscovery,
  onAddTool,
}: AuthConnectorsShellProps) {
  const {
    user,
    session,
    loading,
    error,
    hostEnvironment,
    availableHosts,
    setHostEnvironment,
    signOut,
  } = useAuthConnectors();

  const [view, setView] = useState<"login" | "signup" | "onboarding" | "connectors" | "host">(
    "login"
  );
  const [showHostSelector, setShowHostSelector] = useState(false);
  const discoverWorkspace = React.useMemo(
    () =>
      loadDiscovery ||
      createWorkspaceDiscoveryClient({
        gatewayUrl,
        getAccessToken: () => session?.accessToken,
      }),
    [gatewayUrl, loadDiscovery, session?.accessToken]
  );

  React.useEffect(() => {
    if (mode === "auth" || mode === "full") {
      if (!user) setView("login");
      else if (user.metadata?.onboardingComplete === false) setView("onboarding");
      else setView("connectors");
    } else if (mode === "connectors") {
      setView("connectors");
    } else if (mode === "onboarding") {
      setView("onboarding");
    }
  }, [mode, user]);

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
            border: "3px solid",
            borderColor: `${cssVars.border} transparent ${cssVars.border} ${cssVars.border}`,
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

  const handleAuthSuccess = (userData: unknown) => {
    onAuthSuccess?.(userData);
    const userRecord = userData as { metadata?: { onboardingComplete?: boolean } } | null;
    if (userRecord?.metadata?.onboardingComplete === false) {
      setView("onboarding");
    } else {
      setView("connectors");
    }
  };

  const renderContent = () => {
    if (!user && (mode === "auth" || mode === "full")) {
      return view === "signup" ? (
        <SignUpForm onSuccess={handleAuthSuccess} onSwitchToLogin={() => setView("login")} />
      ) : (
        <LoginForm onSuccess={handleAuthSuccess} onSwitchToSignup={() => setView("signup")} />
      );
    }

    if (
      user &&
      user.metadata?.onboardingComplete === false &&
      (mode === "auth" || mode === "full")
    ) {
      return <OnboardingFlow onComplete={onComplete} />;
    }

    if (view === "connectors" || mode === "connectors") {
      return <ConnectedToolsDisplay loadDiscovery={discoverWorkspace} onAddTool={onAddTool} />;
    }

    if (view === "host" || showHostSelector) {
      return (
        <HostSelector
          currentHost={hostEnvironment}
          availableHosts={availableHosts}
          onSelect={setHostEnvironment}
          onClose={() => setShowHostSelector(false)}
        />
      );
    }

    return null;
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: cssVars.background,
        color: cssVars.foreground,
        fontFamily: iwTokens.typography.fontFamily.sans,
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: `${iwTokens.spacing.md} ${iwTokens.spacing.xl}`,
          borderBottom: `1px solid ${cssVars.border}`,
          background: cssVars.card,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
          <div
            style={{
              width: "32px",
              height: "32px",
              borderRadius: iwTokens.borderRadius.md,
              background: cssVars.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span style={{ fontWeight: 600, fontSize: iwTokens.typography.fontSize.lg }}>
            SpineWorkspace
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
          {hostEnvironment && (
            <button
              onClick={() => setShowHostSelector(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: iwTokens.spacing.sm,
                padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.md}`,
                borderRadius: iwTokens.borderRadius.md,
                border: `1px solid ${cssVars.border}`,
                background: "transparent",
                color: cssVars.foreground,
                cursor: "pointer",
                fontSize: iwTokens.typography.fontSize.sm,
              }}
            >
              <span>{hostEnvironment.label}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}

          {user && (
            <>
              <UserAvatar user={user} size="sm" />
              <button
                onClick={signOut}
                style={{
                  padding: `${iwTokens.spacing.xs} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  border: `1px solid ${cssVars.border}`,
                  background: "transparent",
                  color: cssVars.foreground,
                  cursor: "pointer",
                  fontSize: iwTokens.typography.fontSize.sm,
                }}
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: iwTokens.spacing.xl, maxWidth: "1200px", margin: "0 auto" }}>
        {error && (
          <div
            style={{
              padding: iwTokens.spacing.md,
              borderRadius: iwTokens.borderRadius.md,
              background: `${cssVars.destructive}15`,
              border: `1px solid ${cssVars.destructive}`,
              color: cssVars.destructive,
              marginBottom: iwTokens.spacing.md,
            }}
          >
            {error}
          </div>
        )}

        {renderContent()}
      </main>

      {/* Host Selector Modal — admin-only, not user-facing */}
      {showHostSelector && null /* Host is detected during onboarding, not selected at runtime */}
    </div>
  );
}
