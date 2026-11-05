/**
 * Server-side access to the connector marketplace.
 *
 * Two authorities, two calls:
 *   - connection state  → marketplace-installation service (durable writer)
 *   - connector catalog → Gateway (canonical connector catalog)
 *
 * The browser never talks to either directly. Identity is never minted here:
 * the tenant and actor come from the platform shell's verified session headers.
 * When they are absent the surface reports `unauthenticated` rather than
 * inventing a tenant.
 */

import type {
  AuthorizeConsumerInput,
  ConnectConnectionInput,
  ConnectorConnection,
} from "@spineworkspace/connector-contracts";

export interface RequestIdentity {
  tenantId: string;
  actorId: string;
  /** Workspace scope for new connections. Absent means connect is unavailable. */
  workspaceId?: string;
  traceId?: string;
  /** True when the identity came from the development-only env override. */
  developmentOverride: boolean;
}

export type ServiceResult<T> =
  | { status: "ok"; data: T }
  | { status: "not-configured"; reason: string }
  | { status: "unauthenticated"; reason: string }
  | { status: "unavailable"; reason: string };

export interface CatalogEntry {
  id: string;
  name: string;
  category: string;
  authType?: string;
  departments?: string[];
  industries?: string[];
  mcpTools?: string[];
  webhookSupport?: boolean;
  supportedEntities?: string[];
  status?: string;
}

const TENANT_HEADER = "x-tenant-id";
const ACTOR_HEADER = "x-actor-id";
const WORKSPACE_HEADER = "x-workspace-id";
const TRACE_HEADER = "x-trace-id";

function firstHeader(headers: Headers, name: string): string | null {
  const value = headers.get(name)?.trim();
  return value ? value : null;
}

/**
 * Resolve the effective identity for a request.
 *
 * Production: only the platform shell's verified session headers are accepted.
 * Development: an explicit env override may stand in so the surface can be
 * exercised locally without a shell. The override is refused in production and
 * is surfaced in the UI so it can never be mistaken for a real session.
 */
export function resolveIdentity(headers: Headers): RequestIdentity | null {
  const tenantId = firstHeader(headers, TENANT_HEADER);
  const actorId = firstHeader(headers, ACTOR_HEADER);
  const workspaceId = firstHeader(headers, WORKSPACE_HEADER) ?? undefined;
  const traceId = firstHeader(headers, TRACE_HEADER) ?? undefined;

  if (tenantId && actorId) {
    return { tenantId, actorId, workspaceId, traceId, developmentOverride: false };
  }

  if (process.env.NODE_ENV !== "production") {
    const devTenant = process.env.CONNECTOR_DEV_TENANT_ID?.trim();
    const devActor = process.env.CONNECTOR_DEV_ACTOR_ID?.trim();
    if (devTenant && devActor) {
      return {
        tenantId: devTenant,
        actorId: devActor,
        workspaceId: process.env.CONNECTOR_DEV_WORKSPACE_ID?.trim() || undefined,
        traceId,
        developmentOverride: true,
      };
    }
  }

  return null;
}

export function marketplaceServiceUrl(): string | null {
  const raw =
    process.env.MARKETPLACE_INSTALLATION_URL?.trim() ||
    process.env.CONNECTOR_MARKETPLACE_SERVICE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function gatewayUrl(): string | null {
  const raw =
    process.env.GATEWAY_INTERNAL_URL?.trim() ||
    process.env.GATEWAY_URL?.trim() ||
    process.env.IW_GATEWAY_URL?.trim() ||
    process.env.NEXT_PUBLIC_GATEWAY_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function identityHeaders(identity: RequestIdentity): Record<string, string> {
  return {
    "content-type": "application/json",
    [TENANT_HEADER]: identity.tenantId,
    [ACTOR_HEADER]: identity.actorId,
    ...(identity.traceId ? { [TRACE_HEADER]: identity.traceId } : {}),
  };
}

const REQUEST_TIMEOUT_MS = 8_000;

async function requestJson<T>(
  url: string,
  init: RequestInit
): Promise<{ ok: true; body: T } | { ok: false; reason: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
    if (!res.ok) {
      return { ok: false, reason: `Upstream responded ${res.status}` };
    }
    return { ok: true, body: (await res.json()) as T };
  } catch (error) {
    const reason =
      error instanceof Error && error.name === "AbortError"
        ? "Upstream timed out"
        : "Upstream unreachable";
    return { ok: false, reason };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchConnections(
  identity: RequestIdentity,
  options: { includeRevoked?: boolean } = {}
): Promise<ServiceResult<ConnectorConnection[]>> {
  const base = marketplaceServiceUrl();
  if (!base) {
    return {
      status: "not-configured",
      reason:
        "MARKETPLACE_INSTALLATION_URL is not set, so connection state cannot be read. No placeholder data is shown.",
    };
  }

  const query = options.includeRevoked ? "?includeRevoked=true" : "";
  const result = await requestJson<{ data: ConnectorConnection[] }>(
    `${base}/api/v1/marketplace/connections${query}`,
    { method: "GET", headers: identityHeaders(identity) }
  );

  if (!result.ok) return { status: "unavailable", reason: result.reason };
  return { status: "ok", data: result.body.data ?? [] };
}

export async function fetchCatalog(
  identity: RequestIdentity
): Promise<ServiceResult<CatalogEntry[]>> {
  const base = gatewayUrl();
  if (!base) {
    return {
      status: "not-configured",
      reason:
        "No Gateway URL is configured, so the connector catalog cannot be read. No placeholder catalog is shown.",
    };
  }

  const result = await requestJson<{ connectors?: CatalogEntry[]; catalog?: CatalogEntry[] }>(
    `${base}/api/v1/workspace/connectors`,
    { method: "GET", headers: identityHeaders(identity) }
  );

  if (!result.ok) return { status: "unavailable", reason: result.reason };
  return { status: "ok", data: result.body.connectors ?? result.body.catalog ?? [] };
}

/**
 * The connect request is the contract's own shape. The BFF adds nothing: it
 * cannot widen scopes, enable a route, or name a consumer on the caller's
 * behalf, so it must not have a looser type than the service accepts.
 */
export type ConnectPayload = ConnectConnectionInput;

export async function connectConnection(
  identity: RequestIdentity,
  payload: ConnectPayload
): Promise<ServiceResult<{ connection: ConnectorConnection; idempotent: boolean }>> {
  const base = marketplaceServiceUrl();
  if (!base) {
    return {
      status: "not-configured",
      reason: "MARKETPLACE_INSTALLATION_URL is not set, so a connection cannot be created.",
    };
  }

  const result = await requestJson<{ data: ConnectorConnection; idempotent: boolean }>(
    `${base}/api/v1/marketplace/connections`,
    { method: "POST", headers: identityHeaders(identity), body: JSON.stringify(payload) }
  );

  if (!result.ok) return { status: "unavailable", reason: result.reason };
  return { status: "ok", data: { connection: result.body.data, idempotent: result.body.idempotent } };
}

/**
 * Authorize a consumer of an existing connection. This is a tenant action, but
 * it grants no capability: a consumer still needs a resolved route and a live
 * authorization at use time.
 */
export async function authorizeConsumer(
  identity: RequestIdentity,
  connectionId: string,
  payload: AuthorizeConsumerInput
): Promise<ServiceResult<ConnectorConnection>> {
  const base = marketplaceServiceUrl();
  if (!base) {
    return {
      status: "not-configured",
      reason: "MARKETPLACE_INSTALLATION_URL is not set, so a consumer cannot be authorized.",
    };
  }

  const result = await requestJson<{ data: ConnectorConnection }>(
    `${base}/api/v1/marketplace/connections/${encodeURIComponent(connectionId)}/consumers`,
    { method: "POST", headers: identityHeaders(identity), body: JSON.stringify(payload) }
  );

  if (!result.ok) return { status: "unavailable", reason: result.reason };
  return { status: "ok", data: result.body.data };
}

export async function revokeConnection(
  identity: RequestIdentity,
  connectionId: string,
  reason: string
): Promise<ServiceResult<{ connection: ConnectorConnection; idempotent: boolean }>> {
  const base = marketplaceServiceUrl();
  if (!base) {
    return {
      status: "not-configured",
      reason: "MARKETPLACE_INSTALLATION_URL is not set, so a connection cannot be revoked.",
    };
  }

  const result = await requestJson<{ data: ConnectorConnection; idempotent: boolean }>(
    `${base}/api/v1/marketplace/connections/${encodeURIComponent(connectionId)}/revoke`,
    { method: "POST", headers: identityHeaders(identity), body: JSON.stringify({ reason }) }
  );

  if (!result.ok) return { status: "unavailable", reason: result.reason };
  return { status: "ok", data: { connection: result.body.data, idempotent: result.body.idempotent } };
}
