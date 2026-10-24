/** Connection setup uses the verified session; wizard cookies are compatibility state only. */
import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { traceHeaders } from "@/lib/trace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const unavailable = "Connection setup is unavailable. Try again later.";

async function connectionContext(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return { error: json({ error: "authentication_required" }, 401) };
  const origin = configuredGatewayOrigin();
  if (!origin) return { error: json({ error: unavailable }, 503) };
  const identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user) return { error: json({ error: "Workspace membership could not be verified." }, identity.status) };
  if (!identity.user.tenantId || identity.user.needsTenantSelection) return { error: json({ error: "Select a workspace before connecting tools." }, 409) };
  // The Gateway resolves tenant authority from the credential. Browser tenant
  // headers and old signed onboarding cookies never supply access authority.
  return { origin, bearer };
}

export async function GET(request: NextRequest) {
  const context = await connectionContext(request);
  if (context.error) return context.error;
  try {
    const response = await (await resolveGatewayFetcher())(`${context.origin}/api/v1/connectors/catalog`, {
      method: "GET", headers: { authorization: context.bearer, ...traceHeaders("GET") },
      cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return json({ error: unavailable }, response.status);
    return json(await response.json());
  } catch { return json({ error: unavailable }, 502); }
}

export async function POST(request: NextRequest) {
  const context = await connectionContext(request);
  if (context.error) return context.error;
  const body = await request.json().catch(() => null) as { connectorId?: unknown } | null;
  if (typeof body?.connectorId !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(body.connectorId)) return json({ error: "Choose a valid tool to connect." }, 400);
  try {
    const response = await (await resolveGatewayFetcher())(`${context.origin}/api/v1/workspace/connectors/nango-session`, {
      method: "POST", headers: { authorization: context.bearer, "content-type": "application/json", ...traceHeaders("POST") },
      body: JSON.stringify({ connector_id: body.connectorId }), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return json({ error: unavailable }, response.status);
    const payload = await response.json() as { token?: unknown; session_token?: unknown; integration_id?: string; expires_at?: string };
    const token = payload.token ?? payload.session_token;
    if (typeof token !== "string" || !token) return json({ error: unavailable }, 502);
    return json({ token, integration_id: payload.integration_id, expires_at: payload.expires_at });
  } catch { return json({ error: unavailable }, 502); }
}
