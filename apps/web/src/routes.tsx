/**
 * IntegrateWise App Router (app.integratewise.ai)
 *
 * Marketing/landing lives in integratewise-marketing repo. This app is workspace only;
 * new landing + workspace from Figma will be added to this repo shortly.
 *
 * - / → redirect to /app
 * - /app/* → AppShell (Login → Onboarding → Workspace)
 * - /oauth/callback/:provider → OAuth callback
 * - * → NotFound (link to app)
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

import { ErrorBoundary } from "@/AppShell";

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

function NotFound() {
  return (
    <div className="min-h-screen bg-[#0C1222] flex flex-col items-center justify-center text-white/80 p-6">
      <h1 className="text-xl font-semibold mb-2">Page not found</h1>
      <a href="/app" className="text-emerald-400 hover:underline">Go to app</a>
    </div>
  );
}

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/app" replace /> },
  {
    path: "/app/*",
    element: (
      <ErrorBoundary>
        <React.Suspense
          fallback={
            <div className="min-h-screen bg-[#0C1222] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-white/60 text-sm">Loading IntegrateWise...</p>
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
    path: "/oauth/callback/:provider",
    element: (
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-[#0C1222] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <OAuthCallbackPage />
      </React.Suspense>
    ),
  },
  { path: "*", Component: NotFound },
]);
