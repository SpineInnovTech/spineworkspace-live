import "server-only";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "./board/upstream";
import { isSameOriginMutation } from "./request-origin";
import { resolveActor, getGatewaySessionCredential } from "./session";

/**
 * BFF for "Connect OpenRouter" (OAuth PKCE). Forwards the one-time code and
 * verifier to the Gateway, which exchanges them and stores the key in the BYOK
 * vault. Only a credential reference and hint come back; anything else in the
 * upstream reply is dropped (ADR-2026-11-16-05: no frontend holds provider keys).
 */
export interface OpenRouterConnection {
  credentialRef: string;
  providerId: "openrouter";
  keyHint: string;
  connectedAt: string;
}

const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" },
  });

export function parseOpenRouterConnection(value: unknown): OpenRouterConnection | null {
  const data =
    value && typeof value === "object" ? (value as { data?: unknown }).data : undefined;
  if (!data || typeof data !== "object") return null;
  const { credentialRef, providerId, keyHint, connectedAt } = data as Record<string, unknown>;
  if (
    typeof credentialRef !== "string" ||
    !/^model-credential:openrouter:[a-f0-9]{32}$/.test(credentialRef) ||
    providerId !== "openrouter" ||
    typeof keyHint !== "string" ||
    keyHint.length > 16 ||
    typeof connectedAt !== "string" ||
    Number.isNaN(Date.parse(connectedAt))
  )
    return null;
  return { credentialRef, providerId, keyHint, connectedAt };
}

const GATEWAY_ERRORS: Record<number, string> = {
  400: "oauth_code_rejected",
  401: "authentication_required",
  403: "model_credentials_forbidden",
  409: "workspace_changed",
};

export async function openRouterConnectResponse(request: Request): Promise<Response> {
  if (new URL(request.url).search) return reply({ error: "not_found" }, 404);
  if (request.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  if (!isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile !== "admin")
      return reply({ error: "model_credentials_forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    if (
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json"
    )
      return reply({ error: "json_required" }, 415);
    const raw = await request.text();
    if (raw.length > 4_096) return reply({ error: "invalid_oauth_command" }, 413);
    let command: unknown;
    try {
      command = JSON.parse(raw);
    } catch {
      return reply({ error: "invalid_oauth_command" }, 400);
    }
    const { code, code_verifier } = (command ?? {}) as Record<string, unknown>;
    if (typeof code !== "string" || typeof code_verifier !== "string")
      return reply({ error: "invalid_oauth_command" }, 400);

    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "model_credentials_unavailable" }, 503);

    const response = await fetch(`${base}/api/v1/model-credentials/openrouter/oauth`, {
      method: "POST",
      body: JSON.stringify({ code, code_verifier }),
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${credential}`,
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
    });
    if (!response.ok) {
      const error = GATEWAY_ERRORS[response.status];
      if (error) return reply({ error }, response.status);
      const upstream: unknown = await response.json().catch(() => null);
      return reply(
        {
          error:
            (upstream as { error?: unknown } | null)?.error === "byok_vault_unavailable"
              ? "byok_vault_unavailable"
              : "model_credentials_unavailable",
        },
        503
      );
    }
    const data = parseOpenRouterConnection(await response.json());
    if (!data) return reply({ error: "model_credentials_invalid_response" }, 503);
    return reply({ scope, data }, 201);
  } catch {
    return reply({ error: "model_credentials_unavailable" }, 503);
  }
}
