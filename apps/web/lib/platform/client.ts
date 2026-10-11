/**
 * SpineWorkspace platform Client
 *
 * Typed client for the SpineWorkspace Gateway at gateway.spineworkspace.com
 * This routes through the local /api/platform proxy which injects auth headers.
 *
 * Source repo: github.com/nirmalprice-netizen/spineworkspace-live
 * Gateway:     https://gateway.spineworkspace.com
 * Proxy:       /api/platform/[...path]
 */

export type ConnectorStatus =
  | "pending_auth"
  | "connected"
  | "initializing"
  | "healthy"
  | "syncing_delta"
  | "syncing_full"
  | "degraded"
  | "reauth_required"
  | "paused"
  | "failed"
  | "disconnected"
  | "error";

/**
 * Transitional adapter (P1): legacy gateway payloads may still emit the
 * deprecated "syncing_creamy" status. It described onboarding hydration, not
 * connector sync — map it to "syncing_full" and prevent new writes.
 */
export function normalizeConnectorStatus(raw: string | undefined): ConnectorStatus {
  if (raw === "syncing_creamy") return "syncing_full";
  const VALID: ConnectorStatus[] = [
    "pending_auth",
    "connected",
    "initializing",
    "healthy",
    "syncing_delta",
    "syncing_full",
    "degraded",
    "reauth_required",
    "paused",
    "failed",
    "disconnected",
    "error",
  ];
  return VALID.includes(raw as ConnectorStatus) ? (raw as ConnectorStatus) : "disconnected";
}

export interface PlatformConnector {
  id: string;
  provider: string;
  displayName: string;
  status: ConnectorStatus;
  authType: "oauth2" | "api_key" | "webhook";
  lastSyncAt?: string;
  nextSyncAt?: string;
  syncStatus?: "idle" | "syncing" | "error";
  recordCount?: number;
  errorMessage?: string;
  /** Projection sentence. Present when the row came from the tenant registry read. */
  summary?: string;
  createdAt: string;
  tenantId: string;
}

export interface ConnectInitResponse {
  authUrl?: string; // OAuth: redirect user here
  webhookUrl?: string; // Webhook: give user this URL
  connectionId: string;
  status: ConnectorStatus;
}

export interface ConnectConfirmRequest {
  provider: string;
  code?: string; // OAuth code
  state?: string; // OAuth state
  apiKey?: string; // API key auth
  webhookSecret?: string; // Webhook secret
}

export interface PlatformApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    pageSize?: number;
  };
}

/**
 * Error thrown when a platform proxy call fails with an HTTP status.
 * `status` lets hooks distinguish denials (401/403) from outages instead
 * of parsing the message.
 */
export class PlatformClientError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "PlatformClientError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * SpineWorkspacePlatformClient
 *
 * All calls go through the local Next.js proxy (/api/platform/...) so auth
 * headers (JWT + tenant-id) are injected server-side without exposing tokens
 * to the browser.
 */
export class SpineWorkspacePlatformClient {
  private readonly proxyBase = "/api/platform";

  constructor(
    private readonly tenantId: string,
    private readonly token?: string
  ) {}

  private headers(): HeadersInit {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.tenantId) {
      h["x-tenant-id"] = this.tenantId;
    }
    if (this.token) {
      h["Authorization"] = `Bearer ${this.token}`;
    }
    return h;
  }

  private async get<T>(path: string): Promise<PlatformApiResponse<T>> {
    const res = await fetch(`${this.proxyBase}${path}`, {
      method: "GET",
      headers: this.headers(),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new PlatformClientError(
        err.error || `Platform GET ${path} failed (${res.status})`,
        res.status
      );
    }
    return res.json();
  }

  private async post<T>(path: string, body: unknown): Promise<PlatformApiResponse<T>> {
    const res = await fetch(`${this.proxyBase}${path}`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new PlatformClientError(
        err.error || `Platform POST ${path} failed (${res.status})`,
        res.status
      );
    }
    return res.json();
  }

  private async del<T>(path: string): Promise<PlatformApiResponse<T>> {
    const res = await fetch(`${this.proxyBase}${path}`, {
      method: "DELETE",
      headers: this.headers(),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new PlatformClientError(
        err.error || `Platform DELETE ${path} failed (${res.status})`,
        res.status
      );
    }
    return res.json();
  }

  // ── Connectors ──────────────────────────────────────────────────────────────

  /** Spine Fabric rows for this tenant. Does not call a tool API. */
  async listConnectors(): Promise<PlatformConnector[]> {
    const res = await fetch(
      "/_workbench/assembled-route?route=platform&section=integration-manager&hydration=operational",
      { method: "GET", credentials: "include" }
    );
    if (res.status === 401 || res.status === 403) {
      throw new PlatformClientError("identity_unavailable", res.status);
    }
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new PlatformClientError(
        err.error || `Spine Fabric read failed (${res.status})`,
        res.status
      );
    }
    const body: unknown = await res.json();
    if (isRecord(body) && body.authorization === "denied") {
      throw new PlatformClientError("identity_unavailable", 403);
    }
    const fabric = isRecord(body) && isRecord(body.fabric) ? body.fabric : null;
    if (fabric?.status === "unavailable" || fabric?.status === "skipped") {
      throw new PlatformClientError("Spine Fabric unavailable", 503);
    }
    if (
      !isRecord(body) ||
      body.contractVersion !== "workbench-route.v1" ||
      body.authorization !== "ok" ||
      !fabric ||
      (fabric.status !== "ready" && fabric.status !== "empty") ||
      !Array.isArray(fabric.data)
    ) {
      throw new PlatformClientError("Invalid Spine Fabric response", 502);
    }
    return fabric.data.map((row: unknown) => {
      if (!isRecord(row) || typeof row.id !== "string" || typeof row.title !== "string") {
        throw new PlatformClientError("Invalid Spine Fabric response", 502);
      }
      const provider =
        row.kind === "connector" || row.kind === "integration"
          ? row.title.split(" ")[0]?.toLowerCase() || row.id
          : row.id;
      return {
        id: row.id,
        provider,
        displayName: row.title,
        status: normalizeConnectorStatus(typeof row.status === "string" ? row.status : undefined),
        authType: "oauth2" as const,
        summary: typeof row.description === "string" ? row.description : undefined,
        createdAt: new Date(0).toISOString(),
        tenantId: this.tenantId,
      };
    });
  }

  /** Get a single connector by ID */
  async getConnector(connectorId: string): Promise<PlatformConnector | null> {
    const res = await this.get<{ connector: PlatformConnector }>(`/connectors/${connectorId}`);
    return res.data?.connector ?? null;
  }

  /**
   * Initiate OAuth or API-key connection flow for a provider.
   * Returns `authUrl` for OAuth (redirect user) or `webhookUrl` for webhooks.
   */
  async connectProvider(provider: string): Promise<ConnectInitResponse> {
    const res = await this.post<ConnectInitResponse>(`/connectors/${provider}/connect`, {
      provider,
      redirectUri: `${typeof window !== "undefined" ? window.location.origin : ""}/api/connectors/${provider}/callback`,
    });
    if (!res.data) throw new Error("No connection data returned");
    return res.data;
  }

  /**
   * Confirm a connection after OAuth callback or API-key submission.
   */
  async confirmConnection(
    provider: string,
    payload: ConnectConfirmRequest
  ): Promise<PlatformConnector> {
    const res = await this.post<{ connector: PlatformConnector }>(
      `/connectors/${provider}/callback`,
      payload
    );
    if (!res.data?.connector) throw new Error("Confirmation failed");
    return res.data.connector;
  }

  /** Disconnect / remove a connector */
  async disconnectConnector(connectorId: string, provider: string): Promise<void> {
    await this.del(`/connectors/${provider}/${connectorId}`);
  }

  /** Trigger an immediate sync for a connector */
  async triggerSync(provider: string, connectorId: string): Promise<void> {
    await this.post(`/connectors/${provider}/${connectorId}/sync`, {});
  }

  // ── Health ───────────────────────────────────────────────────────────────────

  async health(): Promise<{ status: string; version?: string }> {
    const res = await this.get<{ status: string; version?: string }>("/health");
    return res.data ?? { status: "unknown" };
  }
}

// ── Singleton factory ────────────────────────────────────────────────────────

let _instance: SpineWorkspacePlatformClient | null = null;

export function getPlatformClient(tenantId?: string, token?: string): SpineWorkspacePlatformClient {
  if (!_instance) {
    _instance = new SpineWorkspacePlatformClient(
      tenantId || "",
      token
    );
  }
  return _instance;
}

export function resetPlatformClient(): void {
  _instance = null;
}
