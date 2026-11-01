import { currentTenantHint, selectedTenantHint } from "@/lib/auth/tenant-selection";
import { DOMAIN_REQUEST_HEADER } from "@spineworkspace/workbench-config";

/**
 * Server-only Gateway access for Cloudflare bindings and Vercel Services.
 * Vercel's private URL is resolved per request, never in build configuration.
 */

/** Hostname used only for binding subrequests — not resolved on the public internet. */
export const GATEWAY_BINDING_ORIGIN = "https://gateway.internal";

export type GatewayFetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function usesPrivateGatewayTransport(): boolean {
  return process.env.VERCEL === "1" || process.env.SPINE_VERCEL_SERVICES === "1" ||
    process.env.GATEWAY_INTERNAL_URL !== undefined;
}

/** Runtime binding supplied by Vercel; retain its prefix, reject ambiguous query/fragment bases. */
function privateGatewayBase(): URL | null {
  if (process.env.NEXT_PHASE === "phase-production-build") return null;
  try {
    const url = new URL(process.env.GATEWAY_INTERNAL_URL ?? "");
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) return null;
    return url;
  } catch { return null; }
}

export function configuredGatewayOrigin(explicit?: string): string | null {
  // A missing private binding must never select a public production fallback,
  // including explicit legacy targets supplied by individual route handlers.
  if (usesPrivateGatewayTransport()) return privateGatewayBase()?.origin ?? null;
  const configured =
    explicit ??
    process.env.IW_GATEWAY_URL ??
    process.env.GATEWAY_URL ??
    process.env.NEXT_PUBLIC_GATEWAY_URL ??
    process.env.NEXT_PUBLIC_IW_API_URL ??
    "";
  try {
    const url = new URL(configured);
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function requestUrl(input: RequestInfo | URL): URL {
  if (input instanceof URL) return input;
  if (typeof input === "string") return new URL(input);
  return new URL(input.url);
}

/**
 * Fetcher that forwards to env.GATEWAY with an internal hostname (no public TLS hop).
 */
export function createGatewayBindingFetcher(gateway: Fetcher): GatewayFetcher {
  return (input, init) => {
    const source = requestUrl(input);
    const target = new URL(`${source.pathname}${source.search}`, GATEWAY_BINDING_ORIGIN);
    return gateway.fetch(new Request(input instanceof Request ? new Request(target, input) : target, init));
  };
}

/** Resolve binding-only URLs through the configured HTTP target outside Workers. */
function createGatewayNetworkFetcher(network: GatewayFetcher): GatewayFetcher {
  return async (input, init) => {
    const source = requestUrl(input);
    if (usesPrivateGatewayTransport()) {
      const base = privateGatewayBase();
      if (!base) return Response.json({ error: "gateway_unavailable" }, {
        status: 503, headers: { "cache-control": "no-store" },
      });
      const target = new URL(base);
      target.pathname = `${base.pathname.replace(/\/$/, "")}${source.pathname}`;
      target.search = source.search;
      const forwarded = input instanceof Request ? new Request(target, input) : target;
      // A service redirect is not authority to send the user's credential elsewhere.
      return network(forwarded, { ...init, redirect: "manual" });
    }
    // Explicit public/loopback targets belong to the caller; do not replace them.
    if (source.origin !== GATEWAY_BINDING_ORIGIN) return network(input, init);
    const origin = configuredGatewayOrigin();
    if (!origin || origin === GATEWAY_BINDING_ORIGIN) {
      return Response.json({ error: "gateway_unavailable" }, {
        status: 503,
        headers: { "cache-control": "no-store" },
      });
    }
    const target = new URL(`${source.pathname}${source.search}`, origin);
    const forwarded = input instanceof Request ? new Request(target, input) : target;
    return network(forwarded, init);
  };
}

/* ── SQL-canvas binding ────────────────────────────────────────────────────
 * Read paths (projections + active context) speak query-RPC over the
 * PROJECTION_CANVAS service binding (WorkerEntrypoint), not REST. The gateway
 * verifies the session and resolves authority inside the entrypoint before any
 * SQL runs; governed writes keep using the GATEWAY .fetch path.
 */
export interface ProjectionCanvasQueryResult {
  status: number;
  body: unknown;
}

export interface ProjectionCanvasBinding {
  query(input: {
    op: "projections" | "context" | "canvas";
    bearerToken: string;
    /** Requested tenant only; Gateway verifies active membership for the bearer. */
    requestedTenantId?: string;
    requestOrigin?: string;
    correlationId?: string;
    path?: string;
    body?: unknown;
    canvas?: {
      viewPath?: string;
      projectionId?: string;
      /** Requested work scope — a hint; the gateway authorizes before scoping. */
      scope?: { scope: "personal" | "team" | "organization"; teamId?: string };
    };
  }): Promise<ProjectionCanvasQueryResult>;
}

async function readCloudflareEnv(): Promise<Record<string, unknown> | null> {
  if (usesPrivateGatewayTransport()) return null;
  const existing = (globalThis as Record<symbol, { env?: Record<string, unknown> }>)[
    Symbol.for("__cloudflare-context__")
  ];
  if (existing?.env) {
    return existing.env;
  }
  if (process.env.NODE_ENV === "development" && !process.env.VITEST) {
    return null;
  }
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return (env as Record<string, unknown> | undefined) ?? null;
  } catch {
    return null;
  }
}

/**
 * The PROJECTION_CANVAS service binding when the worker has it — the
 * consolidated `op:"canvas"` read path calls this directly (one governed
 * query per view load) instead of going through the Request-shaped fetcher.
 */
export async function resolveProjectionCanvasBinding(): Promise<ProjectionCanvasBinding | null> {
  if (usesPrivateGatewayTransport()) return createProjectionCanvasHttpBinding(createGatewayNetworkFetcher(fetch));
  const env = await readCloudflareEnv();
  return (env as { PROJECTION_CANVAS?: ProjectionCanvasBinding } | null)?.PROJECTION_CANVAS ?? null;
}

/** Same governed query contract over authenticated HTTP when RPC is unavailable. */
export function createProjectionCanvasHttpBinding(fetcher: GatewayFetcher): ProjectionCanvasBinding {
  return {
    async query(input) {
      const bearer = input.bearerToken.replace(/^Bearer\s+/i, "").trim();
      if (!bearer) return { status: 401, body: { error: "authentication_required" } };
      try {
        const response = await fetcher(`${GATEWAY_BINDING_ORIGIN}/api/v1/workspace/canvas`, {
          method: "POST",
          headers: {
            authorization: `Bearer ${bearer}`,
            "content-type": "application/json",
            ...(input.requestedTenantId ? { "x-tenant-id": input.requestedTenantId } : {}),
            ...(input.requestOrigin ? { "x-request-origin": input.requestOrigin } : {}),
            ...(input.correlationId ? { "x-correlation-id": input.correlationId } : {}),
          },
          body: JSON.stringify({ op: input.op, path: input.path, body: input.body, canvas: input.canvas }),
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
        });
        const body: unknown = await response.json();
        if (!response.ok) return { status: response.status, body:
          body && typeof body === "object" && "status" in body && body.status === response.status && "body" in body ? body.body : body };
        if (!body || typeof body !== "object" || !("status" in body) || !("body" in body) ||
          typeof body.status !== "number" || !Number.isInteger(body.status) || body.status < 200 || body.status > 599)
          return { status: 502, body: { error: "invalid_canvas_response" } };
        return { status: body.status, body: body.body };
      } catch {
        return { status: 503, body: { error: "canvas_unavailable" } };
      }
    },
  };
}

function canvasResultResponse(result: ProjectionCanvasQueryResult): Response {
  return new Response(JSON.stringify(result.body ?? null), {
    status: result.status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

/**
 * GatewayFetcher that answers projection/context reads through the canvas RPC
 * binding and delegates every other path (governed writes, workbench actions)
 * to the REST fallback fetcher.
 */
export function createProjectionCanvasFetcher(
  canvas: ProjectionCanvasBinding,
  fallback: GatewayFetcher
): GatewayFetcher {
  return async (input, init) => {
    const source = requestUrl(input);
    const headers = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
    const bearerToken = (headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const requestOrigin = headers.get("origin") ?? headers.get("x-request-origin") ?? undefined;
    const correlationId = headers.get("x-correlation-id") ?? undefined;
    try {
      if (source.pathname.startsWith("/api/v1/projections/")) {
        // The RPC/HTTP canvas vocabulary carries the projection request in its
        // path. Preserve the trusted middleware hint without changing explicit
        // query precedence; Gateway still decides whether the domain is allowed.
        const path = new URL(source);
        const domain = headers.get(DOMAIN_REQUEST_HEADER);
        if (domain && !path.searchParams.has("projection") && !path.searchParams.has("domain"))
          path.searchParams.set("domain", domain);
        return canvasResultResponse(
          await canvas.query({
            op: "projections",
            bearerToken,
            requestOrigin,
            requestedTenantId: headers.get("x-tenant-id") ?? undefined,
            correlationId,
            path: `${path.pathname.slice("/api/v1/projections".length)}${path.search}`,
          })
        );
      }
      if (source.pathname === "/api/v1/context:fetch") {
        return canvasResultResponse(
          await canvas.query({
            op: "context",
            bearerToken,
            requestOrigin,
            requestedTenantId: headers.get("x-tenant-id") ?? undefined,
            correlationId,
            body: init?.body ? JSON.parse(String(init.body)) : input instanceof Request ? await input.clone().json() : undefined,
          })
        );
      }
    } catch {
      // RPC plane failed — degrade to the REST path rather than erroring the view.
      return fallback(input, init);
    }
    return fallback(input, init);
  };
}

/** @deprecated No-op; kept for test compatibility. */
export function resetGatewayBindingProbeForTests(): void {}

/** Bind browser preference to the exact session; every Gateway path rechecks membership. */
export function createSelectedTenantFetcher(fetcher: GatewayFetcher): GatewayFetcher {
  return async (input, init) => {
    const requestHeaders = new Headers(input instanceof Request ? input.headers : undefined);
    new Headers(init?.headers).forEach((value, key) => requestHeaders.set(key, value));
    const bearer = requestHeaders.get("authorization");
    if (bearer && !requestHeaders.has("x-tenant-id")) {
      const selected = requestHeaders.has("cookie")
        ? await selectedTenantHint(requestHeaders, bearer) : await currentTenantHint(bearer);
      if (selected) {
        requestHeaders.set("x-tenant-id", selected);
        return fetcher(input, { ...init, headers: requestHeaders });
      }
    }
    return fetcher(input, init);
  };
}

/**
 * Default server-side gateway fetch: the canvas RPC binding for reads when
 * bound (Workers deploy), the GATEWAY service binding otherwise, public fetch
 * for local dev.
 */
export async function resolveGatewayFetcher(
  explicit?: GatewayFetcher,
  options: { tenantSelection?: boolean } = {}
): Promise<GatewayFetcher> {
  const withSelection = (fetcher: GatewayFetcher) => options.tenantSelection === false ? fetcher : createSelectedTenantFetcher(fetcher);
  if (explicit) return withSelection(explicit);
  // Resolve one environment snapshot for both bindings in this request.
  const env = await readCloudflareEnv() as { PROJECTION_CANVAS?: ProjectionCanvasBinding; GATEWAY?: Fetcher } | null;
  const canvas = env?.PROJECTION_CANVAS;
  const gateway = env?.GATEWAY;
  const fallback: GatewayFetcher = gateway ? createGatewayBindingFetcher(gateway) : createGatewayNetworkFetcher(fetch);
  const query = canvas ?? (usesPrivateGatewayTransport() ? createProjectionCanvasHttpBinding(fallback) : null);
  return withSelection(query ? createProjectionCanvasFetcher(query, fallback) : fallback);
}
