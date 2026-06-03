"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type OnboardingData = {
  workspaceName: string;
  role: string;
  teamSize: string;
  connectedDataSources: string[];
  firstAccount: {
    name: string;
    industry: string;
    arr: string;
    csm: string;
  };
  healthMetrics: {
    npsThreshold: number;
    apiUptimeThreshold: number;
    engagementDaysThreshold: number;
  };
};

type OnboardingContextType = {
  step: number;
  totalSteps: number;
  data: OnboardingData;
  isComplete: boolean;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  updateData: (partial: Partial<OnboardingData>) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
};

const defaultData: OnboardingData = {
  workspaceName: "",
  role: "",
  teamSize: "",
  connectedDataSources: [],
  firstAccount: {
    name: "",
    industry: "",
    arr: "",
    csm: "",
  },
  healthMetrics: {
    npsThreshold: 50,
    apiUptimeThreshold: 99,
    engagementDaysThreshold: 14,
  },
};

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(defaultData);
  const [isComplete, setIsComplete] = useState(false);
  const totalSteps = 4;

  const nextStep = useCallback(() => {
    setStep((s) => Math.min(s + 1, totalSteps - 1));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setStep((s) => Math.max(s - 1, 0));
  }, []);

  const goToStep = useCallback(
    (s: number) => {
      setStep(Math.max(0, Math.min(s, totalSteps - 1)));
    },
    [totalSteps]
  );

  const updateData = useCallback((partial: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...partial }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setIsComplete(true);
    // Persist to localStorage
    localStorage.setItem("iw-onboarding-complete", "true");
    localStorage.setItem("iw-onboarding-data", JSON.stringify(data));
  }, [data]);

  const resetOnboarding = useCallback(() => {
    setStep(0);
    setData(defaultData);
    setIsComplete(false);
    localStorage.removeItem("iw-onboarding-complete");
    localStorage.removeItem("iw-onboarding-data");
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        step,
        totalSteps,
        data,
        isComplete,
        nextStep,
        prevStep,
        goToStep,
        updateData,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}

export function hasCompletedOnboarding(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("iw-onboarding-complete") === "true";
}

export function getOnboardingData(): OnboardingData | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("iw-onboarding-data");
  return raw ? JSON.parse(raw) : null;
}
