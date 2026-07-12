"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LifecycleRouter, type RuntimeRouterState, type RouterAction, type LifecycleRoute } from "@/components/router/CustomerZeroRouter";
import { OnboardingFlow, type OnboardingResult } from "@/components/customer-zero/OnboardingFlow";
import { ConfigurationManager } from "@/components/customer-zero/ConfigurationManager";
import { AIActivationHub } from "@/components/customer-zero/AIActivationHub";
import type { TenantRuntimeConfig } from "@/lib/config/tenant-runtime-config";
import type React from "react";

// ─── Step views ───────────────────────────────────────────────────────────────

function LoginView({ dispatch }: { dispatch: React.Dispatch<RouterAction> }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full bg-paper rounded-lg border border-border p-8">
        <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-6">IntegrateWise</p>
        <h1 className="text-2xl font-bold text-forest mb-2">Sign in</h1>
        <p className="text-muted-foreground mb-8 text-sm">
          Operational Continuity Infrastructure with Governed Intelligence.
        </p>
        <button
          onClick={() =>
            dispatch({ type: "AUTHENTICATE", tenantId: "tenant_cz_001", userId: "usr_cz_001" })
          }
          className="w-full bg-accent text-white px-4 py-2.5 rounded-lg font-medium hover:bg-accent/90 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function ActivationView({
  state,
  dispatch,
}: {
  state: RuntimeRouterState;
  dispatch: React.Dispatch<RouterAction>;
}) {
  const config = state.configuration.compiledConfig;
  return (
    <AIActivationHub
      activationPlan={config?.activationPlan}
      onSurfaceConnect={(surfaceId) => dispatch({ type: "SURFACE_CONNECTED", surfaceId })}
      onDiscoveryComplete={(surfaces) => {
        dispatch({ type: "ACTIVATION_COMPLETE" });
        dispatch({ type: "DISCOVERY_COMPLETE", itemCount: surfaces.length * 15 });
      }}
      onNext={() => {
        dispatch({ type: "ACTIVATION_COMPLETE" });
        dispatch({ type: "DISCOVERY_COMPLETE", itemCount: 30 });
      }}
    />
  );
}

// RedirectView: for routes that map to real pages, push via router and show a
// minimal loading state while navigation happens.
function RedirectView({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.push(to);
  }, [router, to]);
  return (
    <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[#6B7280]">Loading...</p>
      </div>
    </div>
  );
}

// ─── Route renderer ───────────────────────────────────────────────────────────
// Maps lifecycle route → view. Never branches on profile.id or tenant identity.

function RouteRenderer({
  state,
  dispatch,
}: {
  state: RuntimeRouterState;
  dispatch: React.Dispatch<RouterAction>;
}) {
  switch (state.currentRoute) {
    case "login":
      return <LoginView dispatch={dispatch} />;

    case "onboarding":
      return (
        <OnboardingFlow
          onComplete={(result: OnboardingResult) => {
            dispatch({ type: "ONBOARDING_COMPLETE", result });
            dispatch({ type: "CONFIG_COMPILING" });
          }}
          onCancel={() => {
            // Allow going back to login (re-auth)
            dispatch({ type: "NAVIGATE", route: "login" } as any);
          }}
        />
      );

    case "configuration":
      // ConfigurationManager only renders when onboarding is complete
      if (!state.onboarding.result) return <PlaceholderView route="configuration" />;
      return (
        <ConfigurationManager
          onboardingResult={state.onboarding.result as OnboardingResult}
          tenantId={state.identity.tenantId ?? "tenant_unknown"}
          onConfigReady={(config: TenantRuntimeConfig) =>
            dispatch({ type: "CONFIG_READY", compiledConfig: config })
          }
        />
      );

    case "activation":
      return <ActivationView state={state} dispatch={dispatch} />;

    case "discovery":
      // AI context discovery → memory-knowledge page
      return <RedirectView to="/memory-knowledge" />;

    case "configuration_review":
      // Review discovered context → connectors page
      return <RedirectView to="/connectors" />;

    case "hydration":
      // Entity hydration → memory-knowledge
      return <RedirectView to="/memory-knowledge" />;

    case "workbench":
      // Fully hydrated → operational workbench
      return <RedirectView to="/dashboard-home" />;

    case "error":
      return (
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-[#EF4444] font-medium">Configuration error. Please try again.</p>
          </div>
        </div>
      );

    default:
      return <RedirectView to="/dashboard-home" />;
  }
}

// ─── Entry point ──────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <LifecycleRouter>
      {(state, dispatch) => <RouteRenderer state={state} dispatch={dispatch} />}
    </LifecycleRouter>
  );
}
