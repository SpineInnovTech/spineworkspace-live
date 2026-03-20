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
const HomePage = React.lazy(() =>
  import("@/components/site/pages/HomePage").then((m) => ({ default: m.HomePage }))
);
const PlatformPage = React.lazy(() =>
  import("@/components/landing/pages/PlatformPage").then((m) => ({ default: m.PlatformPage }))
);
const ProductPage = React.lazy(() =>
  import("@/components/landing/pages/ProductPage").then((m) => ({ default: m.ProductPage }))
);
const UseCasesPage = React.lazy(() =>
  import("@/components/landing/pages/UseCasesPage").then((m) => ({ default: m.UseCasesPage }))
);
const WorkspacePage = React.lazy(() =>
  import("@/components/landing/pages/WorkspacePage").then((m) => ({ default: m.WorkspacePage }))
);
const DemoPage = React.lazy(() =>
  import("@/components/site/pages/DemoPage").then((m) => ({ default: m.DemoPage }))
);
const WhoItsForPage = React.lazy(() =>
  import("@/components/landing/pages/WhoItsForPage").then((m) => ({ default: m.WhoItsForPage }))
);
const PricingPage = React.lazy(() =>
  import("@/components/landing/pages/PricingPage").then((m) => ({ default: m.PricingPage }))
);
const IntegrationsPage = React.lazy(() =>
  import("@/components/landing/pages/IntegrationsPage").then((m) => ({
    default: m.IntegrationsPage,
  }))
);
const SecurityPage = React.lazy(() =>
  import("@/components/landing/pages/SecurityPage").then((m) => ({ default: m.SecurityPage }))
);
const StoryPage = React.lazy(() =>
  import("@/components/landing/pages/StoryPage").then((m) => ({ default: m.StoryPage }))
);
const SignupPage = React.lazy(() =>
  import("@/components/site/pages/SignupPage").then((m) => ({ default: m.SignupPage }))
);
const DocsPage = React.lazy(() =>
  import("@/components/site/pages/DocsPage").then((m) => ({ default: m.DocsPage }))
);
const ImplementationsPage = React.lazy(() =>
  import("@/components/site/pages/ImplementationsPage").then((m) => ({
    default: m.ImplementationsPage,
  }))
);
const ContactPage = React.lazy(() =>
  import("@/components/site/pages/ContactPage").then((m) => ({ default: m.ContactPage }))
);
const LegalPage = React.lazy(() =>
  import("@/components/site/pages/LegalPage").then((m) => ({ default: m.LegalPage }))
);
const ProblemPage = React.lazy(() =>
  import("@/components/marketing-site/landing/ProblemPage").then((m) => ({
    default: m.ProblemPage,
  }))
);
const ArchitecturePage = React.lazy(() =>
  import("@/components/landing/pages/ArchitecturePage").then((m) => ({
    default: m.ArchitecturePage,
  }))
);
const GenericMarketingPage = React.lazy(
  () => import("@/components/marketing-site/landing/GenericMarketingPage")
);

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "product", Component: ProductPage },
      { path: "platform", Component: PlatformPage },
      { path: "use-cases", Component: UseCasesPage },
      { path: "workspace", Component: WorkspacePage },
      { path: "demo", Component: DemoPage },
      { path: "docs", Component: DocsPage },
      { path: "implementations", Component: ImplementationsPage },
      { path: "contact", Component: ContactPage },
      { path: "who-its-for", Component: WhoItsForPage },
      { path: "pricing", Component: PricingPage },
      { path: "integrations", Component: IntegrationsPage },
      { path: "security", Component: SecurityPage },
      { path: "story", Component: StoryPage },
      { path: "problem", Component: ProblemPage },
      { path: "architecture", Component: ArchitecturePage },
      { path: "technical", Component: ArchitecturePage },
      { path: "login", element: <Navigate to="/app" replace /> },
      { path: "signup", Component: SignupPage },
      { path: "signin", element: <Navigate to="/app" replace /> },
      { path: "legal/:doc", Component: LegalPage },
      { path: ":pageId", Component: GenericMarketingPage },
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
