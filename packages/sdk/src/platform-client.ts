import { ApiError } from "./errors.js";
import type {
  ApprovedCapabilityPlan,
  CapabilityManifest,
  ConnectedEcosystemResponse,
  IntegrateWiseClientConfig,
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
export class IntegrateWise {
  private readonly baseUrl: string;
  private readonly getAccessToken: IntegrateWiseClientConfig["getAccessToken"];
  private readonly fetchImplementation: typeof globalThis.fetch;
  private readonly credentials: RequestCredentials;

  readonly capability: {
    resolve: () => Promise<CapabilityManifest>;
    prepare: (capabilityId: string, input: JsonBody) => Promise<PreparedCapabilityPlan>;
    approve: (planId: string) => Promise<ApprovedCapabilityPlan>;
  };

  /** Alias kept for natural plural call sites. */
  readonly capabilities: IntegrateWise["capability"];

  readonly workbench: {
    connectedEcosystem: () => Promise<ConnectedEcosystemResponse>;
  };

  constructor(config: IntegrateWiseClientConfig) {
    this.baseUrl = normalizeBaseUrl(config.baseUrl);
    this.getAccessToken = config.getAccessToken;
    this.fetchImplementation = config.fetch ?? globalThis.fetch;
    this.credentials = config.credentials ?? "include";

    if (typeof this.fetchImplementation !== "function") {
      throw new Error("A fetch implementation is required to use @integratewise/sdk.");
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
  }

  private async request<T>(path: string, method: "GET" | "POST", body?: JsonBody): Promise<T> {
    const token = await this.getAccessToken();
    if (!token) {
      throw new ApiError(
        "An authenticated IntegrateWise session is required.",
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
}

export function createPlatformClient(config: IntegrateWiseClientConfig): IntegrateWise {
  return new IntegrateWise(config);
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
