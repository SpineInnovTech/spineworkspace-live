import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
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

// ── API Client (Gateway wiring) ──
import { initApiClient, getViewContextValue, workspace, getApiBaseUrl } from "./lib/api-client";

// ── Full Workspace System ──
import {
  SpineProvider,
  useSpine,
} from "./components/spine/spine-client";
import { GoalProvider } from "./components/goal-framework/goal-context";
import { OnboardingFlow } from "./components/onboarding/onboarding-flow";
import { WorkspaceShell } from "./components/workspace-shell";
import { ThemeProvider } from "./components/theme-provider";
import { AppOverviewPage } from "./components/app-overview-page";
import type {
  CTXEnum,
  OrgType,
} from "./components/spine/types";

// ── Page types ──
type Page = string;

const DEDICATED_PAGES = new Set([
  "home",
  "technical",
  "problem",
  "audience",
  "pricing",
  "app",
]);

const HASH_TO_PAGE: Record<string, string> = {
  technical: "technical",
  problem: "problem",
  audience: "audience",
  pricing: "pricing",
  app: "app",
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
  "privacy",
  "terms",
]);

const PAGE_TRANSITION = { duration: 0.3 };

// ─── API Client Init (Phase 2 wiring) ───────────────────────────────────────
// Calls initApiClient so pipeline, connector, cognitive, knowledge routes work.
// Demo mode: null token, "default" tenant. Replace with AuthProvider accessors when wired.
function WorkspaceAppWithApiClient() {
  useEffect(() => {
    initApiClient({
      getAccessToken: () => null,
      getTenantId: () => "default",
      getViewContext: getViewContextValue,
    });
  }, []);
  return <WorkspaceApp />;
}

// ─── Workspace App (Login → Onboarding → Workspace) ─────────────────────────

function WorkspaceApp() {
  const spine = useSpine();
  const initialAuth = (() => {
    if (typeof window === "undefined") return "login";
    const params = new URLSearchParams(window.location.search);
    return params.get("signup") === "1" ? "signup" : "login";
  })();
  const [authState, setAuthState] = useState<
    "login" | "signup" | "onboarding" | "overview" | "workspace"
  >(initialAuth);
  const [orgType, setOrgType] = useState<OrgType>("PRODUCT");
  const [activeCtx, setActiveCtx] =
    useState<CTXEnum>("CTX_BIZOPS");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [signUpError, setSignUpError] = useState("");
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [registeredName, setRegisteredName] = useState("");

  const handleLogin = useCallback(
    async (email: string, password: string) => {
      setLoginLoading(true);
      setLoginError("");
      // Demo login — accepts any credentials
      await new Promise((r) => setTimeout(r, 800));
      setLoginLoading(false);
      setAuthState("onboarding");
    },
    [],
  );

  const handleSignUp = useCallback(
    async (name: string, email: string, password: string) => {
      setSignUpLoading(true);
      setSignUpError("");
      // Demo sign-up — accepts any input
      await new Promise((r) => setTimeout(r, 1000));
      setRegisteredName(name);
      setSignUpLoading(false);
      setAuthState("onboarding");
    },
    [],
  );

  const handleOnboardingComplete = useCallback(
    async (data: {
      userName: string;
      role: string;
      activeCtx: CTXEnum;
      connectedApps: string[];
      orgType: OrgType;
    }) => {
      // If user registered a name during sign-up, pass it forward
      const finalData = registeredName
        ? { ...data, userName: data.userName || registeredName }
        : data;

      setOrgType(finalData.orgType);
      setActiveCtx(finalData.activeCtx);

      // L0→L1: Spine init (Supabase)
      try {
        await spine.initialize({
          connectedApps: finalData.connectedApps,
          userName: finalData.userName,
          role: finalData.role,
          orgType: finalData.orgType,
          activeCtx: finalData.activeCtx,
        });
      } catch (err) {}

      // L0→L3: Workspace init (Gateway) when API configured
      if (getApiBaseUrl()) {
        try {
          await workspace.initialize({
            connectedApps: finalData.connectedApps,
            userName: finalData.userName,
            role: finalData.role,
            orgType: finalData.orgType,
            activeCtx: finalData.activeCtx,
          });
        } catch (err) {
          console.warn("[App] L0→L3 workspace.initialize:", err);
        }
      }

      setAuthState("workspace");
    },
    [spine, registeredName],
  );

  if (authState === "login") {
    return (
      <LoginPage
        onLogin={handleLogin}
        onSignUp={() => {
          setLoginError("");
          setAuthState("signup");
        }}
        onForgotPassword={() => {}}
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
          setAuthState("login");
        }}
        error={signUpError}
        loading={signUpLoading}
      />
    );
  }

  if (authState === "onboarding") {
    return (
      <OnboardingFlow onComplete={handleOnboardingComplete} />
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
      (document.querySelector(
        "link[rel~='icon']",
      ) as HTMLLinkElement) || document.createElement("link");
    link.rel = "icon";
    link.type = "image/png";
    link.href = faviconSrc;
    document.head.appendChild(link);

    // Prevent flash: if navigating to #app, pre-apply dark mode
    if (window.location.hash === "#app") {
      document.documentElement.classList.add("dark");
    }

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
      <Navbar
        onNavigate={setCurrentPage}
        currentPage={currentPage}
      />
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