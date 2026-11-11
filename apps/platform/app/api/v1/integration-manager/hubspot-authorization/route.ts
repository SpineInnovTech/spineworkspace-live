import { PERSONAL_HUBSPOT_AUTHORIZATION_PATH } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

import { isSameOriginMutation } from "@/lib/server/request-origin";
import { gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };
const STATES = new Set([
  "not_connected",
  "authorized",
  "reauthorization_required",
  "disabled",
  "unavailable",
]);
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: NO_STORE });

async function forward(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) return json({ error: "Sign in to manage your HubSpot connection." }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return json({ error: "A verified workspace session is required." }, 403);
  }
  if (
    request.headers.get(BOARD_SCOPE_HEADER) !==
    boardScopeKey({ ...actor, workspaceId: actor.workspaceId })
  ) {
    return json({ error: "Your workspace or session changed. Refresh before continuing." }, 409);
  }

  const base = gatewayBase();
  if (!base) return json({ error: "Personal HubSpot authorization is not configured." }, 503);
  const session = await getGatewaySessionCredential(request);
  const authorization = session ? `Bearer ${session}` : null;
  if (!authorization?.startsWith("Bearer "))
    return json({ error: "Sign in again to continue." }, 401);
  const starting = request.method === "POST";

  try {
    const response = await fetch(`${base}${PERSONAL_HUBSPOT_AUTHORIZATION_PATH}`, {
      method: request.method,
      headers: {
        authorization,
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
        "content-type": "application/json",
      },
      ...(starting ? { body: "{}" } : {}),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 401 || response.status === 403) {
      return json({ error: "The workspace did not authorize this request." }, response.status);
    }
    if (response.status === 503)
      return json(
        { error: "Personal HubSpot authorization is unavailable in this environment." },
        503
      );
    if (response.status === 409) {
      const conflict = (await response.json().catch(() => null)) as {
        error?: unknown;
        retryAt?: unknown;
      } | null;
      if (conflict?.error === "connection_authorization_in_progress")
        return json(
          {
            error:
              "An authorization window is already open. Complete it, then refresh connection status. If that window was lost, try again after it expires." +
              (typeof conflict.retryAt === "string" && Number.isFinite(Date.parse(conflict.retryAt))
                ? ` Retry after ${new Date(conflict.retryAt).toUTCString()}.`
                : ""),
            ...(typeof conflict.retryAt === "string" &&
            Number.isFinite(Date.parse(conflict.retryAt))
              ? { retryAt: conflict.retryAt }
              : {}),
          },
          409
        );
      return json({ error: "Your connection settings changed. Refresh and try again." }, 409);
    }
    if (!response.ok)
      return json({ error: "The personal connection service did not respond." }, 502);

    const data = (await response.json()) as {
      token?: unknown;
      expiresAt?: unknown;
      state?: unknown;
    } | null;
    if (
      starting &&
      typeof data?.token === "string" &&
      data.token &&
      typeof data.expiresAt === "string" &&
      Date.parse(data.expiresAt) > Date.now()
    ) {
      return json({ token: data.token, expiresAt: data.expiresAt });
    }
    if (!starting && typeof data?.state === "string" && STATES.has(data.state))
      return json({ state: data.state });
    return json({ error: "The personal connection service returned an invalid response." }, 502);
  } catch {
    return json({ error: "The personal connection service could not be reached." }, 502);
  }
}

export async function GET(request: Request) {
  return forward(request);
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return json({ error: "Request origin was rejected." }, 403);
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 0) {
    return json({ error: "Invalid request body." }, 400);
  }
  return forward(request);
}
