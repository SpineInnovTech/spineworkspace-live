/**
 * IntegrateWise App Router
 *
 * Slug-driven top-level routes. The canonical module map lives in
 * `lib/router-config.ts`; this file builds the React Router route tree
 * from that config so the route surface and slug lookup are the same
 * source of truth.
 *
 * Canonical entry flow:
 *   /                → Marketing landing
 *   /app/*           → Authenticated workbench
 *   /app/:module     → Slug-based module routing
 *   /auth/*          → Identity provider callbacks
 *   /dev/*           → Dev/preview surfaces
 */

import React, { useEffect } from "react";
import { createBrowserRouter, useParams } from "react-router";

import { ErrorBoundary } from "@/components/core/error-boundary";
import { MODULE_ROUTES } from "@/lib/router-config";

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
const AuthCallbackPage = React.lazy(() => import("@/legacy-pages/AuthCallback"));
const LandingPage = React.lazy(() => import("@/legacy-pages/LandingPage"));
const MarketingShell = React.lazy(() => import("@/legacy-pages/marketing/MarketingShell"));
const PlatformPage = React.lazy(() => import("@/legacy-pages/marketing/PlatformPage"));
const WorkbenchesPage = React.lazy(() => import("@/legacy-pages/marketing/WorkbenchesPage"));
const EcosystemPage = React.lazy(() => import("@/legacy-pages/marketing/EcosystemPage"));
const SolutionsPage = React.lazy(() => import("@/legacy-pages/marketing/SolutionsPage"));
const PricingPage = React.lazy(() => import("@/legacy-pages/marketing/PricingPage"));
const BlogPage = React.lazy(() => import("@/legacy-pages/marketing/BlogPage"));
const DevelopersPage = React.lazy(() => import("@/legacy-pages/marketing/DevelopersPage"));
const ResourcesPage = React.lazy(() => import("@/legacy-pages/marketing/ResourcesPage"));
const AboutPage = React.lazy(() => import("@/legacy-pages/marketing/AboutPage"));
const ContactPage = React.lazy(() => import("@/legacy-pages/marketing/ContactPage"));
const DocsPage = React.lazy(() => import("@/legacy-pages/marketing/DocsPage"));
const ChangelogPage = React.lazy(() => import("@/legacy-pages/marketing/ChangelogPage"));
const PortfolioPage = React.lazy(() => import("@/legacy-pages/marketing/PortfolioPage"));
const MarketplacePage = React.lazy(() => import("@/legacy-pages/marketplace/MarketplacePage"));
const OnboardingShell = React.lazy(() => import("@/OnboardingShell"));
const PluginHostShell = React.lazy(() =>
  import("@/components/plugin/plugin-host-shell").then((m) => ({ default: m.PluginHostShell }))
);
const MarketplaceModule = React.lazy(() =>
  import("@/components/l1/views/marketplace-module").then((m) => ({ default: m.MarketplaceModule }))
);

type MarketingPageSlug =
  | "platform"
  | "workbenches"
  | "ecosystem"
  | "solutions"
  | "pricing"
  | "blog"
  | "developers"
  | "resources"
  | "about"
  | "contact"
  | "docs"
  | "changelog"
  | "portfolio";

const marketingPages: Record<MarketingPageSlug, React.LazyExoticComponent<React.ComponentType>> = {
  platform: PlatformPage,
  workbenches: WorkbenchesPage,
  ecosystem: EcosystemPage,
  solutions: SolutionsPage,
  pricing: PricingPage,
  blog: BlogPage,
  developers: DevelopersPage,
  resources: ResourcesPage,
  about: AboutPage,
  contact: ContactPage,
  docs: DocsPage,
  changelog: ChangelogPage,
  portfolio: PortfolioPage,
};

/**
 * Marketing routes are rendered directly in apps/web because integratewise.ai
 * is now a unified frontend. No external marketing-site redirect is used.
 */
function HomeRoute() {
  return (
    <ErrorBoundary>
      {workspaceSuspense(
        <MarketingShell>
          <LandingPage />
        </MarketingShell>
      )}
    </ErrorBoundary>
  );
}

function MarketingSlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const normalized = (slug ?? "").toLowerCase();

  const PageComponent = marketingPages[normalized as MarketingPageSlug];
  if (!PageComponent) {
    return <NotFound />;
  }
  return <ErrorBoundary>{workspaceSuspense(<PageComponent />)}</ErrorBoundary>;
}

function DocsSlugPage() {
  const { slug } = useParams<{ slug: string }>();
  return <DocsPage slug={slug} />;
}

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

function MarketingIndexPage() {
  return (
    <ErrorBoundary>
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Redirecting to the marketing site...</p>
          <a href="/marketing" className="text-primary font-semibold hover:underline">
            Continue to /marketing
          </a>
        </div>
      </div>
    </ErrorBoundary>
  );
}

function workspaceSuspense(children: React.ReactNode) {
  return (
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
      {children}
    </React.Suspense>
  );
}

/**
 * Builds the top-level router from the canonical slug map.
 *
 * Framework note: this is still React Router at runtime, but the module
 * map comes from `router-config.ts`, so another adapter can derive its
 * own route definitions from the same source.
 */
export function createAppRouter() {
  return createBrowserRouter([
    {
      path: "/",
      element: <HomeRoute />,
    },
    {
      path: "/:slug",
      element: <ErrorBoundary>{workspaceSuspense(<MarketingSlugPage />)}</ErrorBoundary>,
    },
    {
      path: "/marketing",
      element: <ErrorBoundary>{workspaceSuspense(<MarketingIndexPage />)}</ErrorBoundary>,
    },
    {
      path: "/marketplace",
      element: <ErrorBoundary>{workspaceSuspense(<MarketplacePage />)}</ErrorBoundary>,
    },
    {
      path: "/marketplace/:connectorId",
      element: <ErrorBoundary>{workspaceSuspense(<MarketplacePage />)}</ErrorBoundary>,
    },
    {
      path: "/plugin/*",
      element: <ErrorBoundary>{workspaceSuspense(<PluginHostShell />)}</ErrorBoundary>,
    },
    {
      path: "/app/marketplace",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/app/marketplace/:connectorId",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/onboarding",
      element: <ErrorBoundary>{workspaceSuspense(<OnboardingShell />)}</ErrorBoundary>,
    },
    {
      path: "/onboarding/*",
      element: <ErrorBoundary>{workspaceSuspense(<OnboardingShell />)}</ErrorBoundary>,
    },
    {
      path: "/app/:module",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/app",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/app/*",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/login",
      element: <ErrorBoundary>{workspaceSuspense(<AppShell />)}</ErrorBoundary>,
    },
    {
      path: "/auth/callback",
      element: <ErrorBoundary>{workspaceSuspense(<AuthCallbackPage />)}</ErrorBoundary>,
    },
    {
      path: "/oauth/callback/:provider",
      element: <ErrorBoundary>{workspaceSuspense(<OAuthCallbackPage />)}</ErrorBoundary>,
    },
    {
      path: "/dev/workspace/*",
      element: <ErrorBoundary>{workspaceSuspense(<MockWorkspacePage />)}</ErrorBoundary>,
    },
    {
      path: "/dev/workbench",
      element: (
        <ErrorBoundary>
          <div
            className="min-h-screen flex items-center justify-center"
            style={{ background: "var(--iw-paper, #f4f0e8)" }}
          >
            <div
              className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "var(--iw-forest, #1a3a2a)" }}
            />
          </div>
        </ErrorBoundary>
      ),
    },
    { path: "*", Component: NotFound },
  ]);
}

/**
 * Backwards-compatible router export.
 *
 * Existing code importing `router` from `./routes` continues to work.
 * New code should prefer `createAppRouter()`.
 */
export const router = createAppRouter();

export const availableModules = MODULE_ROUTES;
