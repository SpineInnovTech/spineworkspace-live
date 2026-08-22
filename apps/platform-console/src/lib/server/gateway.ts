import type { RequestActor } from "./session";

function gatewayBaseUrl(): string | null {
  const value = process.env.IW_GATEWAY_URL ?? process.env.NEXT_PUBLIC_IW_API_URL;
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

function trustedHeaders(actor: RequestActor): Record<string, string> {
  return {
    "x-tenant-id": actor.tenantId,
    "x-user-id": actor.userId,
    "x-actor-access": "admin",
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

// ── Spine Discovery (health + operational metrics) ──────────────────────────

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
  connectors: { available: number; connected: number; degraded: number; syncRunning: number };
  approvals: { pending: number; urgent: number };
  health: {
    gateway: "healthy" | "degraded" | "unavailable";
    spine: "healthy" | "degraded" | "unavailable";
    integrations: "healthy" | "degraded" | "unavailable";
  };
}

export async function fetchDiscovery(actor: RequestActor) {
  return gatewayFetch<SpineDiscoveryResponse>("/api/v1/spine/discovery", actor);
}

// ── Activities (recent changes, alerts) ─────────────────────────────────────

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
  source: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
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

// ── Admin: Users ────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  orgId: string;
  lastSeen: string;
  mfaEnabled: boolean;
  identityProvider: string;
}

export async function fetchAdminUsers(actor: RequestActor, opts?: { limit?: number }) {
  const limit = opts?.limit ?? 50;
  return gatewayFetch<{ data: AdminUser[] }>(
    `/api/v1/admin/users?limit=${limit}`,
    actor,
  );
}

// ── Admin: Organizations ────────────────────────────────────────────────────

export interface AdminOrganization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  status: string;
  tenantCount: number;
  createdAt: string;
  region: string;
}

export async function fetchAdminOrganizations(actor: RequestActor, opts?: { limit?: number }) {
  const limit = opts?.limit ?? 50;
  return gatewayFetch<{ data: AdminOrganization[] }>(
    `/api/v1/admin/organizations?limit=${limit}`,
    actor,
  );
}

// ── Connector Registry ──────────────────────────────────────────────────────

export async function fetchConnectorRegistry(actor: RequestActor) {
  return gatewayFetch<{ success: boolean; data: Array<Record<string, unknown>>; count: number }>(
    "/api/v1/spine/connector_registry",
    actor,
  );
}
