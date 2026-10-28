import { NextRequest, NextResponse } from "next/server";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { bearerFromRequestHeaders } from "@/lib/session";
import { GET as connectionStatus } from "../connection-status/route";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
async function handle(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return json({ error: "authentication_required" }, 401);
  const identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user) return json({ error: "membership_unavailable" }, identity.status);
  if (!identity.user.tenantId || identity.user.needsTenantSelection || !identity.user.workProfile)
    return json({ error: "setup_required" }, 409);
  if (request.method === "POST") {
    const body = await request.text();
    if (body.trim() && body.trim() !== "{}")
      return json({ error: "initial_data_fields_not_allowed" }, 400);
  }
  const origin = configuredGatewayOrigin();
  if (!origin) return json({ error: "initial_data_unavailable" }, 503);
  try {
    const response = await (
      await resolveGatewayFetcher()
    )(`${origin}/api/v1/workspace/initial-data`, {
      method: request.method,
      headers: { authorization: bearer, "content-type": "application/json" },
      ...(request.method === "POST" ? { body: "{}" } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = (await response.json()) as Record<string, unknown>;
    if (!response.ok) return json({ error: "initial_data_unavailable" }, response.status);
    // Projection data is the materialization proof; extraction/queue state is separate.
    if (request.method === "GET") {
      const projectionResponse = await connectionStatus(request);
      if (!projectionResponse.ok)
        return json({ error: "projection_unavailable" }, projectionResponse.status);
      const status = (await projectionResponse.json()) as { projection?: unknown };
      return json({
        ...data,
        projection: status.projection || { status: "unavailable", records: null },
      });
    }
    return json(data);
  } catch {
    return json({ error: "initial_data_unavailable" }, 503);
  }
}
export const POST = handle;
export const GET = handle;
