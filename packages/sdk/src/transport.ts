import { ApiError } from "./errors.js";
import type { AccessTokenProvider, SpineWorkspaceClientConfig } from "./platform-types.js";

export type HttpMethod = "GET" | "POST" | "DELETE";
export type JsonBody = Record<string, unknown>;
export type QueryParams = Record<string, string | number | undefined>;

export interface RequestOptions {
  method?: HttpMethod;
  body?: JsonBody;
  query?: QueryParams;
}

/**
 * The single network seam every governed module uses. It always talks to the
 * Gateway origin, always requires a session token, and never lets a caller
 * supply tenant, workspace, or principal identity — the Gateway derives those.
 */
export interface GovernedTransport {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
  requestPublic<T>(path: string): Promise<T>;
}

export function createTransport(config: SpineWorkspaceClientConfig): GovernedTransport {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const getAccessToken: AccessTokenProvider = config.getAccessToken ?? (() => undefined);
  const fetchImplementation = config.fetch ?? globalThis.fetch;
  const credentials = config.credentials ?? "include";

  if (typeof fetchImplementation !== "function") {
    throw new Error("A fetch implementation is required to use @spineworkspace/sdk.");
  }

  return {
    async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
      const method = options.method ?? "GET";
      const token = await getAccessToken();
      if (!token) {
        throw new ApiError(
          "An authenticated SpineWorkspace session is required.",
          401,
          "unauthorized"
        );
      }

      const headers = new Headers({ Accept: "application/json", Authorization: `Bearer ${token}` });
      if (options.body) headers.set("Content-Type", "application/json");

      const response = await fetchImplementation(withQuery(`${baseUrl}${path}`, options.query), {
        method,
        headers,
        credentials,
        ...(options.body ? { body: JSON.stringify(options.body) } : {}),
      });
      const payload = await readJson(response);
      if (!response.ok) throw toApiError(response.status, payload, "Gateway request failed");
      return payload as T;
    },

    async requestPublic<T>(path: string): Promise<T> {
      const response = await fetchImplementation(`${baseUrl}${path}`, {
        method: "GET",
        headers: { Accept: "application/json" },
        // These catalogue endpoints are intentionally public and cacheable, so
        // do not send browser credentials that would constrain their CORS use.
        credentials: "omit",
      });
      const payload = await readJson(response);
      if (!response.ok) throw toApiError(response.status, payload, "Platform catalogue request failed");
      return payload as T;
    },
  };
}

export function requireValue(value: string, label: string): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new Error(`${label} is required.`);
  return trimmed;
}

export function pathSegment(value: string, label: string): string {
  return encodeURIComponent(requireValue(value, label));
}

function toApiError(status: number, payload: unknown, fallback: string): ApiError {
  const error = isRecord(payload) ? payload : {};
  return new ApiError(
    typeof error.message === "string" ? error.message : `${fallback} (${status}).`,
    status,
    typeof error.error === "string" ? error.error : undefined,
    payload
  );
}

function withQuery(url: string, query?: QueryParams): string {
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const serialized = params.toString();
  return serialized ? `${url}?${serialized}` : url;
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
