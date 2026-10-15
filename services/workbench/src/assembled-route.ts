/**
 * Workbench Route Context Assembler entry — ADR-2026-10-07-02.
 * Reads assemble internally. Mutations stay on the Gateway proxy.
 */

import {
  ACCOUNT_360_MATURITY,
  ACCOUNT_360_REQUIREMENTS,
  assembleWorkbenchRoute,
  MY_WORK_DAY1_REQUIREMENTS,
  PLATFORM_FABRIC_REQUIREMENTS,
  type HydrationLevel,
  type RouteDataRequirements,
  type RouteRequirementMaturity,
  type WorkbenchInternalBindings,
  type WorkbenchRelationalStore,
  type WorkbenchRouteIdentity,
} from "../../../packages/context-contracts/src/workbench-route-assembly";

import type { WorkbenchEnv } from "./env.js";

export interface WorkbenchRuntimePorts {
  store?: WorkbenchRelationalStore;
}

const FORWARDED = ["authorization", "cookie", "x-correlation-id"] as const;

export function requirementsForRoute(routeId: string): RouteDataRequirements {
  if (routeId === "account-360" || routeId === "account360") return ACCOUNT_360_REQUIREMENTS;
  if (routeId === "platform") return PLATFORM_FABRIC_REQUIREMENTS;
  return MY_WORK_DAY1_REQUIREMENTS;
}

export function maturityForRoute(routeId: string): RouteRequirementMaturity {
  if (routeId === "account-360" || routeId === "account360") return ACCOUNT_360_MATURITY;
  return "day1";
}

export function parseHydration(raw: string | null): HydrationLevel {
  if (raw === "instant" || raw === "deep" || raw === "operational") return raw;
  return "operational";
}

function sessionHeaders(request: Request, requestId: string): Headers {
  const headers = new Headers();
  for (const name of FORWARDED) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("x-correlation-id", request.headers.get("x-correlation-id") ?? requestId);
  headers.set("x-spine-edge", "workbench");
  return headers;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function dimensionString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function resolveIdentityViaGatewayBinding(
  request: Request,
  env: WorkbenchEnv,
  requestId: string
): Promise<WorkbenchRouteIdentity | { error: "gateway_unbound" | "identity_unavailable" }> {
  if (!env.GATEWAY) return { error: "gateway_unbound" };
  const headers = sessionHeaders(request, requestId);
  const upstream = await env.GATEWAY.fetch(
    new Request("https://gateway.internal/api/v1/projections/profile", {
      method: "GET",
      headers,
    })
  );
  if (upstream.status === 401 || upstream.status === 403) {
    return { error: "identity_unavailable" };
  }
  if (!upstream.ok) return { error: "identity_unavailable" };
  const body: unknown = await upstream.json().catch(() => null);
  const profile =
    isRecord(body) && isRecord(body.profile) ? body.profile : isRecord(body) ? body : {};
  const dimensions = isRecord(profile) && isRecord(profile.dimensions) ? profile.dimensions : {};
  const tenantId = dimensionString(dimensions.tenantId);
  const principalId = dimensionString(dimensions.principalId);
  if (!tenantId || !principalId) return { error: "identity_unavailable" };
  const url = new URL(request.url);
  return {
    tenantId,
    workspaceId: dimensionString(dimensions.workspaceId),
    principalId,
    accountId: url.searchParams.get("account")?.trim() || dimensionString(dimensions.activeEntityId),
    entityId: url.searchParams.get("entity")?.trim() || dimensionString(dimensions.activeEntityId),
    projectionId: dimensionString(profile.projectionId),
    routeId: url.searchParams.get("route")?.trim() || "my-work",
    section: url.searchParams.get("section")?.trim() || undefined,
  };
}

export async function handleAssembledRoute(
  request: Request,
  env: WorkbenchEnv,
  requestId: string,
  ports?: WorkbenchRuntimePorts
): Promise<Response> {
  if (request.method !== "GET") {
    return Response.json(
      {
        error: "method_not_allowed",
        message: "Assembled routes are reads. Mutations stay on CapabilityIntent → Gateway/Govern → Hermes.",
        requestId,
      },
      { status: 405 }
    );
  }

  const identityOrError = await resolveIdentityViaGatewayBinding(request, env, requestId);
  if ("error" in identityOrError) {
    const status = identityOrError.error === "gateway_unbound" ? 503 : 401;
    return Response.json(
      {
        error: identityOrError.error,
        message:
          identityOrError.error === "gateway_unbound"
            ? "Workbench Route Assembler needs GATEWAY Service Binding for One Access identity."
            : "Workbench could not resolve tenant/principal from Gateway.",
        requestId,
      },
      { status }
    );
  }

  const url = new URL(request.url);
  const hydration = parseHydration(url.searchParams.get("hydration"));
  const bindings: WorkbenchInternalBindings = {
    SPINE: env.SPINE,
    CONTEXT: env.CONTEXT,
    CAPABILITY: env.CAPABILITY,
    CONTINUITY: env.CONTINUITY,
  };
  const assembled = await assembleWorkbenchRoute({
    identity: identityOrError,
    requirements: requirementsForRoute(identityOrError.routeId),
    maturity: maturityForRoute(identityOrError.routeId),
    hydration,
    store: ports?.store,
    bindings,
    sessionHeaders: sessionHeaders(request, requestId),
  });

  return Response.json(assembled, {
    status: assembled.authorization === "denied" ? 403 : assembled.degraded ? 200 : 200,
    headers: {
      "x-workbench-assembly": "route.v1",
      "x-workbench-hydration": hydration,
    },
  });
}

export function isAssembledRoutePath(path: string): boolean {
  return path === "/_workbench/assembled-route" || path === "/api/v1/workbench/assembled-route";
}

export function isGovernedMutation(method: string, path: string): boolean {
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return false;
  return path === "/api" || path.startsWith("/api/");
}
