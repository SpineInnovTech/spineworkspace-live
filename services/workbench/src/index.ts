/**
 * Spine Workbench Edge BFF — ADR-2026-10-03-01 + ADR-2026-10-07-02
 *
 * Browser → this Worker (Static Assets + Route Assembler) → Service Bindings.
 * Route reads assemble internally (RelationalStoreAdapter / Spine bindings).
 * Consequential mutations still proxy through Gateway → Govern → Hermes.
 * Must not become a second product authority plane.
 */

import {
  handleAssembledRoute,
  isAssembledRoutePath,
  type WorkbenchRuntimePorts,
} from "./assembled-route.js";
import type { WorkbenchEnv } from "./env.js";

export type { WorkbenchEnv } from "./env.js";
export type { WorkbenchRuntimePorts };

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

export function correlationId(request: Request): string {
  return (
    request.headers.get("x-correlation-id") ??
    request.headers.get("x-request-id") ??
    request.headers.get("cf-ray") ??
    crypto.randomUUID()
  );
}

export function withSecurityHeaders(
  response: Response,
  requestId: string
): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  headers.set("X-Request-Id", requestId);
  headers.set("X-Spine-Edge", "workbench");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function bootstrapPayload(env: WorkbenchEnv, requestId: string) {
  return {
    ok: true,
    edge: "workbench" as const,
    release: env.WORKBENCH_RELEASE ?? "local",
    requestId,
    gatewayBound: Boolean(env.GATEWAY),
    assetsBound: Boolean(env.ASSETS),
    /**
     * Session / workspace / capabilities hydrate through Gateway + One Access.
     * Edge only advertises the bootstrap seam — it does not mint authority.
     */
    session: null,
    workspace: null,
    capabilities: [] as string[],
    rule: "Browser → Workbench Worker (one assembled route) → bindings / RelationalStoreAdapter",
  };
}

export async function proxyToGateway(
  request: Request,
  env: WorkbenchEnv,
  requestId: string
): Promise<Response> {
  if (!env.GATEWAY) {
    return withSecurityHeaders(
      Response.json(
        {
          error: "gateway_unbound",
          message:
            "Workbench Edge has no GATEWAY Service Binding. Bind spineworkspace-gateway before proxying /api/*.",
          requestId,
        },
        { status: 503 }
      ),
      requestId
    );
  }

  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, "https://gateway.internal");
  const headers = new Headers(request.headers);
  headers.set("X-Request-Id", requestId);
  if (request.headers.get("x-correlation-id")) {
    headers.set("x-correlation-id", request.headers.get("x-correlation-id")!);
  } else {
    headers.set("x-correlation-id", requestId);
  }
  headers.set("X-Forwarded-Host", url.host);
  headers.set("X-Spine-Edge", "workbench");

  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
    init.duplex = "half";
  }

  const upstream = await env.GATEWAY.fetch(
    new Request(target.toString(), init)
  );
  return withSecurityHeaders(upstream, requestId);
}

export async function handleWorkbenchRequest(
  request: Request,
  env: WorkbenchEnv,
  ports?: WorkbenchRuntimePorts
): Promise<Response> {
  const requestId = correlationId(request);
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === "OPTIONS") {
    return withSecurityHeaders(
      new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": url.origin,
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers":
            "Authorization, Content-Type, X-Request-Id, X-Correlation-Id",
          "Access-Control-Max-Age": "86400",
        },
      }),
      requestId
    );
  }

  if (path === "/health" || path === "/api/health") {
    return withSecurityHeaders(
      Response.json({
        ok: true,
        service: "spineworkspace-workbench",
        gatewayBound: Boolean(env.GATEWAY),
        assetsBound: Boolean(env.ASSETS),
        requestId,
      }),
      requestId
    );
  }

  if (path === "/bootstrap") {
    return withSecurityHeaders(
      Response.json(bootstrapPayload(env, requestId)),
      requestId
    );
  }

  if (isAssembledRoutePath(path)) {
    return withSecurityHeaders(await handleAssembledRoute(request, env, requestId, ports), requestId);
  }

  // Mutations and remaining /api/* → Gateway (governed write path + compat reads).
  if (path === "/api" || path.startsWith("/api/")) {
    return proxyToGateway(request, env, requestId);
  }

  // Static Assets / SPA shell. Never invent business APIs here.
  if (env.ASSETS) {
    const assetResponse = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetResponse, requestId);
  }

  return withSecurityHeaders(
    Response.json(
      {
        error: "assets_unbound",
        message:
          "ASSETS binding missing. Wire Workers Static Assets (apps/web Cloudflare build) per ADR-2026-10-03-01.",
        requestId,
      },
      { status: 503 }
    ),
    requestId
  );
}

export default {
  async fetch(request: Request, env: WorkbenchEnv): Promise<Response> {
    return handleWorkbenchRequest(request, env);
  },
};
