/**
 * IntegrateWise App Router
 *
<<<<<<< HEAD
 * Routes:
 * - / → LandingPage (public marketing)
 * - /app/* → AppShell (authenticated workspace)
=======
 * Canonical entry flow:
 *   /            → Marketing landing
 *   /app/*       → Authenticated workbench
 *   /auth/*      → Identity provider callbacks
 *   /dev/*       → Dev/preview surfaces
>>>>>>> 7bbccc1921955c41f051c25da49bd875a2f70624
 */

import { createBrowserRouter } from "react-router";
import React from "react";

import { ErrorBoundary } from "@/components/core/error-boundary";

const LandingPage = React.lazy(() => import("@/pages/LandingPage"));
const AppShell = React.lazy(() => import("@/AppShell"));
const MockWorkspacePage = React.lazy(() =>
  import("@/AppShell").then((m) => ({ default: m.MockWorkspaceApp }))
);
const WorkbenchAppPage = React.lazy(() =>
  import("@/components/workbench/WorkbenchApp").then((m) => ({ default: m.WorkbenchApp }))
);
const OAuthCallbackPage = React.lazy(
  () => import("@/components/connectivity/connectors/oauth-callback")
);
const AuthCallbackPage = React.lazy(() => import("@/pages/AuthCallback"));
const LandingPage = React.lazy(() => import("@/pages/LandingPage"));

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
<<<<<<< HEAD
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
=======
  {
    path: "/",
    element: (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-background flex items-center justify-center font-iw-sans">
            <div className="text-center space-y-4">
              <div
                className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
                style={{ borderColor: "var(--iw-forest)" }}
              />
              <p className="text-muted-foreground text-sm font-iw-mono">Loading IntegrateWise...</p>
            </div>
          </div>
        }
      >
        <LandingPage />
      </React.Suspense>
>>>>>>> 7bbccc1921955c41f051c25da49bd875a2f70624
    ),
  },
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
  { path: "*", Component: NotFound },
]);
