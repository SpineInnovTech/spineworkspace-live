/**
 * IntegrateWise App Router
 *
 * Clean separation: App only (no marketing landing).
 * Marketing lives at integratewise.ai (separate codebase).
 * This app lives at app.integratewise.ai
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

// Import ErrorBoundary from AppShell
import { ErrorBoundary } from "@/AppShell";

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(
  () => import("@/components/connectivity/connectors/oauth-callback")
);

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
  // Root redirects to /app (app entry point)
  {
    path: "/",
    element: <Navigate to="/app" replace />,
  },

  // Main app shell - all routes handled internally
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

  // OAuth callbacks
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

  // 404 - app only
  { path: "*", Component: NotFound },
]);
