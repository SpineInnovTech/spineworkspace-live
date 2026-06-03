"use client";

import { useState, useEffect } from "react";
import {
  OnboardingProvider,
  hasCompletedOnboarding,
} from "@/components/onboarding/onboarding-context";
import OnboardingFlow from "@/components/onboarding/onboarding-flow";
import Sidebar from "@/components/sidebar";
import AccountSuccessDashboard from "@/components/account-success/dashboard";
import BizOpsDashboard from "@/components/bizops/dashboard";

export type ActiveProduct = "account-success" | "bizops";

function AppContent() {
  const [activeProduct, setActiveProduct] = useState<ActiveProduct>("account-success");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if onboarding is complete
    const completed = hasCompletedOnboarding();
    setShowOnboarding(!completed);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div
        className="h-screen flex items-center justify-center"
        style={{ background: "var(--paper)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold animate-pulse"
            style={{ background: "var(--forest)", color: "var(--gold)" }}
          >
            IW
          </div>
          <span className="text-sm" style={{ color: "var(--ink-muted)" }}>
            Loading...
          </span>
        </div>
      </div>
    );
  }

  if (showOnboarding) {
    return <OnboardingFlow />;
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--paper)" }}>
      <Sidebar activeProduct={activeProduct} onProductChange={setActiveProduct} />
      <main className="flex-1 overflow-y-auto">
        {activeProduct === "account-success" ? <AccountSuccessDashboard /> : <BizOpsDashboard />}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <OnboardingProvider>
      <AppContent />
    </OnboardingProvider>
  );
}
