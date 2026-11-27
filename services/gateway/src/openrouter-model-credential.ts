/**
 * POST /api/v1/model-credentials/openrouter/oauth
 *
 * Completes "Sign in with OpenRouter" (OAuth PKCE) on the server. The browser
 * sends the one-time `code` and its `code_verifier`; the Gateway exchanges them
 * with OpenRouter for an API key and stores that key in the BYOK vault. The
 * response carries only the credential reference and a hint — the key never
 * leaves the Platform (ADR-2026-11-16-05, decision 4).
 */
import type { ApprovalReviewScope } from "./workspace-approval-review";
import type { ModelCredentialVault, StoredModelCredential } from "./model-credential-vault";

export const OPENROUTER_OAUTH_PATH = "/api/v1/model-credentials/openrouter/oauth";
export const OPENROUTER_KEY_EXCHANGE_URL = "https://openrouter.ai/api/v1/auth/keys";

export interface OpenRouterCredentialDeps {
  vault?: ModelCredentialVault;
  fetchImpl?: typeof fetch;
}

const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", vary: "Authorization" },
  });

// RFC 7636: verifier is 43–128 chars of [A-Za-z0-9-._~].
const VERIFIER = /^[A-Za-z0-9\-._~]{43,128}$/;
const CODE = /^[A-Za-z0-9\-._~]{1,512}$/;

function readCommand(value: unknown): { code: string; codeVerifier: string } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.some((key) => key !== "code" && key !== "code_verifier")) return null;
  const { code, code_verifier: codeVerifier } = record;
  if (typeof code !== "string" || !CODE.test(code)) return null;
  if (typeof codeVerifier !== "string" || !VERIFIER.test(codeVerifier)) return null;
  return { code, codeVerifier };
}

export async function handleOpenRouterCredentialGateway(
  request: Request,
  scope: ApprovalReviewScope,
  deps: OpenRouterCredentialDeps
): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== OPENROUTER_OAUTH_PATH || url.search) return reply({ error: "not_found" }, 404);
  if (request.method !== "POST") return reply({ error: "method_not_allowed" }, 405);
  if (!scope.productSessionVerified || !scope.actorId || !scope.tenantId || !scope.workspaceId)
    return reply({ error: "product_session_required" }, 401);
  if (!["owner", "admin"].includes(scope.membershipRole.toLowerCase()))
    return reply({ error: "model_credentials_forbidden" }, 403);
  if (request.headers.get("x-expected-workspace-id") !== scope.workspaceId)
    return reply({ error: "workspace_changed" }, 409);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return reply({ error: "json_required" }, 415);

  let command: ReturnType<typeof readCommand>;
  try {
    const raw = await request.text();
    if (raw.length > 4_096) return reply({ error: "invalid_oauth_command" }, 413);
    command = readCommand(JSON.parse(raw));
  } catch {
    command = null;
  }
  if (!command) return reply({ error: "invalid_oauth_command" }, 400);

  // Check custody before spending the one-time code: with no vault there is
  // nowhere safe to put the key, so it must not be minted at all.
  if (!deps.vault) return reply({ error: "byok_vault_unavailable" }, 503);

  let apiKey: string;
  try {
    const exchange = await (deps.fetchImpl ?? fetch)(OPENROUTER_KEY_EXCHANGE_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        code: command.code,
        code_verifier: command.codeVerifier,
        code_challenge_method: "S256",
      }),
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!exchange.ok)
      return reply(
        { error: exchange.status >= 400 && exchange.status < 500 ? "oauth_code_rejected" : "openrouter_unavailable" },
        exchange.status >= 400 && exchange.status < 500 ? 400 : 502
      );
    const value: unknown = await exchange.json();
    const key = value && typeof value === "object" ? (value as { key?: unknown }).key : undefined;
    if (typeof key !== "string" || !/^sk-or-[A-Za-z0-9\-_]{8,256}$/.test(key))
      return reply({ error: "openrouter_invalid_response" }, 502);
    apiKey = key;
  } catch {
    return reply({ error: "openrouter_unavailable" }, 502);
  }

  let stored: StoredModelCredential;
  try {
    stored = await deps.vault.put(
      { tenantId: scope.tenantId, workspaceId: scope.workspaceId, actorId: scope.actorId },
      { providerId: "openrouter", apiKey, source: "oauth_pkce" }
    );
  } catch {
    // The minted key is dropped with this request; the user can reconnect.
    return reply({ error: "byok_vault_unavailable" }, 503);
  }

  return reply(
    {
      data: {
        credentialRef: stored.credentialRef,
        providerId: stored.providerId,
        keyHint: stored.keyHint,
        source: stored.source,
        connectedAt: stored.connectedAt,
      },
    },
    201
  );
}
