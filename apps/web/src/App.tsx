import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import faviconSrc from "figma:asset/bcaf13c3a18bdb4dbfd3ccee1dd81293eb966a9a.png";

// ── Landing Pages ──
import { Navbar } from "./components/landing/Navbar";
import { Hero } from "./components/landing/Hero";
import { Problem } from "./components/landing/Problem";
import { Pillars } from "./components/landing/Pillars";
import { Audience } from "./components/landing/Audience";
import { Comparison } from "./components/landing/Comparison";
import { Differentiators } from "./components/landing/Differentiators";
import { Integrations } from "./components/landing/Integrations";
import { Pricing } from "./components/landing/Pricing";
import { Footer } from "./components/landing/Footer";
import { TechnicalPage } from "./components/landing/TechnicalPage";
import { ProblemPage } from "./components/landing/ProblemPage";
import { AudiencePage } from "./components/landing/AudiencePage";
import { PricingPage } from "./components/landing/PricingPage";
import { GenericPage } from "./components/landing/GenericPage";

import { UnifiedLandingPage } from "./components/landing/UnifiedLandingPage";

// ── Auth ──
import { LoginPage } from "./components/auth/login-page";
import { SignUpPage } from "./components/auth/signup-page";
import { AuthProvider, useAuth } from "./components/auth/auth-provider";

// ── API Client (Gateway wiring) ──
import {
  initApiClient,
  getViewContextValue,
  workspace,
  getApiBaseUrl,
  connector,
} from "./lib/api-client";

/** Demo mode flag — set VITE_DEMO_AUTH=true to use setTimeout-based demo auth */
const DEMO_AUTH = import.meta.env.VITE_DEMO_AUTH === "true";

// ── Full Workspace System ──
import { SpineProvider, useSpine } from "./components/spine/spine-client";
import { GoalProvider } from "./components/goal-framework/goal-context";
import { OnboardingFlow } from "./components/onboarding/onboarding-flow";
import { WorkspaceShell } from "./components/workspace-shell";
import { ThemeProvider } from "./components/theme-provider";
import { AppOverviewPage } from "./components/app-overview-page";
import type { CTXEnum, OrgType } from "./components/spine/types";

// ── Page types ──
type Page = string;

const DEDICATED_PAGES = new Set(["home", "technical", "problem", "audience", "pricing", "app"]);

const HASH_TO_PAGE: Record<string, string> = {
  technical: "technical",
  problem: "problem",
  audience: "audience",
  pricing: "pricing",
  app: "app",
  legend: "legend",
  // Architecture alias
  architecture: "technical",
};

// All valid page hashes (includes both dedicated and generic pages)
const ALL_PAGES = new Set([
  "technical",
  "problem",
  "audience",
  "pricing",
  "app",
  "platform-overview",
  "architecture",
  "features",
  "security",
  "enterprise-integration",
  "connect",
  "context",
  "cognition",
  "action",
  "memory",
  "correct",
  "repeat",
  "solutions",
  "use-cases",
  "customer-data-unification",
  "automated-revops-billing-sync",
  "proactive-integration-monitoring",
  "zero-disruption-integration-upgrades",
  "ai-assisted-compliance-audit",
  "contextual-ai",
  "human-approved-actions",
  "evidence-backed-executions",
  "three-worlds-in-one-sync",
  "by-role",
  "csm",
  "revops-role",
  "founders-executives",
  "operations",
  "it-admin-security",
  "freelancers",
  "students",
  "blog",
  "blog-post",
  "newsletter",
  "resources",
  "guides",
  "webinars",
  "documentation",
  "case-studies",
  "contact",
  "legal",
  "support",
  "careers",
  "legend",
  "privacy",
  "terms",
]);

const PAGE_TRANSITION = { duration: 0.3 };

// ─── API Client Init (Phase 2 wiring) ───────────────────────────────────────

/** Demo mode: null token, "default" tenant */
function DemoWorkspaceApp() {
  useEffect(() => {
    initApiClient({
      getAccessToken: () => null,
      getTenantId: () => "default",
      getViewContext: getViewContextValue,
    });
  }, []);
  return <WorkspaceApp />;
}

/** Real mode: wraps in AuthProvider, passes real Supabase token to API client */
function AuthenticatedWorkspaceApp() {
  const auth = useAuth();

  useEffect(() => {
    initApiClient({
      getAccessToken: () => auth.accessToken,
      getTenantId: () => auth.user?.id ?? "default",
      getViewContext: getViewContextValue,
    });
  }, [auth.accessToken, auth.user?.id]);

  // Show loading while auth is restoring session
  if (auth.loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return <WorkspaceApp authMethods={auth} />;
}

/** Entry point: chooses demo or real auth */
function WorkspaceAppWithApiClient() {
  if (DEMO_AUTH) return <DemoWorkspaceApp />;
  return (
    <AuthProvider>
      <AuthenticatedWorkspaceApp />
    </AuthProvider>
  );
}

// ─── Workspace App (Login → Onboarding → Workspace) ─────────────────────────

interface WorkspaceAppProps {
  authMethods?: {
    signIn: (email: string, password: string) => Promise<boolean>;
    signUp: (name: string, email: string, password: string) => Promise<boolean>;
    signInWithGoogle: () => Promise<void>;
    signInWithGitHub: () => Promise<void>;
    signOut: () => Promise<void>;
    user: { id: string; email?: string; user_metadata?: Record<string, any> } | null;
    error: string;
    clearError: () => void;
    resetPassword: (email: string) => Promise<boolean>;
  };
}

function WorkspaceApp({ authMethods }: WorkspaceAppProps = {}) {
  const spine = useSpine();
  const isRealAuth = !!authMethods;

  // If real auth and user is already logged in, check onboarding status
  const initialAuth = (() => {
    if (isRealAuth && authMethods.user) {
      const meta = authMethods.user.user_metadata;
      if (meta?.onboarding_complete) return "workspace" as const;
      return "onboarding" as const;
    }
    if (typeof window === "undefined") return "login" as const;
    const params = new URLSearchParams(window.location.search);
    return params.get("signup") === "1" ? ("signup" as const) : ("login" as const);
  })();

  const [authState, setAuthState] = useState<
    "login" | "signup" | "onboarding" | "overview" | "workspace"
  >(initialAuth);
  const [orgType, setOrgType] = useState<OrgType>("PRODUCT");
  const [activeCtx, setActiveCtx] = useState<CTXEnum>("CTX_BIZOPS");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [signUpError, setSignUpError] = useState("");
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [registeredName, setRegisteredName] = useState("");

  // ── OAuth Callback Detection (connector OAuth, e.g. HubSpot/Salesforce) ──
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/^\/oauth\/callback\/([a-zA-Z0-9_-]+)/);
    if (!match) return;
    const provider = match[1];
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (!code || !state) return;

    connector
      .callback(provider, code, state)
      .then(() => {
        console.log(`[App] OAuth callback success: ${provider}`);
        // Trigger initial sync (creamy) so basic details are hydrated; auth on sync wired after final testing.
        connector
          .triggerInitialSync(provider)
          .catch((e) => console.warn(`[App] Initial sync trigger failed (${provider}):`, e));
        window.history.replaceState({}, "", "/app");
      })
      .catch((err) => {
        console.error(`[App] OAuth callback error (${provider}):`, err);
        window.history.replaceState({}, "", "/app");
      });
  }, []);

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      setLoginLoading(true);
      setLoginError("");
      if (isRealAuth) {
        const ok = await authMethods.signIn(email, password);
        setLoginLoading(false);
        if (ok) {
          const meta = authMethods.user?.user_metadata;
          setAuthState(meta?.onboarding_complete ? "workspace" : "onboarding");
        } else {
          setLoginError(authMethods.error || "Sign in failed");
        }
      } else {
        // Demo login — accepts any credentials
        await new Promise((r) => setTimeout(r, 800));
        setLoginLoading(false);
        setAuthState("onboarding");
      }
    },
    [isRealAuth, authMethods]
  );

  const handleSignUp = useCallback(
    async (name: string, email: string, password: string) => {
      setSignUpLoading(true);
      setSignUpError("");
      if (isRealAuth) {
        const ok = await authMethods.signUp(name, email, password);
        setSignUpLoading(false);
        if (ok) {
          setRegisteredName(name);
          setAuthState("onboarding");
        } else {
          setSignUpError(authMethods.error || "Sign up failed");
        }
      } else {
        // Demo sign-up — accepts any input
        await new Promise((r) => setTimeout(r, 1000));
        setRegisteredName(name);
        setSignUpLoading(false);
        setAuthState("onboarding");
      }
    },
    [isRealAuth, authMethods]
  );

  const handleOnboardingStepComplete = useCallback(
    (
      stepIndex: number,
      partial: Partial<{
        userName: string;
        userType: string;
        industry: string;
        departments: string[];
        activeCtx: CTXEnum;
        companySize: string;
        connectedApps: string[];
        desiredOutcome: string;
        workspaceName: string;
        workspaceType?: string;
      }>
    ) => {
      if (!getApiBaseUrl()) return;
      // Progressive hydration: seed spine config after Profile (step 1) — 4-screen flow
      if (stepIndex === 1 && (partial.industry || partial.departments?.length)) {
        workspace
          .initialize({
            userName: partial.userName || "User",
            connectedApps: [],
            industry: partial.industry || "SAAS_TECH",
            userType: partial.userType || "work",
            activeCtx: partial.activeCtx || "CTX_BIZOPS",
            departments: partial.departments ?? ["SALES"],
            companySize: partial.companySize,
            workspaceType: partial.workspaceType,
          })
          .catch(() => {});
      }
    },
    []
  );

  const handleOnboardingComplete = useCallback(
    async (data: {
      userName: string;
      userType: string;
      industry: string;
      departments: string[];
      activeCtx: CTXEnum;
      companySize: string;
      connectedApps: string[];
      desiredOutcome: string;
      workspaceName: string;
      workspaceType?: string;
      linkKnowledgeUIToEntity360?: "yes" | "no";
    }) => {
      // If user registered a name during sign-up, pass it forward
      const finalData = registeredName
        ? { ...data, userName: data.userName || registeredName }
        : data;

      // Map userType to legacy OrgType for backward compat
      const orgType: OrgType = finalData.userType === "business" ? "HYBRID" : "PRODUCT";
      setOrgType(orgType);
      setActiveCtx(finalData.activeCtx);

      // L0→L1: Spine init (Supabase)
      try {
        await spine.initialize({
          connectedApps: finalData.connectedApps,
          userName: finalData.userName,
          role: finalData.departments[0] || "SALES",
          orgType,
          activeCtx: finalData.activeCtx,
        });
      } catch (err) {}

      // L0→L3: Workspace init (Gateway) when API configured
      if (getApiBaseUrl()) {
        try {
          await workspace.initialize({
            connectedApps: finalData.connectedApps,
            userName: finalData.userName,
            activeCtx: finalData.activeCtx,
            orgType,
            industry: finalData.industry,
            companySize: finalData.companySize,
            userType: finalData.userType,
            departments: finalData.departments,
            desiredOutcome: finalData.desiredOutcome,
            workspaceName: finalData.workspaceName,
            workspaceType: finalData.workspaceType,
            linkKnowledgeUIToEntity360: finalData.linkKnowledgeUIToEntity360,
          });
          // L3 Adaptive Spine: seed schema observations for primary department
          const domain = finalData.departments[0] || "SALES";
          const connectors = (finalData.connectedApps || []).reduce<Record<string, boolean>>(
            (acc, app) => {
              acc[app] = true;
              return acc;
            },
            {}
          );
          await workspace
            .initializeSpine({ domain, connectors, industry: finalData.industry })
            .catch(() => {});
          // Wiring roadmap Item 3: trigger initial (creamy) sync for each connected tool so Spine is hydrated before workspace
          const apps = finalData.connectedApps || [];
          for (const provider of apps) {
            connector
              .triggerInitialSync(provider)
              .catch((e) =>
                console.warn(`[App] Initial sync trigger (${provider}):`, e?.message || e)
              );
          }
        } catch (err) {
          console.warn("[App] L0→L3 workspace.initialize:", err);
        }
      }

      setAuthState("workspace");
    },
    [spine, registeredName]
  );

  if (authState === "login") {
    return (
      <LoginPage
        onLogin={handleLogin}
        onSignUp={() => {
          setLoginError("");
          authMethods?.clearError?.();
          setAuthState("signup");
        }}
        onForgotPassword={(email) => {
          if (email && authMethods?.resetPassword) authMethods.resetPassword(email);
        }}
        onGoogleLogin={authMethods?.signInWithGoogle}
        onGitHubLogin={authMethods?.signInWithGitHub}
        error={loginError}
        loading={loginLoading}
      />
    );
  }

  if (authState === "signup") {
    return (
      <SignUpPage
        onSignUp={handleSignUp}
        onGoToLogin={() => {
          setSignUpError("");
          authMethods?.clearError?.();
          setAuthState("login");
        }}
        onGoogleSignUp={authMethods?.signInWithGoogle}
        onGitHubSignUp={authMethods?.signInWithGitHub}
        error={signUpError}
        loading={signUpLoading}
      />
    );
  }

  if (authState === "onboarding") {
    return (
      <OnboardingFlow
        onComplete={handleOnboardingComplete}
        onStepComplete={handleOnboardingStepComplete}
        userEmail={authMethods?.user?.email ?? undefined}
      />
    );
  }

  if (authState === "overview") {
    return (
      <AppOverviewPage
        onNavigateToWorkspace={() => setAuthState("workspace")}
        onLogout={() => setAuthState("login")}
      />
    );
  }

  return (
    <GoalProvider initialOrgType={orgType}>
      <WorkspaceShell
        initialCtx={activeCtx}
        onNavigateToOverview={() => setAuthState("overview")}
        onLogout={async () => {
          if (isRealAuth) await authMethods.signOut();
          document.documentElement.classList.remove("dark");
          setAuthState("login");
        }}
      />
    </GoalProvider>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");

  // Set favicon AND prevent dark mode flash for workspace AND prevent dark mode flash for workspace
  useEffect(() => {
    const link =
      (document.querySelector("link[rel~='icon']") as HTMLLinkElement) ||
      document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = faviconSrc;
    document.head.appendChild(link);

    // Prevent flash: if navigating to #app, pre-apply dark mode
    if (window.location.hash === "#app") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Hash + path-based routing (support /app, /signup, /login, auth callbacks)
  useEffect(() => {
    const isAppPath = () => {
      const p = window.location.pathname;
      return (
        p === "/app" ||
        p.startsWith("/app/") ||
        p === "/signup" ||
        p === "/login" ||
        p === "/signin" ||
        p.startsWith("/auth/callback") ||
        p.startsWith("/oauth/callback")
      );
    };

    const resolvePage = (): Page => {
      const p = window.location.pathname;
      // Redirect /signup → /app?signup=1, /login|/signin → /app
      if (p === "/signup") {
        window.history.replaceState(null, "", "/app?signup=1");
        return "app";
      }
      if (p === "/login" || p === "/signin") {
        window.history.replaceState(null, "", "/app");
        return "app";
      }
      const hash = window.location.hash.replace("#", "");
      // Path-based: /app, /auth/callback, /oauth/callback → workspace
      if (isAppPath()) return "app";
      const resolved = HASH_TO_PAGE[hash] || hash;
      if (resolved === "app" || hash === "app") return "app";
      if (ALL_PAGES.has(resolved)) return resolved as Page;
      if (hash === "") return "home";
      return (hash || "home") as Page;
    };

    const handleRouteChange = () => {
      const page = resolvePage();
      setCurrentPage(page);
      window.scrollTo(0, 0);
      if (page === "app") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    window.addEventListener("hashchange", handleRouteChange);
    window.addEventListener("popstate", handleRouteChange);
    handleRouteChange();

    return () => {
      window.removeEventListener("hashchange", handleRouteChange);
      window.removeEventListener("popstate", handleRouteChange);
    };
  }, []);

  // ── Page content based on route (must be before any conditional returns) ──
  const pageContent = useMemo(() => {
    switch (currentPage) {
      case "technical":
        return <TechnicalPage />;
      case "problem":
        return <ProblemPage />;
      case "audience":
        return <AudiencePage />;
      case "pricing":
        return <PricingPage />;
      case "home":
        return <UnifiedLandingPage />;
      default:
        // All other routes render a generic page
        return <GenericPage pageId={currentPage} />;
    }
  }, [currentPage]);

  // ── Full Workspace ──
  if (currentPage === "app") {
    return (
      <ThemeProvider>
        <SpineProvider>
          <WorkspaceAppWithApiClient />
        </SpineProvider>
      </ThemeProvider>
    );
  }

  // ── Marketing Site ──
  return (
    <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary/30">
      <Navbar onNavigate={setCurrentPage} currentPage={currentPage} />
      <AnimatePresence mode="wait">
        <motion.main
          key={currentPage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={PAGE_TRANSITION}
          className="pt-[64px]"
        >
          {pageContent}
          <Footer onNavigate={setCurrentPage} />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}
