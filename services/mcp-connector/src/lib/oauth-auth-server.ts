/**
 * Minimal OAuth 2.0 authorization server for MCP clients.
 * Issues RS256 JWTs via the shared gateway JWT helper.
 */

import { signJWT, PUBLIC_JWK } from "../../../gateway/src/lib/jwt";
import { MCP_OAUTH_SCOPES } from "./oauth-constants";

type OAuthStore = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
};

export type OAuthAuthServerEnv = {
  OAUTH_ISSUER?: string;
  OAUTH_RESOURCE?: string;
  OAUTH_PRIVATE_KEY?: string;
  OAUTH_STATE_KV?: OAuthStore;
  MCP_IDEMPOTENCY?: OAuthStore;
};

function oauthStore(env: OAuthAuthServerEnv): OAuthStore | undefined {
  return env.OAUTH_STATE_KV || env.MCP_IDEMPOTENCY;
}

function issuerForRequest(url: URL, env: OAuthAuthServerEnv): string {
  return (env.OAUTH_ISSUER || `https://${url.hostname}`).replace(/\/$/, "");
}

function resourceForRequest(url: URL, env: OAuthAuthServerEnv): string {
  const host = url.hostname;
  if (env.OAUTH_RESOURCE) return env.OAUTH_RESOURCE.replace(/\/$/, "");
  if (host.startsWith("auth.")) return `https://${host.replace("auth.", "mcp.")}`;
  return `https://${host}`;
}

export function authorizationServerMetadata(url: URL, env: OAuthAuthServerEnv) {
  const issuer = issuerForRequest(url, env);
  return {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    jwks_uri: `${issuer}/.well-known/jwks.json`,
    scopes_supported: [...MCP_OAUTH_SCOPES],
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code", "client_credentials"],
    token_endpoint_auth_methods_supported: ["client_secret_post", "client_secret_basic", "none"],
  };
}

export function protectedResourceMetadata(url: URL, env: OAuthAuthServerEnv) {
  const resource = resourceForRequest(url, env);
  const issuer = issuerForRequest(url, env);
  return {
    resource,
    authorization_servers: [issuer],
    scopes_supported: [...MCP_OAUTH_SCOPES],
  };
}

export function jwksDocument() {
  return { keys: [PUBLIC_JWK] };
}

export function renderAuthorizeConsentHtml(params: {
  client_id?: string | null;
  redirect_uri: string;
  state?: string | null;
  scope: string;
}) {
  const { client_id, redirect_uri, state, scope } = params;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>IntegrateWise — Authorize MCP</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0d0f1a; color: #f3f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #151929; border: 1px solid #2a3147; border-radius: 16px; padding: 32px; max-width: 420px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,.4); }
    h1 { margin: 0 0 8px; font-size: 1.4rem; }
    p { color: #9ca3af; line-height: 1.5; }
    label { display: block; margin-top: 16px; font-size: .85rem; color: #d1d5db; }
    input, select { width: 100%; margin-top: 6px; padding: 10px 12px; border-radius: 8px; border: 1px solid #374151; background: #0f1320; color: #fff; box-sizing: border-box; }
    button { margin-top: 24px; width: 100%; padding: 12px; border: 0; border-radius: 10px; background: linear-gradient(90deg,#4154A3,#EB4379); color: #fff; font-weight: 600; cursor: pointer; }
    .scopes { margin-top: 12px; font-size: .8rem; color: #6b7280; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Authorize MCP Connection</h1>
    <p>An AI client${client_id ? ` (${client_id})` : ""} is requesting access to your IntegrateWise workspace tools and memory.</p>
    <form method="POST" action="/oauth/authorize/confirm">
      <input type="hidden" name="client_id" value="${client_id || ""}">
      <input type="hidden" name="redirect_uri" value="${redirect_uri}">
      <input type="hidden" name="state" value="${state || ""}">
      <input type="hidden" name="scope" value="${scope}">
      <label>Tenant ID
        <input name="tenant_id" required placeholder="integratewise" value="integratewise">
      </label>
      <div class="scopes">Scopes: ${scope || MCP_OAUTH_SCOPES.join(" ")}</div>
      <button type="submit">Authorize</button>
    </form>
  </div>
</body>
</html>`;
}

export async function handleAuthorizeConfirm(
  request: Request,
  env: OAuthAuthServerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const formData = await request.formData();
  const redirect_uri = formData.get("redirect_uri")?.toString();
  const state = formData.get("state")?.toString() || "";
  const tenant_id = formData.get("tenant_id")?.toString();
  const scope = formData.get("scope")?.toString() || "mcp:tools mcp:resources";

  if (!redirect_uri || !tenant_id) {
    return new Response("Missing redirect_uri or tenant_id", { status: 400 });
  }

  const code = `code_${crypto.randomUUID().replace(/-/g, "")}`;
  const store = oauthStore(env);
  if (store) {
    await store.put(
      `oauth_code:${code}`,
      JSON.stringify({
        tenant_id,
        scope,
        expires_at: Date.now() + 10 * 60 * 1000,
      }),
      { expirationTtl: 600 }
    );
  }

  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.set("code", code);
  if (state) redirectUrl.searchParams.set("state", state);

  return Response.redirect(redirectUrl.toString(), 302);
}

export async function handleTokenExchange(
  request: Request,
  env: OAuthAuthServerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const issuer = issuerForRequest(url, env);
  const audience = resourceForRequest(url, env);

  let body: Record<string, string> = {};
  const contentType = request.headers.get("Content-Type") || "";
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    for (const [key, value] of formData.entries()) {
      body[key] = value.toString();
    }
  } else {
    body = (await request.json().catch(() => ({}))) as Record<string, string>;
  }

  const grant_type = body.grant_type;
  let tenant_id = "";
  let scope = "";

  if (grant_type === "authorization_code") {
    const code = body.code;
    if (!code) {
      return jsonError(400, "invalid_request", "Missing code");
    }

    const store = oauthStore(env);
    const cachedRaw = store ? await store.get(`oauth_code:${code}`) : null;
    if (!cachedRaw) {
      return jsonError(400, "invalid_grant", "Invalid or expired authorization code");
    }

    const cached = JSON.parse(cachedRaw);
    tenant_id = cached.tenant_id;
    scope = cached.scope;
    if (store) await store.delete(`oauth_code:${code}`);
  } else if (grant_type === "client_credentials") {
    tenant_id = request.headers.get("x-tenant-id") || body.tenant_id || "integratewise";
    scope = body.scope || "mcp:tools mcp:resources";
  } else {
    return jsonError(400, "unsupported_grant_type", "Grant type not supported");
  }

  const expires_in = 3600;
  const access_token = await signJWT(
    {
      iss: issuer,
      aud: audience,
      sub: body.client_id || "mcp-client",
      tenant_id,
      role: "Member",
      scope,
      exp: Math.floor(Date.now() / 1000) + expires_in,
    },
    env.OAUTH_PRIVATE_KEY
  );

  return new Response(
    JSON.stringify({
      access_token,
      token_type: "Bearer",
      expires_in,
      scope,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
        Pragma: "no-cache",
      },
    }
  );
}

function jsonError(status: number, error: string, error_description: string) {
  return new Response(JSON.stringify({ error, error_description }), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  });
}