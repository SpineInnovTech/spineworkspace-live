/**
 * Cloudflare Worker transport for the Hermes gateway (MCP Streamable HTTP,
 * JSON responses, stateless). Lets claude.ai web and mobile reach Hermes as a
 * custom connector.
 *
 * Routes:
 *   GET  /health            liveness only; reveals nothing about the upstream
 *   POST /mcp/<token>       MCP endpoint for clients that cannot send headers (claude.ai)
 *   POST /mcp               MCP endpoint with `Authorization: Bearer <token>`
 *
 * Secrets: GATEWAY_TOKEN, HERMES_API_KEY. Variable: HERMES_API_URL.
 */
import { handleRpc, loadConfig, SERVER_INFO } from "./core.mjs";

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extraHeaders },
  });
}

/** Constant-time string comparison, so token checks do not leak timing. */
export function safeEqual(a, b) {
  const left = new TextEncoder().encode(String(a));
  const right = new TextEncoder().encode(String(b));
  let diff = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i++) diff |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return diff === 0;
}

function presentedToken(request, pathToken) {
  if (pathToken) return pathToken;
  const header = request.headers.get("Authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : "";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return json({ ok: true, server: SERVER_INFO.name, version: SERVER_INFO.version });
    }

    const route = url.pathname.match(/^\/mcp(?:\/([^/]+))?\/?$/);
    if (!route) return json({ error: "not_found" }, 404);

    const expected = String(env.GATEWAY_TOKEN ?? "");
    if (expected.length < 32) {
      return json({ error: "gateway_not_configured", detail: "GATEWAY_TOKEN must be set (32+ characters)." }, 500);
    }
    if (!safeEqual(presentedToken(request, route[1] ? decodeURIComponent(route[1]) : ""), expected)) {
      return json({ error: "unauthorized" }, 401);
    }

    if (request.method !== "POST") {
      return json({ error: "method_not_allowed", detail: "This gateway serves MCP over POST only." }, 405, {
        Allow: "POST",
      });
    }

    let message;
    try {
      message = await request.json();
    } catch {
      return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: body is not valid JSON." } }, 400);
    }
    if (Array.isArray(message)) {
      return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Batched requests are not supported." } }, 400);
    }

    const response = await handleRpc(message, { config: loadConfig(env), fetch: globalThis.fetch.bind(globalThis) });
    if (response === null) return new Response(null, { status: 202 });
    return json(response);
  },
};
