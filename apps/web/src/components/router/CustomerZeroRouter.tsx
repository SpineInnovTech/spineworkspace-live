/**
 * LifecycleRouter
 *
 * General configuration-driven lifecycle router.
 * Knows only lifecycle state — nothing about tenants, products, or infra choices.
 *
 * Customer Zero is one CompiledConfigEnvelope consumed by this router.
 * Sales, CS, Ops would be different envelopes consumed by the same router.
 *
 * Rule: The router resolves lifecycle. Configuration resolves everything else.
 */
"use client";

import React, { useReducer } from "react";
import type { TenantRuntimeConfig } from "@/lib/config/tenant-runtime-config";

// ─── Lifecycle routes ─────────────────────────────────────────────────────────

export type LifecycleRoute =
  | "login"
  | "onboarding"
  | "configuration"
  | "activation"
  | "discovery"
  | "configuration_review"
  | "hydration"
  | "workbench"
  | "error";

// ─── Runtime router state ─────────────────────────────────────────────────────

export interface RuntimeRouterState {
  identity: {
    authenticated: boolean;
    tenantId?: string;
    userId?: string;
  };

  onboarding: {
    complete: boolean;
    result?: {
      operatingRole: string;
      workDomains: string[];
      aiSurfaces: string[];
      continuityIntent: string;
    };
  };

  configuration: {
    status: "missing" | "compiling" | "compiled" | "stale" | "error";
    compiledConfig?: TenantRuntimeConfig;
  };

  activation: {
    ready: boolean;
    activePlanId?: string;
    connectedSurfaces: string[];
  };

  discovery: {
    complete: boolean;
    requiresReview: boolean;
    itemCount: number;
  };

  hydration: {
    ready: boolean;
    entityCount: number;
  };

  currentRoute: LifecycleRoute;
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export type RouterAction =
  | { type: "AUTHENTICATE"; tenantId: string; userId: string }
  | { type: "ONBOARDING_COMPLETE"; result: RuntimeRouterState["onboarding"]["result"] }
  | { type: "CONFIG_COMPILING" }
  | { type: "CONFIG_READY"; compiledConfig: TenantRuntimeConfig }
  | { type: "CONFIG_ERROR" }
  | { type: "SURFACE_CONNECTED"; surfaceId: string }
  | { type: "ACTIVATION_COMPLETE" }
  | { type: "DISCOVERY_COMPLETE"; itemCount: number }
  | { type: "HYDRATION_COMPLETE"; entityCount: number }
  | { type: "NAVIGATE"; route: LifecycleRoute };

// ─── Pure lifecycle routing function ─────────────────────────────────────────
// This is the only place routing decisions are made.
// It reads lifecycle state only — never config content.

export function resolveLifecycleRoute(state: RuntimeRouterState): LifecycleRoute {
  if (!state.identity.authenticated) return "login";
  if (!state.onboarding.complete) return "onboarding";
  if (state.configuration.status !== "compiled") return "configuration";
  if (!state.activation.ready) return "activation";
  if (!state.discovery.complete) return "discovery";
  if (state.discovery.requiresReview) return "configuration_review";
  if (!state.hydration.ready) return "hydration";
  return "workbench";
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

const INITIAL_STATE: RuntimeRouterState = {
  identity: { authenticated: false },
  onboarding: { complete: false },
  configuration: { status: "missing" },
  activation: { ready: false, connectedSurfaces: [] },
  discovery: { complete: false, requiresReview: false, itemCount: 0 },
  hydration: { ready: false, entityCount: 0 },
  currentRoute: "login",
};

function routerReducer(state: RuntimeRouterState, action: RouterAction): RuntimeRouterState {
  let next: RuntimeRouterState;

  switch (action.type) {
    case "AUTHENTICATE":
      next = {
        ...state,
        identity: { authenticated: true, tenantId: action.tenantId, userId: action.userId },
      };
      break;

    case "ONBOARDING_COMPLETE":
      next = {
        ...state,
        onboarding: { complete: true, result: action.result },
      };
      break;

    case "CONFIG_COMPILING":
      next = {
        ...state,
        configuration: { status: "compiling" },
      };
      break;

    case "CONFIG_READY":
      next = {
        ...state,
        configuration: { status: "compiled", compiledConfig: action.compiledConfig },
      };
      break;

    case "CONFIG_ERROR":
      next = {
        ...state,
        configuration: { status: "error" },
      };
      break;

    case "SURFACE_CONNECTED":
      next = {
        ...state,
        activation: {
          ...state.activation,
          connectedSurfaces: [...state.activation.connectedSurfaces, action.surfaceId],
        },
      };
      break;

    case "ACTIVATION_COMPLETE":
      next = {
        ...state,
        activation: { ...state.activation, ready: true },
      };
      break;

    case "DISCOVERY_COMPLETE":
      next = {
        ...state,
        discovery: { complete: true, requiresReview: action.itemCount > 50, itemCount: action.itemCount },
      };
      break;

    case "HYDRATION_COMPLETE":
      next = {
        ...state,
        hydration: { ready: true, entityCount: action.entityCount },
      };
      break;

    case "NAVIGATE":
      return { ...state, currentRoute: action.route };

    default:
      return state;
  }

  // After any state mutation, re-resolve the current route
  return { ...next, currentRoute: resolveLifecycleRoute(next) };
}

// ─── LifecycleRouter component ────────────────────────────────────────────────

interface LifecycleRouterProps {
  children: (state: RuntimeRouterState, dispatch: React.Dispatch<RouterAction>) => React.ReactNode;
  onRouteChange?: (route: LifecycleRoute, state: RuntimeRouterState) => void;
}

export function LifecycleRouter({ children, onRouteChange }: LifecycleRouterProps) {
  const [state, dispatch] = useReducer(routerReducer, INITIAL_STATE);

  const trackedDispatch: React.Dispatch<RouterAction> = (action) => {
    dispatch(action);
  };

  // Notify on route changes via effect would require useEffect;
  // keep the component pure — consumers observe via state.currentRoute.

  return <>{children(state, trackedDispatch)}</>;
}

// ─── Legacy re-export — keeps old import paths working during migration ────────
// Remove once page.tsx and all callers are updated to LifecycleRouter.

/** @deprecated Use LifecycleRouter */
export const CustomerZeroRouter = LifecycleRouter;
/** @deprecated Use RuntimeRouterState */
export type CustomerZeroState = RuntimeRouterState;
/** @deprecated Use LifecycleRoute */
export type CanonicalStep = LifecycleRoute;
