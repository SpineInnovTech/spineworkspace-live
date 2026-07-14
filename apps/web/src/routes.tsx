/**
 * IntegrateWise App Router
 *
 * Routes:
 * - / → LandingPage (public marketing)
 * - /app/* → AppShell (authenticated workspace)
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

// Standalone boundary — does NOT eagerly pull the entire AppShell module chain
import { ErrorBoundary } from "@/components/core/error-boundary";

const LandingPage = React.lazy(() => import("@/pages/LandingPage"));
const AppShell = React.lazy(() => import("@/AppShell"));
const MockWorkspacePage = React.lazy(() =>
  import("@/AppShell").then((m) => ({ default: m.MockWorkspaceApp }))
);
// L1 Operational Workbench — no auth required in /dev/workbench/*
const WorkbenchAppPage = React.lazy(() =>
  import("@/components/workbench/WorkbenchApp").then((m) => ({ default: m.WorkbenchApp }))
);
const OAuthCallbackPage = React.lazy(
  () => import("@/components/connectivity/connectors/oauth-callback")
);
const AuthCallbackPage = React.lazy(() => import("@/pages/AuthCallback"));

// Simple 404 for app domain
const NotFound = () => (
  <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
    <div className="text-center space-y-4">
      <h1 className="text-4xl font-bold text-foreground">404</h1>
      <p className="text-muted-foreground">Page not found</p>
      <a href="/app" className="text-primary font-bold hover:underline">
        Go to app
      </a>
    </div>
  </div>
);

export const router = createBrowserRouter([
  // Landing page (public)
  {
    path: "/",
    element: (
      <ErrorBoundary>
        <React.Suspense
          fallback={
            <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
              <div className="text-center space-y-4">
                <div
                  className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: "var(--iw-forest)" }}
                />
                <p className="text-muted-foreground text-sm font-iw-mono">
                  Loading IntegrateWise...
                </p>
              </div>
            </div>
          }
        >
          <LandingPage />
        </React.Suspense>
      </ErrorBoundary>
    ),
  },

  // Main app shell - handles its own auth gating (login/signup/onboarding/workspace stages)
  {
    path: "/app/*",
    element: (
      <ErrorBoundary>
        <React.Suspense
          fallback={
            <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
              <div className="text-center space-y-4">
                <div
                  className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: "var(--iw-forest)" }}
                />
                <p className="text-muted-foreground text-sm font-iw-mono">
                  Loading IntegrateWise...
                </p>
              </div>
            </div>
          }
        >
          <AppShell />
        </React.Suspense>
      </ErrorBoundary>
    ),
  },

  // Auth callback (CF Gateway OAuth 2.0)
  {
    path: "/auth/callback",
    element: (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div
              className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "var(--iw-forest)" }}
            />
          </div>
        }
      >
        <AuthCallbackPage />
      </React.Suspense>
    ),
  },

  // OAuth callbacks (connector-level)
  {
    path: "/oauth/callback/:provider",
    element: (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div
              className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "var(--iw-forest)" }}
            />
          </div>
        }
      >
        <OAuthCallbackPage />
      </React.Suspense>
    ),
  },

  // Dev-only: Cognitive Canvas / role-composed Workbench preview — no auth.
  // This previews the production WorkspaceShellNew rather than the legacy
  // UnifiedShell so every work category can be checked in local development.
  {
    path: "/dev/workspace/*",
    element: (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
            <p className="text-sm text-muted-foreground">Loading workspace...</p>
          </div>
        }
      >
        <MockWorkspacePage />
      </React.Suspense>
    ),
  },

  // L1 Operational Workbench preview — NO AUTH REQUIRED
  // Navigate to /dev/workbench to preview the full workbench.
  // Remove before production.
  {
    path: "/dev/workbench",
    element: (
      <React.Suspense
        fallback={
          <div
            className="min-h-screen flex items-center justify-center"
            style={{ background: "var(--iw-paper, #f4f0e8)" }}
          >
            <div
              className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "var(--iw-forest, #1a3a2a)" }}
            />
          </div>
        }
      >
        <WorkbenchAppPage />
      </React.Suspense>
    ),
  },

  // 404 - app only
  { path: "*", Component: NotFound },
]);
