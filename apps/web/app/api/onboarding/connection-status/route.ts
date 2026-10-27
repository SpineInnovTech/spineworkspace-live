/** Read-only onboarding evidence. An inventory report is not an executed sync. */
import { NextRequest, NextResponse } from "next/server";
import { defaultViewForProjection, safeWorkspacePath } from "@spineworkspace/workbench-config";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { loadProjectionRoute } from "@/lib/projection-route-loader";
import { domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";
import { getCorrelationId } from "@/lib/trace";
import { bearerFromRequestHeaders } from "@/lib/session";

export const dynamic = "force-dynamic";
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  const identity = await readWorkspaceIdentity(request.headers);
  if (!identity.user)
    return NextResponse.json({ error: "membership_unavailable" }, { status: identity.status });
  const profile = identity.user.workProfile;
  if (!identity.user.tenantId || identity.user.needsTenantSelection || !profile)
    return NextResponse.json({ error: "setup_required" }, { status: 409 });
  const requestedNext = request.nextUrl.searchParams.get("next");
  const next = requestedNext && safeWorkspacePath(requestedNext) ? requestedNext : null;
  const projectionId = (next && domainFromWorkspaceEntryPath(next)) || profile.projectionId;
  const viewPath = next?.startsWith("/workspace/work/")
    ? new URL(next, "https://app.test").pathname.split("/").slice(4).join("/") ||
      defaultViewForProjection(projectionId)
    : defaultViewForProjection(projectionId);
  const origin = configuredGatewayOrigin();
  if (!origin)
    return NextResponse.json({ error: "connection_status_unavailable" }, { status: 503 });
  const fetcher = await resolveGatewayFetcher();
  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();
  const read = async (path: string, publicDescriptor = false) => {
    try {
      // Descriptor URLs must be generated on the public origin. A service binding
      // rewrites Host to gateway.internal and would return an unusable MCP URL.
      const response = await (publicDescriptor ? fetch : fetcher)(`${origin}${path}`, {
        headers: publicDescriptor
          ? {}
          : { authorization: bearer, "x-correlation-id": correlationId },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      return response.ok ? record(await response.json()) : null;
    } catch {
      return null;
    }
  };
  const [descriptor, reports, projection] = await Promise.all([
    read("/connectors/chatgpt", true),
    read("/api/v1/integrations/host-estate"),
    loadProjectionRoute({ requestHeaders: request.headers, projectionId, viewPath }).catch(
      () => null
    ),
  ]);
  const connector = record(descriptor?.custom_connector);
  let serverUrl: string | null = null;
  try {
    const url = new URL(String(connector.server_url ?? ""));
    const configured = new URL(origin);
    if (
      url.origin === configured.origin &&
      !url.username &&
      !url.password &&
      (url.protocol === "https:" ||
        (process.env.NODE_ENV !== "production" &&
          ["127.0.0.1", "localhost"].includes(url.hostname)))
    )
      serverUrl = url.href;
  } catch {
    /* Setup unavailable; no invented endpoint. */
  }
  const hosts = Array.isArray(reports?.hosts) ? reports.hosts.map(record) : null;
  const report = hosts?.find(
    (host) =>
      (host.id === "openai-chatgpt" || host.id === "chatgpt") &&
      host.state === "reported" &&
      typeof host.report_id === "string" &&
      typeof host.received_at === "string"
  );
  const count =
    projection?.status === "ready"
      ? Object.values(projection.payload.workbench.entities).reduce<number>(
          (total, rows) => total + (Array.isArray(rows) ? rows.length : 0),
          0
        )
      : null;
  return NextResponse.json(
    {
      host: {
        name: "ChatGPT",
        serverUrl,
        report: report ? "received" : hosts ? "waiting" : "unavailable",
      },
      projection: {
        status:
          projection?.status === "ready"
            ? "ready"
            : projection?.status === "forbidden"
              ? "forbidden"
              : "unavailable",
        records: count,
      },
    },
    { headers: { "cache-control": "no-store" } }
  );
}
