"use client";

import { CustomerZeroRouter, type CanonicalStep, type CustomerZeroState } from "@/components/router/CustomerZeroRouter";
import { OnboardingFlow, type OnboardingResult } from "@/components/customer-zero/OnboardingFlow";
import { AIActivationHub } from "@/components/customer-zero/AIActivationHub";

// Placeholder step components
function LoginStep({ dispatch }: { dispatch: (step: CanonicalStep) => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full bg-paper rounded-lg border border-border p-8">
        <h1 className="text-2xl font-bold text-forest mb-2">IntegrateWise</h1>
        <p className="text-muted-foreground mb-6">Sign in to continue</p>
        <button
          onClick={() => dispatch("onboarding")}
          className="w-full bg-accent text-white px-4 py-2 rounded font-medium hover:bg-accent/90"
        >
          Sign in
        </button>
      </div>
    </div>
  );
}

function ConfigurationManagerStep({ dispatch }: { dispatch: (step: CanonicalStep) => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-2xl w-full bg-paper rounded-lg border border-border p-8 text-center">
        <h1 className="text-2xl font-bold text-forest mb-2">Build My Workspace</h1>
        <p className="text-muted-foreground mb-8">Configuring your IntegrateWise environment...</p>
        <div className="inline-block">
          <div className="w-8 h-8 border-3 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
        <button
          onClick={() => dispatch("activation-hub")}
          className="mt-8 px-6 py-2 bg-accent text-white rounded font-medium hover:bg-accent/90 block mx-auto"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function PlaceholderStep({ title }: { title: string }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-forest mb-2">{title}</h1>
        <p className="text-muted-foreground">Step implementation coming soon</p>
      </div>
    </div>
  );
}

// Step router
function StepRenderer({ state, dispatch }: { state: CustomerZeroState; dispatch: (step: CanonicalStep, data?: any) => void }) {
  const dispatchStep = (step: CanonicalStep) => dispatch(step);

  switch (state.currentStep) {
    case "login":
      return <LoginStep dispatch={dispatchStep} />;
    case "onboarding":
      return (
        <OnboardingFlow
          onComplete={(result: OnboardingResult) => {
            dispatch("configuration-manager", { onboardingData: result });
          }}
          onCancel={() => dispatch("login")}
        />
      );
    case "configuration-manager":
      return <ConfigurationManagerStep dispatch={dispatchStep} />;
    case "activation-hub":
      return (
        <AIActivationHub
          onSurfaceConnect={(surface) => console.log("[v0] Connecting AI surface:", surface)}
          onDiscoveryComplete={(surfaces) => console.log("[v0] Discovered from:", surfaces)}
          onNext={() => dispatch("ai-discovery")}
        />
      );
    case "ai-discovery":
      return <PlaceholderStep title="Discover Your AI Work" />;
    case "digital-memory":
      return <PlaceholderStep title="Build Digital Memory" />;
    case "continuity-review":
      return <PlaceholderStep title="Review Your Context" />;
    case "business-activation":
      return <PlaceholderStep title="Activate Business Systems" />;
    case "entity-resolution":
      return <PlaceholderStep title="Resolve Entities" />;
    case "continuity-activation":
      return <PlaceholderStep title="Continuity Activated" />;
    case "workbench":
      return <PlaceholderStep title="Your Workbench" />;
    case "twin":
      return <PlaceholderStep title="Twin / OODA Loop" />;
    default:
      return <PlaceholderStep title="Unknown Step" />;
  }
}

export default function Home() {
  return (
    <CustomerZeroRouter
      onStateChange={(state) => {
        console.log("[v0] Customer Zero state:", state);
      }}
    >
      {(state, dispatch) => <StepRenderer state={state} dispatch={dispatch} />}
    </CustomerZeroRouter>
  );
}
