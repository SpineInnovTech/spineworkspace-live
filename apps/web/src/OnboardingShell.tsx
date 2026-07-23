/**
 * OnboardingShell — standalone application surface for identity onboarding.
 *
 * Route: /onboarding/*
 *
 * Nested routes:
 *   /onboarding          → WelcomeStep (use case selection)
 *   /onboarding/profile  → ProfileStep (industry, department, company size)
 *   /onboarding/workspace → GoalsStep (workspace name, goals)
 *   /onboarding/complete → Completion screen → redirect to /app
 *
 * Responsibilities:
 *   - Identity provisioning (user + tenant + workspace)
 *   - Spine schema initialization
 *   - Subscription creation
 *
 * Does NOT handle:
 *   - Connector selection (→ Marketplace)
 *   - OAuth flows (→ Marketplace → ConnectorsStep)
 *   - Data ingestion / creamy / normalizer (→ Connector Activation Pipeline)
 */

import React, { useEffect, useState, useCallback } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight, ArrowLeft } from "lucide-react";
import { initializeSpine, completeOnboarding, updateOnboardingState } from "@/api/workspace";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/components/core/auth/auth-provider";
import { Logo } from "@/components/common/brand/logo";

import { WelcomeStep } from "@/components/activation/onboarding/steps/WelcomeStep";
import { ProfileStep } from "@/components/activation/onboarding/steps/ProfileStep";
import { GoalsStep } from "@/components/activation/onboarding/steps/GoalsStep";
import { clearOnboardingIntent, getOnboardingIntent, type OnboardingIntent } from "@/lib/onboarding-intent";

// ─── Completion Screen ───────────────────────────────────────────────────────

function CompletionScreen({
  onboardingIntent,
  onboardingData,
  onNavigateMarketplace,
  onNavigateWorkbench,
}: {
  onboardingIntent: OnboardingIntent | null;
  onboardingData?: OnboardingData;
  onNavigateMarketplace: () => void;
  onNavigateWorkbench: (workbenchUrl: string) => void;
}) {
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    // Auto-navigate to workbench after 3 seconds
    const timer = setTimeout(() => {
      void handleAutoRedirect();
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleAutoRedirect = async () => {
    setIsRedirecting(true);
    try {
      // DEFAULT onboarding finalizer: provisions the tenant's spine scope,
      // links the user, and activates the default app + connector connections.
      const response = await fetch("/api/onboarding/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspaceName: onboardingData?.workspaceName,
          industry: onboardingData?.industry,
          domain: resolveDomain(
            onboardingData?.useCase || "personal",
            onboardingData?.department || ""
          ),
          department: onboardingData?.department,
        }),
      });

      if (response.ok) {
        const result = (await response.json()) as {
          redirectUrl?: string;
        };
        onNavigateWorkbench(result.redirectUrl || "/app");
      } else {
        // Fallback to /app on error
        onNavigateWorkbench("/app");
      }
    } catch (err) {
      console.error("[Onboarding] Finalization failed:", err);
      onNavigateWorkbench("/app");
    }
  };

  return (
    <motion.div
      key="complete"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="text-center space-y-6 py-8"
    >
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
        <Check className="w-8 h-8 text-primary" />
      </div>
      <h2 className="text-2xl font-semibold text-foreground">
        Welcome to IntegrateWise
      </h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        {onboardingIntent?.source === "marketplace"
          ? `Your workspace is ready. Continue to connect ${onboardingIntent.connector.name}.`
          : "Your workspace is ready. Navigating to your workbench..."}
      </p>
      <div className="flex gap-3 justify-center">
        <button
          type="button"
          onClick={onNavigateMarketplace}
          disabled={isRedirecting}
          className="h-[44px] px-6 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2 disabled:opacity-50"
        >
          {onboardingIntent?.source === "marketplace"
            ? `Connect ${onboardingIntent.connector.name}`
            : "Browse Marketplace"}
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => void handleAutoRedirect()}
          disabled={isRedirecting}
          className="h-[44px] px-6 rounded-xl border border-border text-foreground font-semibold hover:bg-muted transition-all inline-flex items-center disabled:opacity-50"
        >
          {isRedirecting ? "Redirecting..." : "Go to Workbench Now"}
        </button>
      </div>
      <p className="text-xs text-muted-foreground mt-8">
        {isRedirecting ? "Finalizing workspace..." : "Redirecting in 3 seconds..."}
      </p>
    </motion.div>
  );
}

// ─── Domain Resolution ───────────────────────────────────────────────────────

const USE_CASE_DOMAINS: Record<string, Record<string, string>> = {
  personal: { default: "PERSONAL" },
  work: {
    SALES: "SALES",
    MARKETING: "MARKETING",
    REVOPS: "REVOPS",
    CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
    ENGINEERING: "PRODUCT_ENGINEERING",
    PRODUCT: "PRODUCT_ENGINEERING",
    IT: "PRODUCT_ENGINEERING",
    OPERATIONS: "CUSTOMER_SUCCESS",
    SUPPLY_CHAIN: "PROCUREMENT",
    SERVICE_OPS: "SERVICE",
    PROJECT_MANAGEMENT: "CUSTOMER_SUCCESS",
    FINANCE: "FINANCE",
    LEGAL: "CUSTOMER_SUCCESS",
    HR: "CUSTOMER_SUCCESS",
    default: "CUSTOMER_SUCCESS",
  },
  business: {
    SALES: "SALES",
    MARKETING: "MARKETING",
    REVOPS: "REVOPS",
    CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
    ENGINEERING: "PRODUCT_ENGINEERING",
    PRODUCT: "PRODUCT_ENGINEERING",
    IT: "PRODUCT_ENGINEERING",
    OPERATIONS: "CUSTOMER_SUCCESS",
    SUPPLY_CHAIN: "PROCUREMENT",
    SERVICE_OPS: "SERVICE",
    PROJECT_MANAGEMENT: "CUSTOMER_SUCCESS",
    FINANCE: "FINANCE",
    LEGAL: "CUSTOMER_SUCCESS",
    HR: "CUSTOMER_SUCCESS",
    default: "CUSTOMER_SUCCESS",
  },
};

function resolveDomain(useCase: string, department: string): string {
  const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
  let domain = domainMap[department] || domainMap.default;
  if (!domain) {
    if (useCase === "personal") {
      domain = "PERSONAL";
    } else if (useCase === "work") {
      const busMap = USE_CASE_DOMAINS.business;
      domain = busMap[department] || department?.toUpperCase?.().replace(/[\s/-]+/g, "_") || "";
    } else {
      domain = domainMap.default || "CUSTOMER_SUCCESS";
    }
  }
  if (!domain) {
    domain =
      useCase === "personal"
        ? "PERSONAL"
        : department?.toUpperCase?.().replace(/[\s/-]+/g, "_") || "";
  }
  return domain;
}

// ─── Onboarding Data ─────────────────────────────────────────────────────────

interface OnboardingData {
  useCase?: "personal" | "work" | "business";
  industry?: string;
  department?: string;
  companySize?: string;
  goal?: string;
  workspaceName?: string;
  workspaceType?: string;
  spineInitialized?: boolean;
}

// ─── Step Indicator ───────────────────────────���──────────────────────────────

const STEPS = [
  { path: "/onboarding", label: "Welcome" },
  { path: "/onboarding/profile", label: "Profile" },
  { path: "/onboarding/workspace", label: "Workspace" },
  { path: "/onboarding/complete", label: "Done" },
];

function StepIndicator({ currentPath }: { currentPath: string }) {
  const currentIndex = STEPS.findIndex((s) => s.path === currentPath);
  return (
    <div className="flex items-center gap-3">
      {STEPS.map((step, i) => (
        <div key={step.path} className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full transition-colors ${
              i <= currentIndex ? "bg-primary" : "bg-border"
            }`}
          />
          {i < STEPS.length - 1 && <div className="w-6 h-px bg-border" />}
        </div>
      ))}
      <span className="text-sm font-medium text-foreground ml-2">
        Step {currentIndex + 1} of {STEPS.length}
      </span>
    </div>
  );
}

// ─── Main Shell ───────────────────────────────────────────────────────────���──

export function OnboardingShell() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState<OnboardingData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [onboardingIntent, setOnboardingIntent] = useState<OnboardingIntent | null>(null);

  const storageKey = user?.id ? `iw_onboarding_draft_${user.id}` : null;

  // Restore draft from sessionStorage
  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { data?: OnboardingData; currentPath?: string };
      if (parsed?.data && typeof parsed.data === "object") setData(parsed.data);
      if (parsed?.currentPath) navigate(parsed.currentPath, { replace: true });
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  useEffect(() => {
    setOnboardingIntent(getOnboardingIntent());
  }, [location.pathname]);

  // Persist draft to sessionStorage
  useEffect(() => {
    if (!storageKey) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 1,
          currentPath: location.pathname,
          data,
          updatedAt: Date.now(),
        })
      );
    } catch {
      /* ignore */
    }
  }, [storageKey, location.pathname, data]);

  // ─── Step Handlers ──────────────────────────────────────────────────────

  const handleWelcomeComplete = useCallback(
    (welcomeData: { useCase: string; industry?: string }) => {
      setData((prev) => ({
        ...prev,
        useCase: welcomeData.useCase as OnboardingData["useCase"],
        industry: welcomeData.industry,
      }));
      void updateOnboardingState({ currentStep: "workspace", completedSteps: ["welcome"], preferences: welcomeData });
      navigate("/onboarding/profile");
    },
    [navigate]
  );

  const handleSpineInit = useCallback(
    async (initData: { industry: string; department: string }) => {
      // Configuration always precedes integration and Spine hydration. This
      // callback is retained for the legacy step component, but only records
      // the configuration transition; activation performs the real write.
      await updateOnboardingState({
        currentStep: "configuration",
        completedSteps: ["profile"],
        preferences: initData,
      });
    },
    [data.useCase]
  );

  const handleProfileComplete = useCallback(
    (profileData: { industry: string; department: string; companySize: string }) => {
      setData((prev) => ({
        ...prev,
        industry: profileData.industry,
        department: profileData.department,
        companySize: profileData.companySize,
      }));
      void updateOnboardingState({ currentStep: "configuration", completedSteps: ["profile"], preferences: profileData });
      navigate("/onboarding/workspace");
    },
    [navigate]
  );

  const handleGoalsComplete = useCallback(
    async (goalsData: { goal: string; workspaceName: string; workspaceType: string }) => {
      setData((prev) => ({
        ...prev,
        goal: goalsData.goal,
        workspaceName: goalsData.workspaceName,
        workspaceType: goalsData.workspaceType,
      }));

      setIsLoading(true);

      const useCase = data.useCase || "business";
      const department = data.department || "OPERATIONS";
      const domain = resolveDomain(useCase, department);

      await updateOnboardingState({
        currentStep: "activation",
        completedSteps: ["workspace", "configuration", "connectors"],
        preferences: {
          useCase: data.useCase, industry: data.industry, department: data.department,
          companySize: data.companySize, goal: goalsData.goal, workspaceName: goalsData.workspaceName,
          workspaceType: goalsData.workspaceType, connectorDecisionRecorded: true,
        },
      });

      // Activation, not profile collection, configures the Spine. The bounded
      // first hydration can continue after the Workbench opens.
      await initializeSpine({ domain: domain as any, industry: data.industry, department, connectors: [] });

      // Persist onboarding metadata
      if (user) {
        try {
          await updateUser({
            onboarding_complete: true,
            domain,
            department,
            useCase: data.useCase as any,
            userName: goalsData.workspaceName || user.name || user.email?.split("@")[0] || "User",
          });
        } catch (err) {
          console.error("[Onboarding] updateUser sync failed:", err);
        }
      }

      // Best-effort backend finalization
      completeOnboarding({
        preferences: {
          useCase: data.useCase,
          industry: data.industry,
          department: data.department,
          companySize: data.companySize,
          goal: goalsData.goal,
          workspaceName: goalsData.workspaceName,
          workspaceType: goalsData.workspaceType,
          connectors: [],
          connectorDecisionRecorded: true,
        },
      }).catch((err) => {
        console.error("[Onboarding] completeOnboarding failed:", err);
      });

      // Create free subscription
      const tenantId = user?.tenant_id;
      if (tenantId) {
        apiFetch(
          "/api/v1/subscriptions",
          { method: "POST", body: JSON.stringify({ tenantId, planId: "free" }) },
          "CreateFreeSubscription"
        ).catch((err) => {
          console.error("[Onboarding] Free subscription failed:", err);
        });
      }

      // Clear draft
      if (storageKey) {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
      }

      setIsLoading(false);
      navigate("/onboarding/complete");
    },
    [data, storageKey, updateUser, user, navigate]
  );

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background flex flex-col font-iw-sans">
      <header className="px-8 py-6 w-full max-w-[1200px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Logo width={112} />
          <StepIndicator currentPath={location.pathname} />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[600px]">
          <AnimatePresence mode="wait">
            <Routes>
              <Route
                index
                element={
                  <motion.div
                    key="welcome"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <WelcomeStep onComplete={handleWelcomeComplete} />
                  </motion.div>
                }
              />
              <Route
                path="profile"
                element={
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <ProfileStep
                      onComplete={handleProfileComplete}
                      onBack={() => navigate("/onboarding")}
                      onSpineInit={handleSpineInit}
                    />
                  </motion.div>
                }
              />
              <Route
                path="workspace"
                element={
                  <motion.div
                    key="workspace"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <GoalsStep
                      onComplete={handleGoalsComplete}
                      onBack={() => navigate("/onboarding/profile")}
                    />
                  </motion.div>
                }
              />
              <Route
                path="complete"
                element={
                  <CompletionScreen
                    onboardingIntent={onboardingIntent}
                    onboardingData={data}
                    onNavigateMarketplace={() => {
                      const connector =
                        onboardingIntent?.source === "marketplace"
                          ? onboardingIntent.connector
                          : null;
                      clearOnboardingIntent();
                      navigate(
                        connector
                          ? `/marketplace?activate=${encodeURIComponent(connector.id)}`
                          : "/marketplace"
                      );
                    }}
                    onNavigateWorkbench={(workbenchUrl: string) => {
                      clearOnboardingIntent();
                      // /domains/* are Next.js App Router routes outside this
                      // SPA shell — a hard navigation is required.
                      window.location.assign(workbenchUrl || "/domains/personal");
                    }}
                  />
                }
              />
            </Routes>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default OnboardingShell;
