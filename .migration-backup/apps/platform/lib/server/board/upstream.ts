import "server-only";

import { getGatewaySessionCredential } from "../session";
import type { BoardActor, BoardSurfaceState } from "./types";
import { TENANT_WIDE_SCOPE } from "./policy";

/**
 * Upstream reads for the Platform Board.
 *
 * The Board owns no runtime truth. Everything it displays about connections,
 * capabilities, context, knowledge, pipelines, governance, usage and
 * activation is read from the service that owns it, through the Gateway
 * ingress. When an upstream is unbound, unreachable or refuses the caller, the
 * Board reports that state — it never substitutes a plausible-looking value.
 */

export type UpstreamOutcome<T> =
  | { ok: true; data: T; asOf: string }
  | { ok: false; state: Extract<BoardSurfaceState, "not_configured" | "unavailable" | "denied">; reason: string; asOf: string; status?: number };

/**
 * Handoff contract paths.
 *
 * These are the endpoints the Board consumes from the connector marketplace
 * and activation owners. They are declared in one place so the contract is
 * explicit: if an owner changes a path, this is the single line to update and
 * the service map records the dependency.
 */
export const CONTRACT_PATHS = {
  connections: "/api/v1/marketplace/connections",
  syncStatus: "/api/v1/integrations/sync-status",
  connection: (id: string) => `/api/v1/marketplace/connections/${encodeURIComponent(id)}`,
  /** Host clients: the One Auth consent ledger in Tenants, read through the Gateway. */
  hosts: "/api/v1/access/grants",
  /** Host setup receipts: recorded by the Gateway when a host completes OAuth consent. */
  hostEstate: "/api/v1/integrations/host-estate",
  marketplace: "/api/v1/connectors/catalog",
  /** Activation readiness is the latest run's step record; there is no separate readiness endpoint. */
  activationRuns: "/api/v1/activation/runs?limit=1",
  activationRun: (id: string) => `/api/v1/activation/runs/${encodeURIComponent(id)}`,
} as const;

export function gatewayBase(): string | null {
  const value = (process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL ?? "").trim();
  return value.length > 0 ? value.replace(/\/+$/, "") : null;
}

export async function callGateway<T>(
  request: Request,
  actor: BoardActor,
  path: string
): Promise<UpstreamOutcome<T>> {
  const base = gatewayBase();
  const asOf = new Date().toISOString();

  if (!base) {
    return {
      ok: false,
      state: "not_configured",
      reason: "No Gateway ingress is bound for this deployment (IW_GATEWAY_URL is unset).",
      asOf,
    };
  }

  try {
    const credential = actor.via === "session" ? await getGatewaySessionCredential(request) : null;
    if (!credential) {
      return { ok: false, state: "denied", reason: "A verified session is required. Sign in again to continue.", status: 401, asOf };
    }
    const response = await fetch(`${base}${path}`, {
      headers: {
        accept: "application/json",
        // Trusted identity headers, derived server-side from the verified
        // session. Never taken from the client request.
        "x-tenant-id": actor.tenantId,
        "x-user-id": actor.userId,
        "x-actor-access":
          actor.role === "member" || actor.role === "guest" ? "read" : "admin",
        "x-trace-id": actor.traceId,
        // The platform access contract (ADR-2026-11-12-04): the Gateway reads x-correlation-id, and
        // workspace-bound owners refuse a call without the workspace the person is looking at.
        "x-correlation-id": actor.traceId,
        ...(actor.workspaceId && actor.workspaceId !== TENANT_WIDE_SCOPE
          ? { "x-expected-workspace-id": actor.workspaceId }
          : {}),
        authorization: `Bearer ${credential}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        state: "denied",
        reason: `The Gateway refused this read (HTTP ${response.status}). The caller's upstream credential was not accepted.`,
        asOf,
      };
    }
    if (!response.ok) {
      return {
        ok: false,
        state: "unavailable",
        reason: `The Gateway returned HTTP ${response.status} for ${path}.`,
        status: response.status,
        asOf,
      };
    }

    const data = (await response.json()) as T;
    return { ok: true, data, asOf };
  } catch (error) {
    return {
      ok: false,
      state: "unavailable",
      reason:
        error instanceof Error
          ? `The Gateway could not be reached: ${error.message}`
          : "The Gateway could not be reached.",
      asOf,
    };
  }
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function asArray(value: unknown): unknown[] | null {
  return Array.isArray(value) ? value : null;
}

export function text(value: unknown, fallback = ""): string {
  if (typeof value === "string" && value.trim().length > 0) return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return fallback;
}
