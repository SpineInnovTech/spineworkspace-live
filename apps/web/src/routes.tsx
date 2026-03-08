/**
 * IntegrateWise Unified Router
 *
 * When VITE_LANDING_URL is set (e.g. https://integratewise.ai), marketing routes
 * redirect to apps/landing. The app (apps/web) at app.integratewise.ai then only
 * serves /app/* and /oauth/*. apps/landing is the main marketing site.
 *
 * ┌──────────────────────────┬──────────────────────────────────────┤
 * │ Route                    │ Component / Purpose                  │
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ MARKETING (Public)       │ RedirectToLanding when VITE_LANDING  │
 * │ /, /platform, etc.       │ _URL set; else HomePage, etc.         │
 * │ /login, /signin, /signup │ Redirect → /app (or landing /login) │
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ APP (Authenticated)      │ Lazy-loaded AppShell                 │
 * │ /app/*                   │ AppShell (stages below)              │
 * │ /app/work/:moduleId      │ Deep link to Work module (e.g. dashboard, accounts) │
 * │ /app/personal/:moduleId  │ Deep link to Personal module (e.g. calendar, notes) │
 * │  → stage: login          │ LoginPage — email/SSO                │
 * │  → stage: signup         │ SignUpPage — registration            │
 * │  → stage: onboarding     │ OnboardingFlowNew — 4-step setup     │
 * │  → stage: loading        │ LoaderPhase1 — data hydration        │
 * │  → stage: workspace      │ WorkspaceShellNew — main workspace   │
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ OAUTH                    │                                      │
 * │ /oauth/callback/:provider│ OAuthCallbackPage — provider redirect│
 * ├──────────────────────────┼──────────────────────────────────────┤
 * │ CATCH-ALL                │                                      │
 * │ *                        │ NotFound — 404 page                  │
 * └──────────────────────────┴──────────────────────────────────────┘
 *
 * CTA Routing:
 *   All "Start Free" / "Sign In" CTAs → /app
 *   Pricing tier CTAs → /app?plan={tier} or /app?intent=contact_sales
 *   OAuth success → /app/workspace?tab=integrations&connected={provider}
 *   OAuth error → /app/workspace?tab=integrations&error={error}
 *   404 "Back to Home" → /
 *   404 "Explore Platform" → /platform
 *
 * Navigation:
 *   Header: / /platform /who-its-for /pricing /integrations /security /story
 *   Footer: /platform /integrations /pricing /security /story /who-its-for /login
 *
 * Infrastructure:
 *   Frontend: Cloudflare Pages (Vite static build)
 *   Backend:  Cloudflare Workers (Gateway → Pipeline → Intelligence → BFF)
 *   Auth:     Supabase Auth (Google SSO, GitHub SSO, email/password)
 *   Secrets:  Doppler (189+ secrets across environments)
 */

import { createBrowserRouter, Navigate } from "react-router";
import React from "react";

// === LANDING REDIRECT (when apps/landing is main marketing) ===
import { RedirectToLanding } from "@/components/landing/redirect-to-landing";

// === MARKETING PAGES (fallback when VITE_LANDING_URL not set, e.g. local dev) ===
import { Layout as MarketingLayout } from "@/components/landing/Layout";
import { HomePage } from "@/components/landing/HomePage";
import { PlatformPage } from "@/components/landing/PlatformPage";
import { WhoItsForPage } from "@/components/landing/WhoItsForPage";
import { PricingPage } from "@/components/landing/PricingPage";
import { SecurityPage } from "@/components/landing/SecurityPage";
import { StoryPage } from "@/components/landing/StoryPage";
import { IntegrationsPage } from "@/components/landing/IntegrationsPage";
import { NotFound } from "@/components/landing/NotFound";

const LANDING_URL = import.meta.env.VITE_LANDING_URL || "";

// === APP SHELL (from Dir 2: IntegrateWise Business Operations Design) ===
// Lazy-loaded for code splitting — marketing site loads instantly
const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

export const router = createBrowserRouter([
  // ─── Marketing Site (or redirect to apps/landing when VITE_LANDING_URL set) ─
  {
    path: "/",
    Component: LANDING_URL ? RedirectToLanding : MarketingLayout,
    children: LANDING_URL
      ? [
          { index: true, Component: RedirectToLanding },
          { path: "*", Component: RedirectToLanding },
        ]
      : [
          { index: true, Component: HomePage },
          { path: "platform", Component: PlatformPage },
          { path: "who-its-for", Component: WhoItsForPage },
          { path: "pricing", Component: PricingPage },
          { path: "security", Component: SecurityPage },
          { path: "story", Component: StoryPage },
          { path: "integrations", Component: IntegrationsPage },
          { path: "login", element: <Navigate to="/app" replace /> },
          { path: "signup", element: <Navigate to="/app?signup=1" replace /> },
          { path: "signin", element: <Navigate to="/app" replace /> },
        ],
  },

  // ─── Application (Authenticated Workspace) ─────────────────
  {
    path: "/app/*",
    element: (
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
    ),
  },

  // ─── OAuth Callback (provider redirects here) ──────────────────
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

  // ─── 404 Catch-all ─────────────────────────────────────────
  {
    path: "*",
    Component: NotFound,
  },
]);
