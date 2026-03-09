/**
 * IntegrateWise App Router (app.integratewise.ai)
 *
 * - / → Landing (Home, Platform, How It Works, Use Cases, Integrations, Pricing)
 * - /app/* → AppShell (Login → Onboarding → Workspace)
 * - /oauth/callback/:provider → OAuth callback
 * - * → NotFound (link to app)
 */

import { createBrowserRouter } from "react-router";
import React from "react";

import { ErrorBoundary } from "@/AppShell";

const LandingLayout = React.lazy(() =>
  import("@/components/landing/LandingLayout").then((m) => ({ default: m.LandingLayout }))
);
const HomePage = React.lazy(() =>
  import("@/pages/landing/HomePage").then((m) => ({ default: m.HomePage }))
);
const PlatformPage = React.lazy(() =>
  import("@/pages/landing/PlatformPage").then((m) => ({ default: m.PlatformPage }))
);
const HowItWorksPage = React.lazy(() =>
  import("@/pages/landing/HowItWorksPage").then((m) => ({ default: m.HowItWorksPage }))
);
const UseCasesPage = React.lazy(() =>
  import("@/pages/landing/UseCasesPage").then((m) => ({ default: m.UseCasesPage }))
);
const IntegrationsPage = React.lazy(() =>
  import("@/pages/landing/IntegrationsPage").then((m) => ({ default: m.IntegrationsPage }))
);
const PricingPage = React.lazy(() =>
  import("@/pages/landing/PricingPage").then((m) => ({ default: m.PricingPage }))
);
const StoryPage = React.lazy(() =>
  import("@/pages/landing/StoryPage").then((m) => ({ default: m.StoryPage }))
);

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

const LandingFallback = (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <React.Suspense fallback={LandingFallback}>
        <LandingLayout />
      </React.Suspense>
    ),
    children: [
      { index: true, element: <React.Suspense fallback={LandingFallback}><HomePage /></React.Suspense> },
      { path: "platform", element: <React.Suspense fallback={LandingFallback}><PlatformPage /></React.Suspense> },
      { path: "how-it-works", element: <React.Suspense fallback={LandingFallback}><HowItWorksPage /></React.Suspense> },
      { path: "use-cases", element: <React.Suspense fallback={LandingFallback}><UseCasesPage /></React.Suspense> },
      { path: "integrations", element: <React.Suspense fallback={LandingFallback}><IntegrationsPage /></React.Suspense> },
      { path: "pricing", element: <React.Suspense fallback={LandingFallback}><PricingPage /></React.Suspense> },
      { path: "story", element: <React.Suspense fallback={LandingFallback}><StoryPage /></React.Suspense> },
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
