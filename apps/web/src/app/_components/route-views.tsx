"use client";

import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";
import { ClientProviders } from "../client-providers";

const LoadingSurface = () => (
  <div className="min-h-screen bg-background flex items-center justify-center" aria-busy="true">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  </div>
);

const AppShell = dynamic(() => import("@/AppShell"), {
  ssr: false,
  loading: LoadingSurface,
});
const OnboardingShell = dynamic(() => import("@/OnboardingShell"), {
  ssr: false,
  loading: LoadingSurface,
});
const MarketplacePage = dynamic(() => import("@/legacy-pages/marketplace/MarketplacePage"), {
  ssr: false,
  loading: LoadingSurface,
});
const AuthCallback = dynamic(() => import("@/legacy-pages/AuthCallback"), {
  ssr: false,
  loading: LoadingSurface,
});
const OAuthCallback = dynamic(() => import("@/components/connectivity/connectors/oauth-callback"), {
  ssr: false,
  loading: LoadingSurface,
});
const DescopeAuthEntry = dynamic(() => import("@/components/core/auth/descope-auth-entry"), {
  ssr: false,
  loading: LoadingSurface,
});
const ClerkAuthEntry = dynamic(() => import("@/components/core/auth/clerk-auth-entry"), {
  ssr: false,
  loading: LoadingSurface,
});

const LandingPage = dynamic(() => import("@/legacy-pages/LandingPage"), {
  ssr: false,
  loading: LoadingSurface,
});
const MarketingShell = dynamic(() => import("@/legacy-pages/marketing/MarketingShell"), {
  ssr: false,
  loading: LoadingSurface,
});
const PlatformPage = dynamic(() => import("@/legacy-pages/marketing/PlatformPage"), { ssr: false });
const WorkbenchesPage = dynamic(() => import("@/legacy-pages/marketing/WorkbenchesPage"), {
  ssr: false,
});
const EcosystemPage = dynamic(() => import("@/legacy-pages/marketing/EcosystemPage"), {
  ssr: false,
});
const SolutionsPage = dynamic(() => import("@/legacy-pages/marketing/SolutionsPage"), {
  ssr: false,
});
const PricingPage = dynamic(() => import("@/legacy-pages/marketing/PricingPage"), { ssr: false });
const BlogPage = dynamic(() => import("@/legacy-pages/marketing/BlogPage"), { ssr: false });
const DevelopersPage = dynamic(() => import("@/legacy-pages/marketing/DevelopersPage"), {
  ssr: false,
});
const ResourcesPage = dynamic(() => import("@/legacy-pages/marketing/ResourcesPage"), {
  ssr: false,
});
const AboutPage = dynamic(() => import("@/legacy-pages/marketing/AboutPage"), { ssr: false });
const ContactPage = dynamic(() => import("@/legacy-pages/marketing/ContactPage"), { ssr: false });
const ChangelogPage = dynamic(() => import("@/legacy-pages/marketing/ChangelogPage"), {
  ssr: false,
});
const PortfolioPage = dynamic(() => import("@/legacy-pages/marketing/PortfolioPage"), {
  ssr: false,
});

const marketingPages: Record<string, ComponentType> = {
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
  changelog: ChangelogPage,
  portfolio: PortfolioPage,
};

function LegacyClientRoute({ children }: { children: ReactNode }) {
  return <ClientProviders>{children}</ClientProviders>;
}

export function MarketingHome() {
  return (
    <LegacyClientRoute>
      <MarketingShell>
        <LandingPage />
      </MarketingShell>
    </LegacyClientRoute>
  );
}

export function MarketingPage({ slug }: { slug: string }) {
  const Page = marketingPages[slug];
  return Page ? (
    <LegacyClientRoute>
      <Page />
    </LegacyClientRoute>
  ) : (
    <MarketingHome />
  );
}

/** Renders authenticated work through a route-owned App Router mount point. */
export function WorkbenchRoute({ routeBase = "/app" }: { routeBase?: string }) {
  return (
    <LegacyClientRoute>
      <AppShell routeBase={routeBase} />
    </LegacyClientRoute>
  );
}

export function OnboardingRoute() {
  return (
    <LegacyClientRoute>
      <OnboardingShell />
    </LegacyClientRoute>
  );
}

export function MarketplaceRoute() {
  return (
    <LegacyClientRoute>
      <MarketplacePage />
    </LegacyClientRoute>
  );
}

export function AuthCallbackRoute() {
  return (
    <LegacyClientRoute>
      <AuthCallback />
    </LegacyClientRoute>
  );
}

export function AuthEntryRoute({ mode }: { mode: "sign-in" | "sign-up" }) {
  // Clerk is canonical browser identity (July 29 freeze decision).
  // DescopeAuthEntry retained for local dev fallback only.
  const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return (
    <LegacyClientRoute>
      {isClerkConfigured ? (
        <ClerkAuthEntry mode={mode} />
      ) : (
        <DescopeAuthEntry mode={mode} />
      )}
    </LegacyClientRoute>
  );
}

export function OAuthCallbackRoute() {
  return (
    <LegacyClientRoute>
      <OAuthCallback />
    </LegacyClientRoute>
  );
}
