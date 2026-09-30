import { ApiError } from "./errors.js";
import type {
  AccessTokenProvider,
  ApprovedCapabilityPlan,
  CapabilityManifest,
  ConnectedEcosystemResponse,
  SpineWorkspaceClientConfig,
  PlatformCatalogue,
  PlatformEndpointsResponse,
  PlatformPackagesResponse,
  PlatformServicesResponse,
  PreparedCapabilityPlan,
} from "./platform-types.js";

type JsonBody = Record<string, unknown>;

/**
 * Browser- and server-safe client for the governed Workbench API.
 *
 * It never accepts a provider endpoint, connection id, tenant identity, or
 * direct execute instruction. The Gateway derives identity from the session,
 * resolves a server-owned capability manifest, prepares an immutable plan,
 * and performs a side effect only when the user explicitly approves it.
 */
export class SpineWorkspace {
  private readonly baseUrl: string;
  private readonly getAccessToken: AccessTokenProvider;
  private readonly fetchImplementation: typeof globalThis.fetch;
  private readonly credentials: RequestCredentials;

  readonly capability: {
    resolve: () => Promise<CapabilityManifest>;
    prepare: (capabilityId: string, input: JsonBody) => Promise<PreparedCapabilityPlan>;
    approve: (planId: string) => Promise<ApprovedCapabilityPlan>;
  };

  /** Alias kept for natural plural call sites. */
  readonly capabilities: SpineWorkspace["capability"];

  readonly workbench: {
    connectedEcosystem: () => Promise<ConnectedEcosystemResponse>;
  };

  /** Read-only, unauthenticated discovery of the public Gateway contract. */
  readonly platform: {
    catalogue: () => Promise<PlatformCatalogue>;
    packages: () => Promise<PlatformPackagesResponse>;
    services: () => Promise<PlatformServicesResponse>;
    endpoints: () => Promise<PlatformEndpointsResponse>;
    openApi: () => Promise<Record<string, unknown>>;
  };

  constructor(config: SpineWorkspaceClientConfig) {
    this.baseUrl = normalizeBaseUrl(config.baseUrl);
    this.getAccessToken = config.getAccessToken ?? (() => undefined);
    this.fetchImplementation = config.fetch ?? globalThis.fetch;
    this.credentials = config.credentials ?? "include";

    if (typeof this.fetchImplementation !== "function") {
      throw new Error("A fetch implementation is required to use @spineworkspace/sdk.");
    }

    this.capability = {
      resolve: () =>
        this.request<CapabilityManifest>("/api/v1/workbench/capabilities/resolve", "POST"),
      prepare: (capabilityId, input) =>
        this.request<PreparedCapabilityPlan>(
          `/api/v1/workbench/capabilities/${encodeURIComponent(capabilityId)}/invoke`,
          "POST",
          { input }
        ),
      approve: (planId) =>
        this.request<ApprovedCapabilityPlan>(
          `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/approve`,
          "POST",
          { confirmation: "approve" }
        ),
    };
    this.capabilities = this.capability;
    this.workbench = {
      connectedEcosystem: () =>
        this.request<ConnectedEcosystemResponse>("/api/v1/workbench/connected-ecosystem", "GET"),
    };
    this.platform = {
      catalogue: () => this.requestPublic<PlatformCatalogue>("/api/v1/platform"),
      packages: () => this.requestPublic<PlatformPackagesResponse>("/api/v1/platform/packages"),
      services: () => this.requestPublic<PlatformServicesResponse>("/api/v1/platform/services"),
      endpoints: () => this.requestPublic<PlatformEndpointsResponse>("/api/v1/platform/endpoints"),
      openApi: () => this.requestPublic<Record<string, unknown>>("/api/v1/platform/openapi.json"),
    };
  }

  private async request<T>(path: string, method: "GET" | "POST", body?: JsonBody): Promise<T> {
    const token = await this.getAccessToken();
    if (!token) {
      throw new ApiError(
        "An authenticated SpineWorkspace session is required.",
        401,
        "unauthorized"
      );
    }

    const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}` });
    if (body) headers.set("Content-Type", "application/json");

    const response = await this.fetchImplementation(`${this.baseUrl}${path}`, {
      method,
      headers,
      credentials: this.credentials,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const payload = await readJson(response);

    if (!response.ok) {
      const error = isRecord(payload) ? payload : {};
      throw new ApiError(
        typeof error.message === "string"
          ? error.message
          : `Gateway request failed (${response.status}).`,
        response.status,
        typeof error.error === "string" ? error.error : undefined,
        payload
      );
    }

    return payload as T;
  }

  private async requestPublic<T>(path: string): Promise<T> {
    const response = await this.fetchImplementation(`${this.baseUrl}${path}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      // These catalogue endpoints are intentionally public and cacheable, so
      // do not send browser credentials that would constrain their CORS use.
      credentials: "omit",
    });
    const payload = await readJson(response);

    if (!response.ok) {
      const error = isRecord(payload) ? payload : {};
      throw new ApiError(
        typeof error.message === "string"
          ? error.message
          : `Platform catalogue request failed (${response.status}).`,
        response.status,
        typeof error.error === "string" ? error.error : undefined,
        payload
      );
    }

    return payload as T;
  }
}

export function createPlatformClient(config: SpineWorkspaceClientConfig): SpineWorkspace {
  return new SpineWorkspace(config);
}

function normalizeBaseUrl(value: string): string {
  const url = new URL(value);
  if (url.pathname !== "/" && url.pathname !== "") {
    throw new Error("baseUrl must be the Gateway origin without an API path.");
  }
  return url.origin;
}

async function readJson(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) return undefined;
  return response.json().catch(() => undefined);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
