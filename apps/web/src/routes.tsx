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
import { NotFound } from "@/components/landing/NotFound";

// Import ErrorBoundary from AppShell
import { ErrorBoundary } from "@/AppShell";

// Landing pages (lazy for code splitting)
const LandingPage = React.lazy(() => import("@/pages/landing/LandingPage").then((m) => ({ default: m.default })));
const FeaturesPage = React.lazy(() => import("@/pages/landing/FeaturesPage").then((m) => ({ default: m.default })));
const ArchitecturePage = React.lazy(() => import("@/pages/landing/ArchitecturePage").then((m) => ({ default: m.default })));
const SecurityPage = React.lazy(() => import("@/pages/landing/SecurityPage").then((m) => ({ default: m.default })));
const ChangelogPage = React.lazy(() => import("@/pages/landing/ChangelogPage").then((m) => ({ default: m.default })));
const UseCasesPage = React.lazy(() => import("@/pages/landing/UseCasesPage").then((m) => ({ default: m.default })));
const ResourcesPage = React.lazy(() => import("@/pages/landing/ResourcesPage").then((m) => ({ default: m.default })));
const AboutPage = React.lazy(() => import("@/pages/landing/AboutPage").then((m) => ({ default: m.default })));
const BlogPage = React.lazy(() => import("@/pages/landing/BlogPage").then((m) => ({ default: m.default })));
const SignupPage = React.lazy(() => import("@/pages/landing/SignupPage").then((m) => ({ default: m.default })));
const CareersPage = React.lazy(() => import("@/pages/landing/CareersPage").then((m) => ({ default: m.default })));
const PressPage = React.lazy(() => import("@/pages/landing/PressPage").then((m) => ({ default: m.default })));
const ContactPage = React.lazy(() => import("@/pages/landing/ContactPage").then((m) => ({ default: m.default })));
const DocumentationPage = React.lazy(() => import("@/pages/landing/DocumentationPage").then((m) => ({ default: m.default })));
const ApiReferencePage = React.lazy(() => import("@/pages/landing/ApiReferencePage").then((m) => ({ default: m.default })));
const CommunityPage = React.lazy(() => import("@/pages/landing/CommunityPage").then((m) => ({ default: m.default })));
const SupportPage = React.lazy(() => import("@/pages/landing/SupportPage").then((m) => ({ default: m.default })));
const StatusPage = React.lazy(() => import("@/pages/landing/StatusPage").then((m) => ({ default: m.default })));
const PrivacyPage = React.lazy(() => import("@/pages/landing/PrivacyPage").then((m) => ({ default: m.default })));
const TermsPage = React.lazy(() => import("@/pages/landing/TermsPage").then((m) => ({ default: m.default })));
const CookiesPage = React.lazy(() => import("@/pages/landing/CookiesPage").then((m) => ({ default: m.default })));
const DpaPage = React.lazy(() => import("@/pages/landing/DpaPage").then((m) => ({ default: m.default })));

const AppShell = React.lazy(() => import("@/AppShell"));
const OAuthCallbackPage = React.lazy(() => import("@/components/connectors/oauth-callback"));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingLayout,
    children: [
      { index: true, Component: LandingPage },
      { path: "features", Component: FeaturesPage },
      { path: "architecture", Component: ArchitecturePage },
      { path: "product", Component: ArchitecturePage },
      { path: "security", Component: SecurityPage },
      { path: "changelog", Component: ChangelogPage },
      { path: "use-cases", Component: UseCasesPage },
      { path: "resources", Component: ResourcesPage },
      { path: "about", Component: AboutPage },
      { path: "blog", Component: BlogPage },
      { path: "careers", Component: CareersPage },
      { path: "press", Component: PressPage },
      { path: "contact", Component: ContactPage },
      { path: "documentation", Component: DocumentationPage },
      { path: "api-reference", Component: ApiReferencePage },
      { path: "community", Component: CommunityPage },
      { path: "support", Component: SupportPage },
      { path: "status", Component: StatusPage },
      { path: "privacy", Component: PrivacyPage },
      { path: "terms", Component: TermsPage },
      { path: "cookies", Component: CookiesPage },
      { path: "dpa", Component: DpaPage },
      // Marketing/auth pages - minimal redirects to fix immediate issues
      { path: "login", element: <Navigate to="/app" replace /> },
      { path: "signup", Component: SignupPage },
      { path: "signin", element: <Navigate to="/app" replace /> },
      { path: "pricing", element: <Navigate to="/app" replace /> },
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
