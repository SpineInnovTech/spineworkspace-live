import "server-only";

import {
  TWIN_SURFACE_CONTRACT_VERSION,
  type TwinEnvelope,
  type TwinSourceKey,
  type TwinSourceStatus,
} from "../surface-contract";

/**
 * Platform -> Gateway forwarding for the Twin surface.
 *
 * Authority stays with the Gateway: it resolves membership and overwrites actor
 * headers before the runtime sees anything. This module therefore forwards only
 * the caller's credentials (Authorization, Cookie) and NEVER copies client-supplied
 * x-tenant-id / x-user-id / x-iw-* headers.
 */

export function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    ""
  ).replace(/\/$/, "");
}

export function newTraceId(): string {
  return `twin_${crypto.randomUUID()}`;
}

export function credentialHeaders(request: Request, traceId: string): Headers {
  const headers = new Headers({ accept: "application/json", "x-trace-id": traceId });
  const authorization = request.headers.get("authorization");
  const cookie = request.headers.get("cookie");
  if (authorization) headers.set("authorization", authorization);
  if (cookie) headers.set("cookie", cookie);
  return headers;
}

export type UpstreamResult<T> =
  | { kind: "ok"; status: number; body: T }
  | { kind: "forbidden" }
  | { kind: "unauthenticated" }
  | { kind: "conflict"; message: string }
  | { kind: "unsupported"; dependency: string }
  | { kind: "unavailable"; dependency: string; reason: string }
  | { kind: "error"; code: string; message: string };

/** Upstream paths the surface depends on. One place, so the coordinator can retarget. */
export const TWIN_UPSTREAM = {
  chat: "/api/v1/cognitive/twin/chat",
  state: "/api/v1/cognitive/twin/state",
  workList: "/api/v1/twin/work",
  work: (workId: string) => `/api/v1/twin/work/${encodeURIComponent(workId)}`,
  context: "/api/v1/twin/context",
  decision: (workId: string) => `/api/v1/twin/work/${encodeURIComponent(workId)}/decision`,
  intervene: (workId: string) => `/api/v1/twin/work/${encodeURIComponent(workId)}/intervene`,
  resume: (workId: string) => `/api/v1/twin/work/${encodeURIComponent(workId)}/resume`,
} as const;

export async function callGateway<T>(
  request: Request,
  traceId: string,
  path: string,
  init: { method?: "GET" | "POST"; body?: unknown; dependency: string }
): Promise<UpstreamResult<T>> {
  const origin = gatewayOrigin();
  if (!origin) {
    return {
      kind: "unavailable",
      dependency: "gateway",
      reason: "Gateway origin is not configured",
    };
  }

  const headers = credentialHeaders(request, traceId);
  if (init.body !== undefined) headers.set("content-type", "application/json");

  let response: Response;
  try {
    response = await fetch(`${origin}${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return {
      kind: "unavailable",
      dependency: init.dependency,
      reason: "Gateway did not respond",
    };
  }

  return classify<T>(response, init.dependency);
}

export async function classify<T>(
  response: Response,
  dependency: string
): Promise<UpstreamResult<T>> {
  if (response.ok) {
    const body = (await response.json().catch(() => null)) as T | null;
    return body === null
      ? { kind: "error", code: "upstream_invalid", message: "Upstream returned a non-JSON body" }
      : { kind: "ok", status: response.status, body };
  }
  if (response.status === 401) return { kind: "unauthenticated" };
  if (response.status === 403) return { kind: "forbidden" };
  if (response.status === 404 || response.status === 405 || response.status === 501) {
    return { kind: "unsupported", dependency };
  }
  if (response.status === 409 || response.status === 412) {
    const detail = (await response.json().catch(() => null)) as { message?: string } | null;
    return { kind: "conflict", message: detail?.message ?? "The Work changed; reload and retry." };
  }
  if (response.status === 502 || response.status === 503 || response.status === 504) {
    return {
      kind: "unavailable",
      dependency,
      reason: `Upstream responded ${response.status}`,
    };
  }
  const detail = (await response.json().catch(() => null)) as {
    error?: string;
    code?: string;
    message?: string;
  } | null;
  return {
    kind: "error",
    code: detail?.code ?? detail?.error ?? `upstream_${response.status}`,
    message: detail?.message ?? `Upstream responded ${response.status}`,
  };
}

export function sourceStatusOf(result: UpstreamResult<unknown>): TwinSourceStatus {
  switch (result.kind) {
    case "ok":
      return { state: "ok" };
    case "forbidden":
    case "unauthenticated":
      return { state: "forbidden" };
    case "conflict":
      return { state: "error", code: "conflict", message: result.message };
    case "unsupported":
      return {
        state: "unavailable",
        dependency: result.dependency,
        reason: "Endpoint is not provided by the runtime yet",
      };
    case "unavailable":
      return { state: "unavailable", dependency: result.dependency, reason: result.reason };
    case "error":
      return { state: "error", code: result.code, message: result.message };
  }
}

export function envelope<T>(
  traceId: string,
  data: T | null,
  sources: Partial<Record<TwinSourceKey, TwinSourceStatus>>,
  startedAt?: number
): TwinEnvelope<T> {
  return {
    contractVersion: TWIN_SURFACE_CONTRACT_VERSION,
    traceId,
    latencyMs: startedAt === undefined ? undefined : Date.now() - startedAt,
    data,
    sources,
  };
}
