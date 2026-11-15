import "server-only";
import { NextResponse } from "next/server";
import { getVercelOidcTokenSync } from "@vercel/oidc";
import {
  startAuthorization, getTokenResponse, revokeToken, deleteTokenCacheEntry,
  UserAuthorizationRequiredError, NoValidTokenError,
  type ConnectTokenParams,
} from "@vercel/connect";
import type {
  ManagedConnectionEnvironment, ManagedConnectionIntent, ManagedConnectionIntentResponse,
  ManagedConnectionIntentListResponse, ManagedConnectionFlowResponse, ConsumedManagedConnectionFlowResponse,
} from "@spineworkspace/contracts";
import { gatewayFetchJson, requireMarketplaceBffAuth } from "@/lib/marketplace/gateway-bff";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import {
  CONNECT_PROVIDERS, CONNECT_RETURN_PATH, configuredConnectProvider, connectEnvironment, connectTokenParams,
  type ConnectActor, type ConnectProvider,
} from "./registry";

const INTENTS = "/api/v1/managed-connection-intents";
const HEADERS = { "cache-control": "no-store", "referrer-policy": "no-referrer" };
class RequestFailure extends Error {
  constructor(readonly status: number, readonly code: string) { super(code); }
}
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: HEADERS });
function failure(error: unknown, extra: Record<string, unknown> = {}) {
  // Provider messages, vendor payloads, tokens and verifiers must never escape.
  return error instanceof RequestFailure
    ? json({ error: error.code, ...extra }, error.status)
    : json({ error: "provider_connection_unavailable", ...extra }, 503);
}
function checkOrigin(request: Request, mutation = false): string {
  const origin = publicRequestOrigin(request.headers, request.url);
  const supplied = request.headers.get("origin");
  if (!origin || (supplied !== null && supplied !== origin) ||
      (mutation && supplied !== origin) || request.headers.get("sec-fetch-site") === "cross-site") {
    throw new RequestFailure(403, "request_origin_rejected");
  }
  return origin;
}
async function actorFor(request: Request): Promise<ConnectActor> {
  const auth = await requireMarketplaceBffAuth(request);
  if (!auth.ok || !auth.bearer || !auth.actorId || !auth.tenantId || !auth.workspaceId) {
    throw new RequestFailure(auth.status ?? 401, "authentication_required");
  }
  return { bearer: auth.bearer, actorId: auth.actorId, tenantId: auth.tenantId, workspaceId: auth.workspaceId };
}
function environmentFor(): ManagedConnectionEnvironment {
  const environment = connectEnvironment();
  if (!environment) throw new RequestFailure(503, "connect_runtime_unavailable");
  return environment;
}
async function projectOidc(): Promise<string> {
  try {
    // The async helper can refresh via a local CLI/operator login. Customer
    // grants use only the project's current request-context or environment OIDC.
    const token = await getVercelOidcTokenSync();
    if (typeof token !== "string" || !token.trim()) throw new Error("missing");
    return token;
  } catch { throw new RequestFailure(503, "connect_project_identity_unavailable"); }
}
function providerFor(key: string): ConnectProvider {
  const provider = configuredConnectProvider(key);
  if (!provider) throw new RequestFailure(503, "provider_not_configured");
  return provider;
}
function paramsFor(actor: ConnectActor, environment: ManagedConnectionEnvironment, provider: ConnectProvider) {
  const params = connectTokenParams(actor, environment, provider);
  if (!params) throw new RequestFailure(503, "connect_identity_namespace_unavailable");
  return params;
}
async function providerKey(request: Request): Promise<string> {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) ||
      Object.keys(body).length !== 1 || !Object.hasOwn(body, "providerKey") ||
      !CONNECT_PROVIDERS.some((provider) => provider.providerKey === (body as { providerKey?: unknown }).providerKey)) {
    throw new RequestFailure(400, "invalid_request");
  }
  return (body as { providerKey: string }).providerKey;
}
async function gateway<T>(actor: ConnectActor, path: string, body?: unknown): Promise<T> {
  const result = await gatewayFetchJson<T>(actor.bearer, actor.tenantId, path,
    body === undefined ? { method: "GET", cache: "no-store" } : { method: "POST", body: JSON.stringify(body) });
  if (!result.ok) throw new RequestFailure(result.status,
    result.status === 401 || result.status === 403 ? "connection_access_denied" :
      result.status === 404 ? "connection_not_found" : result.status === 409 ? "connection_flow_unavailable" : "connection_state_unavailable");
  if (!result.data) throw new RequestFailure(502, "invalid_connection_state");
  return result.data;
}
function ownedIntent(intent: ManagedConnectionIntent, actor: ConnectActor,
  environment: ManagedConnectionEnvironment, key?: string): ManagedConnectionIntent {
  if (!intent || intent.tenantId !== actor.tenantId || intent.workspaceId !== actor.workspaceId ||
      intent.ownerActorId !== actor.actorId || intent.environment !== environment ||
      (key !== undefined && intent.providerKey !== key) || intent.configurationVersion !== "notion-mcp-v1" ||
      !CONNECT_PROVIDERS.some((provider) => provider.providerKey === intent.providerKey) ||
      typeof intent.id !== "string" || !intent.id || typeof intent.enabled !== "boolean" ||
      !Number.isSafeInteger(intent.version) || intent.version < 1) {
    throw new RequestFailure(403, "connection_access_denied");
  }
  return intent;
}
async function currentIntent(intent: ManagedConnectionIntent, actor: ConnectActor, environment: ManagedConnectionEnvironment) {
  const result = await gateway<ManagedConnectionIntentResponse>(actor, `${INTENTS}/${encodeURIComponent(intent.id)}`);
  const current = ownedIntent(result.intent, actor, environment, intent.providerKey);
  if (!current.enabled || current.version !== intent.version) throw new RequestFailure(409, "connection_flow_unavailable");
  return current;
}
async function verifiedToken(provider: ConnectProvider, params: ConnectTokenParams, oidc: string): Promise<number> {
  const token = await getTokenResponse(provider.connector, params, { vercelToken: oidc, forceRefresh: true });
  if (!token || typeof token.token !== "string" || !token.token ||
      !Number.isFinite(token.expiresAt) || token.expiresAt <= Date.now() ||
      (token.connector?.uid !== provider.connector && token.connector?.id !== provider.connector)) {
    throw new RequestFailure(502, "invalid_provider_authorization");
  }
  return token.expiresAt;
}
function authorizationRequired(error: unknown): boolean {
  return error instanceof UserAuthorizationRequiredError || error instanceof NoValidTokenError;
}

export async function listConnectProviders(request: Request) {
  try {
    checkOrigin(request);
    const actor = await actorFor(request);
    let environment: ManagedConnectionEnvironment;
    let oidc: string;
    try { environment = environmentFor(); oidc = await projectOidc(); }
    catch { return json({ providers: CONNECT_PROVIDERS.map((p) => ({ ...p, status: "unavailable", message: "Provider connections are not configured for this environment." })) }); }
    const { intents } = await gateway<ManagedConnectionIntentListResponse>(actor, `${INTENTS}?environment=${environment}`);
    if (!Array.isArray(intents)) throw new RequestFailure(502, "invalid_connection_state");
    const providers = await Promise.all(CONNECT_PROVIDERS.map(async (entry) => {
      const base = { ...entry, checkedAt: new Date().toISOString() };
      const intent = intents.find((item) => item.providerKey === entry.providerKey);
      if (intent) ownedIntent(intent, actor, environment, entry.providerKey);
      if (intent && !intent.enabled) return { ...base, status: "disabled", message: "This provider connection is disabled." };
      const provider = configuredConnectProvider(entry.providerKey);
      const params = provider && connectTokenParams(actor, environment, provider);
      if (!provider || !params) return { ...base, status: "unavailable", message: "This provider is not configured for this environment." };
      if (!intent) return { ...base, status: "not_connected", message: "Authorize your own provider account to connect." };
      try {
        const expiresAt = await verifiedToken(provider, params, oidc);
        await currentIntent(intent, actor, environment);
        return { ...base, status: "connected", expiresAt, message: "Provider authorization verified. Workspace data sync is not enabled by this connection check." };
      } catch (error) {
        if (authorizationRequired(error)) return { ...base, status: "authorization_required", message: "Provider authorization is required." };
        return { ...base, status: "error", message: "Provider authorization could not be verified." };
      }
    }));
    return json({ providers });
  } catch (error) { return failure(error); }
}

export async function authorizeConnectProvider(request: Request) {
  try {
    const origin = checkOrigin(request, true);
    const key = await providerKey(request);
    const actor = await actorFor(request);
    const environment = environmentFor();
    const provider = providerFor(key);
    const params = paramsFor(actor, environment, provider);
    const oidc = await projectOidc();
    let { intent } = await gateway<ManagedConnectionIntentResponse>(actor, INTENTS, { providerKey: key, environment });
    intent = ownedIntent(intent, actor, environment, key);
    if (!intent.enabled) {
      const result = await gateway<ManagedConnectionIntentResponse>(actor, `${INTENTS}/${encodeURIComponent(intent.id)}/enable`, {});
      intent = ownedIntent(result.intent, actor, environment, key);
    }
    if (!intent.enabled) throw new RequestFailure(409, "connection_flow_unavailable");
    const { flow } = await gateway<ManagedConnectionFlowResponse>(actor, `${INTENTS}/${encodeURIComponent(intent.id)}/flows`, {});
    if (!flow || flow.intentId !== intent.id || flow.intentVersion !== intent.version ||
        typeof flow.nonce !== "string" || !flow.nonce || typeof flow.id !== "string" || !flow.id ||
        !Number.isFinite(Date.parse(flow.expiresAt)) || Date.parse(flow.expiresAt) <= Date.now()) {
      throw new RequestFailure(502, "invalid_connection_state");
    }
    const callback = new URL("/api/connect/callback", origin);
    callback.searchParams.set("intentId", intent.id);
    callback.searchParams.set("flowId", flow.id);
    callback.searchParams.set("nonce", flow.nonce);
    const authorization = await startAuthorization(provider.connector, params, {
      vercelToken: oidc, callbackUrl: callback.toString(), expiresInMs: 10 * 60 * 1000,
    });
    const url = new URL(authorization.url);
    if (url.protocol !== "https:" || url.username || url.password || url.port ||
        !["vercel.com", "connect.vercel.com"].includes(url.hostname) ||
        ["token", "access_token", "id_token", "verifier"].some((key) => url.searchParams.has(key))) {
      throw new RequestFailure(502, "invalid_authorization_destination");
    }
    await currentIntent(intent, actor, environment);
    // Never return the SDK's verifier, request, deviceCode or connector object.
    return json({ status: "authorization_required", authorizationUrl: url.toString() });
  } catch (error) { return failure(error); }
}

export async function disconnectConnectProvider(request: Request) {
  let disabled = false;
  try {
    checkOrigin(request, true);
    const key = await providerKey(request);
    const actor = await actorFor(request);
    const environment = environmentFor();
    const { intents } = await gateway<ManagedConnectionIntentListResponse>(actor, `${INTENTS}?environment=${environment}`);
    const intent = intents?.find((item) => item.providerKey === key);
    if (!intent) throw new RequestFailure(404, "connection_not_found");
    ownedIntent(intent, actor, environment, key);
    const result = await gateway<ManagedConnectionIntentResponse>(actor, `${INTENTS}/${encodeURIComponent(intent.id)}/disable`, {});
    const stopped = ownedIntent(result.intent, actor, environment, key);
    if (stopped.enabled) throw new RequestFailure(502, "invalid_connection_state");
    disabled = true;
    const provider = providerFor(key);
    const params = paramsFor(actor, environment, provider);
    // Clear the exact local subject even if OIDC or remote revocation fails.
    deleteTokenCacheEntry(provider.connector, params);
    const oidc = await projectOidc();
    try { await revokeToken(provider.connector, { subject: params.subject }, { vercelToken: oidc }); }
    finally { deleteTokenCacheEntry(provider.connector, params); }
    return json({ status: "disabled", disabled: true, revoked: true });
  } catch (error) { return failure(error, disabled ? { disabled: true, revoked: false } : {}); }
}

export async function completeConnectAuthorization(request: Request) {
  const origin = publicRequestOrigin(request.headers, request.url);
  if (!origin) return json({ error: "request_origin_rejected" }, 403);
  const redirect = (status: string) => NextResponse.redirect(new URL(`${CONNECT_RETURN_PATH}?connection=${status}`, origin), { status: 303, headers: HEADERS });
  try {
    const input = new URL(request.url).searchParams;
    for (const key of ["intentId", "flowId", "nonce"]) {
      if (input.getAll(key).length !== 1 || !/^[A-Za-z0-9_-]{1,256}$/.test(input.get(key) ?? "")) throw new RequestFailure(400, "invalid_request");
    }
    const actor = await actorFor(request);
    const environment = environmentFor();
    const path = `${INTENTS}/${encodeURIComponent(input.get("intentId")!)}`;
    const before = ownedIntent((await gateway<ManagedConnectionIntentResponse>(actor, path)).intent, actor, environment);
    if (before.id !== input.get("intentId") || !before.enabled) throw new RequestFailure(409, "connection_flow_unavailable");
    const provider = providerFor(before.providerKey);
    const params = paramsFor(actor, environment, provider);
    const oidc = await projectOidc();
    // Check the runtime environment before consuming state. Gateway atomically
    // checks owner, enabled state, version, expiry and one-time nonce use again.
    const { intent, flow } = await gateway<ConsumedManagedConnectionFlowResponse>(actor,
      `${path}/flows/${encodeURIComponent(input.get("flowId")!)}/consume`, { nonce: input.get("nonce") });
    ownedIntent(intent, actor, environment, before.providerKey);
    if (!intent.enabled || intent.id !== before.id || intent.version !== before.version ||
        flow?.id !== input.get("flowId") || flow.intentId !== intent.id) throw new RequestFailure(409, "connection_flow_unavailable");
    await verifiedToken(provider, params, oidc);
    await currentIntent(intent, actor, environment);
    return redirect("connected");
  } catch (error) {
    return redirect(authorizationRequired(error) ? "authorization_required" : error instanceof RequestFailure && error.status === 401 ? "session_required" :
      error instanceof RequestFailure && error.status === 409 ? "expired" : "failed");
  }
}
