"use client";

import { CustomerZeroRouter, type CanonicalStep } from "@/components/router/CustomerZeroRouter";
import { ActivationHub } from "@/components/marketplace/ActivationHub";

// Placeholder step components — will be implemented in Customer Zero suite
function LoginStep() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full bg-paper rounded-lg border border-border p-8">
        <h1 className="text-2xl font-bold text-forest mb-2">IntegrateWise</h1>
        <p className="text-muted-foreground mb-6">Sign in to continue</p>
        <button className="w-full bg-accent text-white px-4 py-2 rounded font-medium">
          Sign in
        </button>
      </div>
    </div>
  );
}

function OnboardingStep() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-2xl w-full bg-paper rounded-lg border border-border p-8">
        <h1 className="text-2xl font-bold text-forest mb-6">How do you operate?</h1>
        <p className="text-muted-foreground">Select your operating role and work domains</p>
      </div>
    </div>
  );
}

function ConfigurationManagerStep() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-2xl w-full bg-paper rounded-lg border border-border p-8">
        <h1 className="text-2xl font-bold text-forest mb-2">Build My Workspace</h1>
        <p className="text-muted-foreground">Configuring your IntegrateWise environment...</p>
      </div>
    </div>
  );
}

function ActivationHubStep() {
  return <ActivationHub />;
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
function StepRenderer({ step }: { step: CanonicalStep }) {
  switch (step) {
    case "login":
      return <LoginStep />;
    case "onboarding":
      return <OnboardingStep />;
    case "configuration-manager":
      return <ConfigurationManagerStep />;
    case "activation-hub":
      return <ActivationHubStep />;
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
    <CustomerZeroRouter>
      {(state, dispatch) => <StepRenderer step={state.currentStep} />}
    </CustomerZeroRouter>
  );
}
