/**
 * Onboarding Flow — Identity Only
 *
 * Pipeline Sequence:
 *   signup → welcome → profile (spine hydration) → goals → done → redirect to /marketplace
 *
 * Steps:
 *   0. Welcome (use case: Personal/Work/Business)
 *   1. Profile (industry + department + company size) → Spine schema initialized immediately
 *   2. Goals & Workspace (goals + workspace creation)
 *   3. Complete → redirect to workspace with Marketplace prompt
 *
 * Connectors are NOT part of onboarding. They are discovered and installed
 * via the Marketplace (/marketplace) which triggers the Connector Activation
 * Pipeline independently.
 */

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { initializeSpine, completeOnboarding } from "@/api/workspace";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/components/core/auth/auth-provider";
import { Logo } from "@/components/common/brand/logo";

import { WelcomeStep } from "./steps/WelcomeStep";
import { ProfileStep } from "./steps/ProfileStep";
import { GoalsStep } from "./steps/GoalsStep";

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

const USE_CASE_DOMAINS: Record<string, Record<string, string>> = {
  personal: { default: "PERSONAL" },
  work: {}, // no default domain for work use case; domain derived strictly from department selection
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

const DEPARTMENT_CTX_MAP: Record<string, string> = {
  SALES: "CTX_SALES",
  MARKETING: "CTX_MARKETING",
  REVOPS: "CTX_REVOPS",
  CUSTOMER_SUCCESS: "CTX_CS",
  SUPPORT: "CTX_SUPPORT",
  ENGINEERING: "CTX_TECH",
  PRODUCT: "CTX_PRODUCT",
  IT: "CTX_TECH",
  OPERATIONS: "CTX_CS",
  SUPPLY_CHAIN: "CTX_SUPPLY_CHAIN",
  SERVICE_OPS: "CTX_SERVICE_OPS",
  PROJECT_MANAGEMENT: "CTX_CS",
  FINANCE: "CTX_FINANCE",
  LEGAL: "CTX_CS",
  HR: "CTX_CS",
  default: "CTX_CS",
};

/**
 * Resolve domain for useCase + department.
 * - Only personal domain has a default.
 * - For work: no default domain. Domain must come from department selection (use department as domain if no map entry).
 * - Business falls back to its default if needed.
 */
function resolveDomain(useCase: string, department: string): string {
  const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
  let domain = domainMap[department] || domainMap.default;
  if (!domain) {
    if (useCase === "personal") {
      domain = "PERSONAL";
    } else if (useCase === "work") {
      // No default domain for work per spec. Only personal has default.
      // Domain is strictly from chosen department selection (or direct map).
      const busMap = USE_CASE_DOMAINS.business;
      domain = busMap[department] || department?.toUpperCase?.().replace(/[\s/-]+/g, "_") || "";
    } else {
      domain = domainMap.default || "CUSTOMER_SUCCESS";
    }
  }
  // Final safety: only default to PERSONAL when useCase personal and still empty; work must retain chosen.
  if (!domain) {
    domain =
      useCase === "personal"
        ? "PERSONAL"
        : department?.toUpperCase?.().replace(/[\s/-]+/g, "_") || "";
  }
  return domain;
}

const STEPS = [
  { id: "welcome", label: "Welcome" },
  { id: "profile", label: "Profile" },
  { id: "goals", label: "Goals" },
  { id: "complete", label: "Done" },
];

const STEP_TIMINGS = ["~15s", "~30s", "~25s", ""] as const;

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user, updateUser } = useAuth();
  const storageKey = user?.id ? `iw_onboarding_draft_${user.id}` : null;
  const finishingRef = useRef(false);
  const spineInitRef = useRef(false);

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { currentStep?: number; data?: OnboardingData };
      if (typeof parsed?.currentStep === "number") setCurrentStep(parsed.currentStep);
      if (parsed?.data && typeof parsed.data === "object") setData(parsed.data);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey || finishingRef.current) return;
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 1,
          currentStep,
          data,
          updatedAt: Date.now(),
        })
      );
    } catch {
      /* ignore */
    }
  }, [currentStep, data, storageKey]);

  const handleSpineInit = useCallback(
    async (initData: { industry: string; department: string }) => {
      spineInitRef.current = true;

      const useCase = data.useCase || "business";
      const department = initData.department;
      const domain = resolveDomain(useCase, department);
      const activeCtx = DEPARTMENT_CTX_MAP[department] || DEPARTMENT_CTX_MAP.default;

      console.log("[Onboarding] Initializing Spine schema:", {
        industry: initData.industry,
        department,
        domain,
        activeCtx,
      });

      try {
        // Use the canonical D1-direct initialize-spine (wired in gateway to hydrateSpineSchema + creamy trigger)
        await initializeSpine({
          domain: domain as any,
          industry: initData.industry,
          department,
          connectors: [], // No connectors at identity stage — they come from Marketplace
        });
        console.log("[Onboarding] Spine schema initialized successfully via initializeSpine");
      } catch (err) {
        console.warn("[Onboarding] Spine init deferred (non-fatal):", err);
      }

      setData((prev) => ({ ...prev, spineInitialized: true }));
    },
    [data.useCase, user?.email]
  );

  const handleWelcomeComplete = useCallback(
    (welcomeData: { useCase: "personal" | "work" | "business" }) => {
      setData((prev) => ({ ...prev, useCase: welcomeData.useCase }));
      setCurrentStep(1);
    },
    []
  );

  const handleProfileComplete = useCallback(
    (profileData: { industry: string; department: string; companySize: string }) => {
      setData((prev) => ({
        ...prev,
        industry: profileData.industry,
        department: profileData.department,
        companySize: profileData.companySize,
      }));
      setCurrentStep(2);
    },
    []
  );

  const handleGoalsComplete = useCallback(
    (goalsData: { goal: string; workspaceName: string; workspaceType: string }) => {
      setData((prev) => ({
        ...prev,
        goal: goalsData.goal,
        workspaceName: goalsData.workspaceName,
        workspaceType: goalsData.workspaceType,
      }));
      // Identity onboarding complete — finalize and show completion step
      finalizeOnboarding(goalsData);
      setCurrentStep(3);
    },
    []
  );

  /**
   * finalizeOnboarding — persist identity data, create subscription, hand off to workspace.
   *
   * Connectors are NOT handled here. They are discovered and installed
   * via the Marketplace (/marketplace) which triggers the Connector Activation
   * Pipeline independently.
   */
  const finalizeOnboarding = useCallback(
    async (goalsData: { goal: string; workspaceName: string; workspaceType: string }) => {
      setIsLoading(true);
      setError(null);

      const useCase = data.useCase || "business";
      const department = data.department || "OPERATIONS";
      const domain = resolveDomain(useCase, department);

      // 1. Persist onboarding metadata LOCALLY first (authoritative for next render).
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

      // 2. Best-effort backend finalization — none of these block entering the workspace.
      completeOnboarding({
        preferences: {
          useCase: data.useCase,
          industry: data.industry,
          department: data.department,
          companySize: data.companySize,
          goal: goalsData.goal,
          workspaceName: goalsData.workspaceName,
          workspaceType: goalsData.workspaceType,
          connectors: [], // No connectors from onboarding — they come from Marketplace
        },
      }).catch((err) => {
        console.error("[Onboarding] completeOnboarding failed:", err);
      });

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

      // 3. Marketplace-triggered onboarding: mark the app install active in the Spine.
      try {
        const params = new URLSearchParams(window.location.search);
        const marketplaceApp = params.get("source") === "marketplace" ? params.get("app") : null;
        if (marketplaceApp) {
          fetch("/api/marketplace/onboarding-complete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ appId: marketplaceApp, actorId: user?.id }),
          }).catch((err) => {
            console.error("[Onboarding] marketplace onboarding-complete failed:", err);
          });
        }
      } catch {
        /* non-blocking */
      }

      // 4. Clear draft
      finishingRef.current = true;
      if (storageKey) {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
      }
      setIsLoading(false);
    },
    [data, storageKey, updateUser, user]
  );

  const handleBack = useCallback(() => {
    // Only allow back navigation through the 4 visible steps (0-3)
    if (currentStep > 0 && currentStep <= 3) {
      setCurrentStep((prev) => prev - 1);
      if (currentStep === 2) {
        spineInitRef.current = false;
      }
    }
  }, [currentStep]);

  // Derive domain key from useCase + department for domain-specific messages
  // The loader maps use snake_case lower keys (e.g. customer_success). Pass lower for UI.
  // Keep the UPPER resolvedDomain for API calls (initializeSpine etc).
  const resolvedDomain = useMemo(() => {
    const useCase = data.useCase || "business";
    const department = data.department || "OPERATIONS";
    return resolveDomain(useCase, department);
  }, [data.useCase, data.department]);

  // Canonical UPPER for everything (D1, Spine, L1 differentiation). Lower normalization done at usage site.
  const activeDomain = resolvedDomain;

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <WelcomeStep onComplete={handleWelcomeComplete} />;

      case 1:
        return (
          <ProfileStep
            onComplete={handleProfileComplete}
            onBack={handleBack}
            onSpineInit={handleSpineInit}
          />
        );

      case 2:
        return <GoalsStep onComplete={handleGoalsComplete} onBack={handleBack} />;

      case 3:
        // Identity onboarding complete — redirect to workspace + marketplace prompt
        return (
          <div className="text-center space-y-6 py-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground">Welcome to IntegrateWise</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Your workspace is ready. Install your first connector from the Marketplace to start
              bringing in data.
            </p>
            <div className="flex gap-3 justify-center">
              <a
                href="/marketplace"
                className="h-[44px] px-6 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all inline-flex items-center gap-2"
              >
                Browse Marketplace
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/app"
                className="h-[44px] px-6 rounded-xl border border-border text-foreground font-semibold hover:bg-muted transition-all inline-flex items-center"
              >
                Skip for Now
              </a>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-iw-sans">
      <header className="px-8 py-6 w-full max-w-[1200px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Logo width={112} />
          {currentStep < 4 && (
            <span className="font-bold text-foreground text-base">Step {currentStep + 1} of 4</span>
          )}
        </div>
        <div className="text-muted-foreground font-medium text-sm">
          {currentStep < 4 ? STEP_TIMINGS[currentStep] : STEP_TIMINGS[STEP_TIMINGS.length - 1]}
        </div>
      </header>

      {currentStep < 4 && (
        <div className="w-full max-w-[1200px] mx-auto flex gap-3 px-8 mb-8">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= currentStep ? "bg-primary" : "bg-border"
              }`}
            />
          ))}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-8 pb-20">
        <div className="bg-card border border-border rounded-[24px] shadow-[0_16px_48px_-30px_rgba(12,12,12,0.08)] p-8 md:p-12 min-h-[500px] relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm absolute bottom-8 left-8 right-8"
            >
              {error}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OnboardingFlow;
