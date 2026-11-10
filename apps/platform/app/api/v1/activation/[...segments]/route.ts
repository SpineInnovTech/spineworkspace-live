import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { asRecord, gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";

type Route = { params: Promise<{ segments: string[] }> };
const runId = /^(?:[a-f0-9]{64}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i;
const step = /^(discovery|consent|configuration|binding|hydration|projection|verification)$/;
const headers = { "cache-control": "private, no-store", vary: "Cookie, Authorization" };

function reply(body: unknown, status: number) {
  return Response.json(body, { status, headers });
}

function allowed(method: string, segments: string[]) {
  const [resource, id, action, stepId] = segments;
  if (resource === "sources") return segments.length === 1 && method === "GET";
  if (resource !== "runs") return false;
  if (segments.length === 1) return true;
  if (!runId.test(id)) return false;
  if (segments.length === 2) return method === "GET";
  if (method !== "POST" || !/^[a-f0-9]{64}$/.test(id)) return false;
  if (segments.length === 3) return action === "resume";
  return segments.length === 4 && action === "steps" && step.test(stepId);
}

async function forward(request: Request, route: Route) {
  const { segments } = await route.params;
  const starting = request.method === "POST";
  if (!allowed(request.method, segments) || new URL(request.url).search) {
    return reply({ error: "activation_route_not_found" }, 404);
  }
  if (starting && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);

  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "authentication_required" }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return reply({ error: "activation_forbidden" }, 403);
  }
  if (starting && actor.profile !== "admin") return reply({ error: "activation_forbidden" }, 403);

  const expected = request.headers.get(BOARD_SCOPE_HEADER);
  if (expected !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })) {
    return reply({ error: "activation_workspace_changed" }, 409);
  }

  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return reply({ error: "activation_gateway_unavailable" }, 503);
  const credential = await getGatewaySessionCredential();
  const authorization = credential ? `Bearer ${credential}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return reply({ error: "authentication_required" }, 401);

  try {
    const rawBody = starting ? await request.text() : undefined;
    if (rawBody !== undefined && rawBody.length > 4096) return reply({ error: "activation_invalid" }, 422);
    if (starting && segments.length === 1) {
      const body = JSON.parse(rawBody ?? "");
      if (body?.sourceKind !== "connection") return reply({ error: "activation_invalid" }, 422);
    }
    const response = await fetch(`${base}/api/v1/activation/${segments.join("/")}`, {
      method: request.method,
      headers: {
        authorization, "content-type": "application/json", "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId, "x-user-id": actor.userId,
      },
      body: rawBody,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    const body = asRecord(await response.json().catch(() => null));
    if (!body) return reply({ error: "activation_invalid_response" }, 502);
    const resultWithRun = response.status === 409 && body.run !== undefined;
    if (response.ok || resultWithRun) {
      const run = asRecord(body.run);
      const valid = segments[0] === "sources"
        ? Array.isArray(body.sources)
        : !starting && segments.length === 1
          ? Array.isArray(body.runs) && body.runs.every((item) => asRecord(item)?.workspaceId === actor.workspaceId)
          : run?.workspaceId === actor.workspaceId && typeof run.runId === "string" && runId.test(run.runId) &&
            (segments.length === 1 || run.runId === segments[1]);
      if (!valid) return reply({ error: "activation_invalid_response" }, 502);
    }
    return reply(body, response.status);
  } catch (error) {
    if (error instanceof SyntaxError) return reply({ error: "activation_invalid" }, 422);
    return reply({ error: "activation_gateway_unavailable" }, 503);
  }
}

export async function GET(request: Request, route: Route) {
  return forward(request, route);
}

export async function POST(request: Request, route: Route) {
  return forward(request, route);
}
