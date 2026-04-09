/**
 * Onboarding Flow - 4-Step Redesigned UI
 *
 * 4-Step Onboarding Journey:
 * 1. Welcome (use case: Personal/Work/Business)
 * 2. Profile (industry + department + company size) → Spine schema initialized immediately
 * 3. Goals & Workspace (goals + workspace creation)
 * 4. Connectors (data sources with Flow A/B/C) → OAuth + data ingestion triggered
 *
 * PRINCIPLE: Schema is Backend IP - Frontend NEVER sees entity_type, field names, or schema structure.
 */

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router";
import { initializeSpine, completeOnboarding, type InitializeSpineRequest } from "@/api/workspace";
import { legacySpine } from "@/lib/api-client";
import { apiFetch } from "@/lib/api-client";
import { triggerConnectorHydration } from "@/lib/onboarding-api";
import { useAuth } from "@/components/core/auth/auth-provider";
import { Logo } from "@/components/common/brand/logo";

import { WelcomeStep } from "./steps/WelcomeStep";
import { ProfileStep } from "./steps/ProfileStep";
import { GoalsStep } from "./steps/GoalsStep";
import { ConnectorsStep } from "./steps/ConnectorsStep";
import { AILoader } from "./AILoader";
import { WorkplaceLoading } from "./WorkplaceLoading";

interface OnboardingData {
  useCase?: "personal" | "work" | "business";
  industry?: string;
  department?: string;
  companySize?: string;
  goal?: string;
  workspaceName?: string;
  workspaceType?: string;
  connectors: Array<{ provider: string; flowType: "A" | "B" | "C" }>;
  creamyJobId?: string;
  spineInitialized?: boolean;
}

const USE_CASE_DOMAINS: Record<string, Record<string, string>> = {
  personal: { default: "PERSONAL" },
  work: { default: "BIZOPS" },
  business: {
    SALES: "SALES",
    MARKETING: "MARKETING",
    REVOPS: "REVOPS",
    CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
    ENGINEERING: "PRODUCT_ENGINEERING",
    PRODUCT: "PRODUCT_ENGINEERING",
    IT: "PRODUCT_ENGINEERING",
    OPERATIONS: "BIZOPS",
    SUPPLY_CHAIN: "PROCUREMENT",
    SERVICE_OPS: "SERVICE",
    PROJECT_MANAGEMENT: "BIZOPS",
    FINANCE: "FINANCE",
    LEGAL: "BIZOPS",
    HR: "BIZOPS",
    default: "BIZOPS",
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
  OPERATIONS: "CTX_BIZOPS",
  SUPPLY_CHAIN: "CTX_SUPPLY_CHAIN",
  SERVICE_OPS: "CTX_SERVICE_OPS",
  PROJECT_MANAGEMENT: "CTX_BIZOPS",
  FINANCE: "CTX_FINANCE",
  LEGAL: "CTX_LEGAL",
  HR: "CTX_HR",
  default: "CTX_BIZOPS",
};

const STEPS = [
  { id: "welcome", label: "Welcome" },
  { id: "profile", label: "Profile" },
  { id: "goals", label: "Goals" },
  { id: "connectors", label: "Connect" },
];

const STEP_TIMINGS = ["~15s", "~30s", "~25s", "~45s"] as const;

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const storageKey = user?.id ? `iw_onboarding_draft_${user.id}` : null;
  const finishingRef = useRef(false);
  const spineInitRef = useRef(false);

  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({ connectors: [] });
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
      const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
      const domain = domainMap[department] || domainMap.default || "BIZOPS";
      const activeCtx = DEPARTMENT_CTX_MAP[department] || DEPARTMENT_CTX_MAP.default;

      console.log("[Onboarding] Initializing Spine schema:", {
        industry: initData.industry,
        department,
        domain,
        activeCtx,
      });

      try {
        await legacySpine.initialize({
          connectedApps: [],
          role: department,
          userName: user?.email?.split("@")[0] || "User",
          activeCtx,
          orgType: "PRODUCT",
          industry: initData.industry || null,
          departments: [department],
          workspaceName: null,
          linkKnowledgeUIToEntity360: "yes",
        });
        console.log("[Onboarding] Spine schema initialized successfully");
      } catch (err) {
        console.warn("[Onboarding] Spine init (legacy) failed, continuing:", err);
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
      setCurrentStep(3);
    },
    []
  );

  const handleConnectorsComplete = useCallback(
    async (connectorsData: {
      connectors: Array<{ provider: string; flowType: "A" | "B" | "C" }>;
    }) => {
      setIsLoading(true);
      setError(null);

      try {
        const useCase = data.useCase || "business";
        const department = data.department || "OPERATIONS";
        const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
        const domain = domainMap[department] || domainMap.default || "BIZOPS";

        const initData: InitializeSpineRequest = {
          domain: domain as any,
          industry: data.industry,
          department,
          connectors: connectorsData.connectors,
        };

        const result = await initializeSpine(initData);

        const flowAConnectors = connectorsData.connectors.filter((c) => c.flowType === "A");
        const creamyJob = result.syncJobs?.find((j) => j.status === "running");
        if (creamyJob && flowAConnectors.length > 0) {
          setData((prev) => ({
            ...prev,
            creamyJobId: creamyJob.jobId,
            connectors: connectorsData.connectors,
          }));
          setCurrentStep(4);
        } else {
          setData((prev) => ({ ...prev, connectors: connectorsData.connectors }));
          setCurrentStep(5);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to initialize workspace. Please try again.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [data.department, data.industry, data.useCase, data.workspaceName, user?.email]
  );

  const handleLoaderComplete = useCallback(() => {
    setCurrentStep(5);
  }, []);

  const handleWorkplaceReady = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await completeOnboarding({
        preferences: {
          useCase: data.useCase,
          industry: data.industry,
          department: data.department,
          companySize: data.companySize,
          goal: data.goal,
          workspaceName: data.workspaceName,
          workspaceType: data.workspaceType,
          connectors: data.connectors.map((c) => c.provider),
        },
      });

      // Auto-create free subscription for this tenant
      try {
        const tenantId =
          user?.user_metadata?.tenant_id || user?.app_metadata?.tenant_id || undefined;
        if (tenantId) {
          await apiFetch(
            "/api/v1/subscriptions",
            {
              method: "POST",
              body: JSON.stringify({ tenantId, planId: "free" }),
            },
            "CreateFreeSubscription"
          );
        }
      } catch {
        // Non-blocking: subscription will be created on first billing check
        console.warn("[Onboarding] Free subscription creation failed, will retry on app load");
      }

      try {
        await triggerConnectorHydration();
      } catch {
        // non-blocking: hydration will retry on next app load
      }

      if (user) {
        const useCase = data.useCase || "business";
        const department = data.department || "OPERATIONS";
        const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
        const domain = domainMap[department] || domainMap.default || "BIZOPS";

        await updateUser({
          onboarding_complete: true,
          domain,
          department,
          useCase: data.useCase as any,
          userName:
            data.workspaceName || user.user_metadata?.name || user.email?.split("@")[0] || "User",
        });
      }

      finishingRef.current = true;
      if (storageKey) {
        try {
          sessionStorage.removeItem(storageKey);
        } catch {
          /* ignore */
        }
      }

      onComplete();
      navigate("/app");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to activate workspace. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [data, navigate, onComplete, storageKey, updateUser, user]);

  const handleBack = useCallback(() => {
    if (currentStep > 0 && currentStep < 4) {
      setCurrentStep((prev) => prev - 1);
      if (currentStep === 2) {
        spineInitRef.current = false;
      }
    }
  }, [currentStep]);

  // Derive domain key from useCase + department for domain-specific messages
  const activeDomain = useMemo(() => {
    const useCase = data.useCase || "business";
    const department = data.department || "OPERATIONS";
    const domainMap = USE_CASE_DOMAINS[useCase] || USE_CASE_DOMAINS.business;
    const domain = domainMap[department] || domainMap.default || "BIZOPS";
    return domain.toLowerCase();
  }, [data.useCase, data.department]);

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
        return <ConnectorsStep onComplete={handleConnectorsComplete} onBack={handleBack} />;

      case 4:
        return (
          <AILoader
            jobId={data.creamyJobId || ""}
            connector={data.connectors[0]?.provider || "CRM"}
            domain={activeDomain}
            onComplete={handleLoaderComplete}
          />
        );

      case 5:
        return (
          <WorkplaceLoading
            domain={activeDomain}
            onStart={async () => {}}
            onReady={handleWorkplaceReady}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#F5F3FB_0%,_#F2F4FA_45%,_#EEF2F8_100%)] flex flex-col font-sans">
      <header className="px-8 py-6 w-full max-w-[1200px] mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Logo width={112} />
          {currentStep < 4 && (
            <span className="font-bold text-[#1E2A4A] text-base">Step {currentStep + 1} of 4</span>
          )}
        </div>
        <div className="text-[#7A8595] font-medium text-sm">
          {currentStep < 4 ? STEP_TIMINGS[currentStep] : STEP_TIMINGS[STEP_TIMINGS.length - 1]}
        </div>
      </header>

      {currentStep < 4 && (
        <div className="w-full max-w-[1200px] mx-auto flex gap-3 px-8 mb-8">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i <= currentStep ? "bg-[#3B82F6]" : "bg-[#E1E5EB]"
              }`}
            />
          ))}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-8 pb-20">
        <div className="bg-white border border-[#E7EAF2] rounded-[24px] shadow-[0_16px_48px_-30px_rgba(27,37,68,0.28)] p-8 md:p-12 min-h-[500px] relative">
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
              className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm absolute bottom-8 left-8 right-8"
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
