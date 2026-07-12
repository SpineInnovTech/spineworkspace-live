"use client";

import React, { useState } from "react";

export type CanonicalStep =
  | "login"
  | "onboarding"
  | "configuration-manager"
  | "activation-hub"
  | "ai-discovery"
  | "digital-memory"
  | "continuity-review"
  | "business-activation"
  | "entity-resolution"
  | "continuity-activation"
  | "workbench"
  | "twin";

export interface CustomerZeroState {
  currentStep: CanonicalStep;
  userId?: string;
  tenantId?: string;
  onboardingData?: {
    operatingRole?: string;
    workDomains?: string[];
    aiSurfaces?: string[];
    continuityIntent?: string;
  };
  connectorState?: {
    aiConnected: string[];
    businessConnected: string[];
  };
  memoryState?: {
    aiContextCount: number;
    discoveredEntities: number;
  };
}

interface CustomerZeroRouterProps {
  children?: (state: CustomerZeroState, dispatch: (step: CanonicalStep, data?: any) => void) => React.ReactNode;
  onStateChange?: (state: CustomerZeroState) => void;
}

export function CustomerZeroRouter({ children, onStateChange }: CustomerZeroRouterProps) {
  const [state, setState] = useState<CustomerZeroState>({
    currentStep: "login",
  });

  const dispatch = (step: CanonicalStep, data?: any) => {
    setState((prev) => {
      const next = { ...prev, currentStep: step, ...data };
      onStateChange?.(next);
      return next;
    });
  };

  if (children) {
    return <>{children(state, dispatch)}</>;
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-paper rounded-lg border border-border p-8 text-center">
          <h1 className="text-2xl font-bold text-forest mb-4">IntegrateWise</h1>
          <p className="text-muted-foreground">
            Step: {state.currentStep}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Router ready. Implement steps at: /components/customer-zero/
          </p>
        </div>
      </div>
    </div>
  );
}
