import "server-only";

import type { RequestActor } from "./session";

/**
 * Server-side Gateway client. All data fetching from Platform server
 * components and API routes goes through this — never direct DB access.
 *
 * The Gateway validates identity, resolves tenant context, and routes to
 * the Spine service which owns all operational projections.
 */

function gatewayBaseUrl(): string | null {
  const value = process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

function trustedHeaders(actor: RequestActor): Record<string, string> {
  return {
    "x-tenant-id": actor.tenantId,
    "x-user-id": actor.userId,
    "x-actor-access":
      actor.profile === "admin" ? "admin" : actor.profile === "guest" ? "read" : "operate",
    Accept: "application/json",
  };
}

export type GatewayResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

async function gatewayFetch<T>(
  path: string,
  actor: RequestActor,
): Promise<GatewayResult<T>> {
  const base = gatewayBaseUrl();
  if (!base) {
    return { ok: false, error: "gateway_not_configured", status: 503 };
  }

  try {
    const res = await fetch(`${base}${path}`, {
      headers: trustedHeaders(actor),
      cache: "no-store",
    });

    if (!res.ok) {
      return { ok: false, error: `upstream_${res.status}`, status: res.status };
    }

    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: "gateway_unreachable", status: 502 };
  }
}

// ── Spine Workbench ──────────────────────────────────────────────────────────

export interface SpineWorkbenchResponse {
  version: string;
  tenantId: string;
  overview: Record<string, unknown> | null;
  workbenches: Array<Record<string, unknown>>;
  activities: SpineActivity[];
  signals: Array<Record<string, unknown>>;
  knowledge: Array<Record<string, unknown>>;
  memories: Array<Record<string, unknown>>;
  provenance: Record<string, unknown>;
}

export interface SpineActivity {
  id: string;
  type: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueAt: string | null;
  completedAt: string | null;
  assignedTo: string | null;
  relatedCanonicalId: string | null;
  source: string;
  syncState: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface SpineEntity {
  canonical_id: string;
  entity_type: string;
  name: string;
  status: string;
  domain: string | null;
  industry: string | null;
  data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  provenance: Record<string, unknown> | null;
  valid_from: string;
}

export async function fetchWorkbench(actor: RequestActor) {
  return gatewayFetch<SpineWorkbenchResponse>("/api/v1/spine/workbench", actor);
}

export async function fetchEntities(actor: RequestActor, opts?: { type?: string; limit?: number }) {
  const params = new URLSearchParams();
  if (opts?.type) params.set("type", opts.type);
  if (opts?.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();
  return gatewayFetch<{ data: SpineEntity[] }>(
    `/api/v1/spine/entities${qs ? `?${qs}` : ""}`,
    actor,
  );
}

export async function fetchActivities(actor: RequestActor, opts?: { status?: string; limit?: number }) {
  const params = new URLSearchParams();
  if (opts?.status) params.set("status", opts.status);
  if (opts?.limit) params.set("limit", String(opts.limit));
  const qs = params.toString();
  return gatewayFetch<{ data: SpineActivity[] }>(
    `/api/v1/spine/activities${qs ? `?${qs}` : ""}`,
    actor,
  );
}

// ── Spine Discovery ──────────────────────────────────────────────────────────

export interface SpineDiscoveryResponse {
  contractVersion: string;
  traceId: string;
  generatedAt: string;
  state: "ready" | "partial" | "degraded" | "pending";
  principal: { userId: string; displayName: string; roles: string[]; permissions: string[] };
  workspace: {
    tenantId: string;
    workspaceId: string;
    spineNetworkId: string;
    name: string;
    environment: string;
  };
  navigation: Array<{ id: string; label: string; items: Array<Record<string, unknown>> }>;
  connectors: { available: number; connected: number; degraded: number; syncRunning: number };
  capabilities: Array<Record<string, unknown>>;
  approvals: { pending: number; urgent: number };
  continuity: { freshness: string; lastHydratedAt?: string; contextAvailable: boolean };
  activation: { complete: boolean; blockers: Array<{ code: string; message: string }> };
  health: {
    gateway: "healthy" | "degraded" | "unavailable";
    spine: "healthy" | "degraded" | "unavailable";
    integrations: "healthy" | "degraded" | "unavailable";
  };
  marketplaceInstallations: Array<Record<string, unknown>>;
}

export async function fetchDiscovery(actor: RequestActor) {
  return gatewayFetch<SpineDiscoveryResponse>("/api/v1/spine/discovery", actor);
}

// ── Connector Registry ──────────────────────────────────────────────────────

export interface SpineConnector {
  connector_id: string;
  key: string;
  name: string;
  category: string;
  provider: string | null;
  auth_type: string;
  status: string;
  logo_url: string | null;
  description: string | null;
  documentation_url: string | null;
  supported_entities_jsonb: string | null;
  event_types_jsonb: string | null;
  capabilities_jsonb: string | null;
  sync_config_jsonb: string | null;
  fields_jsonb: string | null;
  created_at: string;
  updated_at: string;
}

export async function fetchConnectorRegistry(actor: RequestActor) {
  return gatewayFetch<{ success: boolean; data: SpineConnector[]; count: number }>(
    "/api/v1/spine/connector_registry",
    actor,
  );
}

// ── Knowledge & Memories ─────────────────────────────────────────────────────

export async function fetchKnowledge(actor: RequestActor, opts?: { limit?: number }) {
  const limit = opts?.limit ?? 20;
  return gatewayFetch<{ data: Array<Record<string, unknown>> }>(
    `/api/v1/spine/knowledge?limit=${limit}`,
    actor,
  );
}

export async function fetchMemories(actor: RequestActor, opts?: { limit?: number }) {
  const limit = opts?.limit ?? 20;
  return gatewayFetch<{ data: Array<Record<string, unknown>> }>(
    `/api/v1/spine/memories?limit=${limit}`,
    actor,
  );
}
