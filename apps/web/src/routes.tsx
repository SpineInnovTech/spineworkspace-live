/**
 * IntegrateWise Unified Router
 *
 * Single app: marketing (landing) + workspace. No separate apps/landing.
 *
 * ┌──────────────────────────┬──────────────────────────────────────┐
 * │ MARKETING (Public)       │ LandingLayout (Navigation + Footer)   │
 * │ /, /features, /contact   │ Pages from src/pages/landing/         │
 * │ /login, /signin, /signup │ Navigate → /app                        │
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ APP (Authenticated)      │ Lazy-loaded AppShell                  │
 * │ /app/*                   │ Login → Onboarding → Workspace        │
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ OAUTH                    │ /oauth/callback/:provider            │
 * └──────────────────────────┴──────────────────────────────────────┘
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

import { LandingLayout } from "@/components/landing/LandingLayout";
import { NotFound } from "@/components/landing/pages/NotFound";

// Import ErrorBoundary from AppShell
import { ErrorBoundary } from "@/AppShell";

// Landing pages (lazy for code splitting)
const HomePage = React.lazy(() => import("@/components/landing/pages/HomePage"));
const PlatformPage = React.lazy(() => import("@/components/landing/pages/PlatformPage").then(m => ({ default: m.PlatformPage })));
const WhoItsForPage = React.lazy(() => import("@/components/landing/pages/WhoItsForPage").then(m => ({ default: m.WhoItsForPage })));
const PricingPage = React.lazy(() => import("@/components/landing/pages/PricingPage").then(m => ({ default: m.PricingPage })));
const IntegrationsPage = React.lazy(() => import("@/components/landing/pages/IntegrationsPage").then(m => ({ default: m.IntegrationsPage })));
const SecurityPage = React.lazy(() => import("@/components/landing/pages/SecurityPage").then(m => ({ default: m.SecurityPage })));
const StoryPage = React.lazy(() => import("@/components/landing/pages/StoryPage").then(m => ({ default: m.StoryPage })));
const SignupPage = React.lazy(() => import("@/pages/landing/SignupPage"));
// World-class marketing components (replacing orphaned marketing-site)
const WorldClassLanding = React.lazy(() => import("@/components/marketing-excellence/LandingPage").then(m => ({ default: m.LandingPage })));
const WorldClassArchitecture = React.lazy(() => import("@/components/marketing-excellence/ArchitecturePage").then(m => ({ default: m.ArchitecturePage })));
const WorldClassPricing = React.lazy(() => import("@/components/marketing-excellence/PricingPage").then(m => ({ default: m.PricingPage })));

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "platform", Component: PlatformPage },
      { path: "who-its-for", Component: WhoItsForPage },
      { path: "pricing", Component: WorldClassPricing },
      { path: "integrations", Component: IntegrationsPage },
      { path: "security", Component: SecurityPage },
      { path: "story", Component: StoryPage },
      { path: "problem", Component: WorldClassLanding },
      { path: "architecture", Component: WorldClassArchitecture },
      { path: "technical", Component: WorldClassArchitecture },
      { path: "login", element: <Navigate to="/app" replace /> },
      { path: "signup", element: <Navigate to="/app?signup=1" replace /> },
      { path: "signin", element: <Navigate to="/app" replace /> },
      { path: ":pageId", Component: WorldClassLanding },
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
