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
const LandingPage = React.lazy(() => import("@/pages/landing/LandingPage"));
const FeaturesPage = React.lazy(() => import("@/pages/landing/FeaturesPage"));
const ArchitecturePage = React.lazy(() => import("@/pages/landing/ArchitecturePage"));
const SecurityPage = React.lazy(() => import("@/pages/landing/SecurityPage"));
const ChangelogPage = React.lazy(() => import("@/pages/landing/ChangelogPage"));
const UseCasesPage = React.lazy(() => import("@/pages/landing/UseCasesPage"));
const ResourcesPage = React.lazy(() => import("@/pages/landing/ResourcesPage"));
const AboutPage = React.lazy(() => import("@/pages/landing/AboutPage"));
const BlogPage = React.lazy(() => import("@/pages/landing/BlogPage"));
const SignupPage = React.lazy(() => import("@/pages/landing/SignupPage"));
const CareersPage = React.lazy(() => import("@/pages/landing/CareersPage"));
const PressPage = React.lazy(() => import("@/pages/landing/PressPage"));
const ContactPage = React.lazy(() => import("@/pages/landing/ContactPage"));
const DocumentationPage = React.lazy(() => import("@/pages/landing/DocumentationPage"));
const ApiReferencePage = React.lazy(() => import("@/pages/landing/ApiReferencePage"));
const CommunityPage = React.lazy(() => import("@/pages/landing/CommunityPage"));
const SupportPage = React.lazy(() => import("@/pages/landing/SupportPage"));
const StatusPage = React.lazy(() => import("@/pages/landing/StatusPage"));
const PrivacyPage = React.lazy(() => import("@/pages/landing/PrivacyPage"));
const TermsPage = React.lazy(() => import("@/pages/landing/TermsPage"));
const CookiesPage = React.lazy(() => import("@/pages/landing/CookiesPage"));
const DpaPage = React.lazy(() => import("@/pages/landing/DpaPage"));
const PricingPage = React.lazy(() => import("@/components/landing/PricingPage").then((m) => ({ default: m.default })));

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
      { path: "pricing", Component: PricingPage },
      { path: "login", element: <Navigate to="/app" replace /> },
      { path: "signup", Component: SignupPage },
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
