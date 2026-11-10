import { PERSONAL_HUBSPOT_COMPANY_GRANTS_PATH } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

import { isSameOriginMutation } from "@/lib/server/request-origin";
import { gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";

type Route = { params: Promise<{ segments?: string[] }> };
const headers = { "cache-control": "private, no-store", vary: "Cookie, Authorization" };
const reply = (body: unknown, status: number) => Response.json(body, { status, headers });

async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const suffix = segments.join("/");
  const url = new URL(request.url);
  const starting = request.method === "POST";
  const action = starting ? "intake|revoke|prepare|approve" : "resume";
  if (suffix && !new RegExp(`^[a-f0-9-]{36}/(${action})$`).test(suffix)) {
    return reply({ error: "Company grant route not found." }, 404);
  }
  if (starting && !isSameOriginMutation(request)) {
    return reply({ error: "Request origin was rejected." }, 403);
  }

  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "Sign in to manage your HubSpot company grants." }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return reply({ error: "A verified workspace session is required." }, 403);
  }
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })) {
    return reply({ error: "Your workspace or session changed. Refresh before continuing." }, 409);
  }
  const base = gatewayBase();
  if (!base) return reply({ error: "HubSpot company grants are unavailable." }, 503);
  const session = await getGatewaySessionCredential();
  const authorization = session ? `Bearer ${session}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return reply({ error: "Sign in again to continue." }, 401);

  try {
    const body = starting ? await request.text() : undefined;
    if (body && body.length > 4096) return reply({ error: "Company grant request is too large." }, 400);
    const response = await fetch(`${base}${PERSONAL_HUBSPOT_COMPANY_GRANTS_PATH}${suffix ? "/" + suffix : ""}${url.search}`, {
      method: request.method,
      headers: { authorization, "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId, "content-type": "application/json" },
      body, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(28_000),
    });
    return reply(await response.json(), response.status);
  } catch {
    return reply({ error: "The HubSpot company service could not be reached." }, 502);
  }
}

export async function GET(request: Request, route: Route) {
  return forward(request, route);
}

export async function POST(request: Request, route: Route) {
  return forward(request, route);
}
