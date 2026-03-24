/**
 * IntegrateWise Unified Router
 *
 * Single app: marketing (landing) + workspace.
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

import { LandingLayout } from "@/components/landing/LandingLayout";

// Import ErrorBoundary from AppShell
import { ErrorBoundary } from "@/AppShell";

// Landing pages (lazy for code splitting) - From swapped UI components
const HomePage = React.lazy(() =>
  import("@/components/landing/pages/HomePage").then((m) => ({ default: m.HomePage }))
);
const WhoItsForPage = React.lazy(() =>
  import("@/components/landing/pages/AudiencePage").then((m) => ({ default: m.AudiencePage }))
);
const PricingPage = React.lazy(() =>
  import("@/components/landing/pages/PricingPage").then((m) => ({ default: m.PricingPage }))
);
const ProblemPage = React.lazy(() =>
  import("@/components/landing/pages/ProblemPage").then((m) => ({ default: m.ProblemPage }))
);
const TechnicalPage = React.lazy(() =>
  import("@/components/landing/pages/TechnicalPage").then((m) => ({ default: m.TechnicalPage }))
);

// Placeholder - uses HomePage for now
const NotFound = React.lazy(() =>
  import("@/components/landing/pages/HomePage").then((m) => ({ default: m.HomePage }))
);

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "who-its-for", Component: WhoItsForPage },
      { path: "pricing", Component: PricingPage },
      { path: "problem", Component: ProblemPage },
      { path: "technical", Component: TechnicalPage },
      { path: "login", element: <Navigate to="/app" replace /> },
      { path: "signin", element: <Navigate to="/app" replace /> },
    ],
  },

  {
    path: "/app/*",
    element: (
      <ErrorBoundary>
        <React.Suspense
          fallback={
            <div className="min-h-screen bg-[#0C1222] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div
                  className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: "#4154A3" }}
                />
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
              <div
                className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
                style={{ borderColor: "#4154A3" }}
              />
            </div>
          }
        >
        <OAuthCallbackPage />
      </React.Suspense>
    ),
  },

  { path: "*", Component: NotFound },
]);
