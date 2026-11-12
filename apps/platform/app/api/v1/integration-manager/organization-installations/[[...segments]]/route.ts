import { ORGANIZATION_INSTALLATION_PATH, ORGANIZATION_INSTALLATION_PROVIDERS } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import {
  INSTALLATION_ACTIONS,
  INSTALLATION_ERROR_MESSAGES,
  isInstallationId,
  projectInstallation,
} from "@/lib/organization-installations";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

/**
 * Workspace organization installations (Vercel Connect app subjects).
 *
 * GET lists this workspace's installations. POST binds a provider, and
 * POST `/{id}/disable|enable|sync` changes one. The Gateway decides who may
 * do what from the verified session; this route only forwards the verified
 * scope and shows the Console a reduced, validated view.
 */
export const dynamic = "force-dynamic";

type Route = { params: Promise<{ segments?: string[] }> };
const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" } });
/** Only known Gateway codes reach the browser; anything else is reported generically. */
const refuse = (code: string, status: number, fallback: string) => {
  const known = Object.hasOwn(INSTALLATION_ERROR_MESSAGES, code);
  return reply({ error: known ? INSTALLATION_ERROR_MESSAGES[code] : fallback, code: known ? code : "unavailable" }, status);
};

async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const mutation = request.method === "POST";
  const item = segments.length === 2 && isInstallationId(segments[0]) &&
    (INSTALLATION_ACTIONS as readonly string[]).includes(segments[1]);
  if (segments.length > 0 && !(mutation && item)) return refuse("not_found", 404, "Installation route not found.");
  if (new URL(request.url).search) return reply({ error: "Invalid request." }, 400);
  if (mutation && !isSameOriginMutation(request)) return reply({ error: "Request origin was rejected." }, 403);

  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "Sign in to manage organization installations." }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return reply({ error: "A verified workspace session is required." }, 403);
  }
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })) {
    return refuse("integration_workspace_changed", 409, "Your workspace or session changed. Refresh before continuing.");
  }

  let body: string | undefined;
  if (mutation && !item) {
    const text = await request.text();
    if (text.length > 256) return reply({ error: "Invalid installation request." }, 400);
    const input: unknown = (() => { try { return JSON.parse(text); } catch { return null; } })();
    const fields = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : null;
    if (!fields || Object.keys(fields).length !== 1 || typeof fields.providerKey !== "string" ||
        !Object.hasOwn(ORGANIZATION_INSTALLATION_PROVIDERS, fields.providerKey)) {
      return reply({ error: "Invalid installation request." }, 400);
    }
    body = JSON.stringify({ providerKey: fields.providerKey });
  }

  const base = gatewayBase();
  if (!base) return refuse("organization_installations_unavailable", 503, "Organization installations are unavailable.");
  const credential = await getGatewaySessionCredential(request);
  if (!credential) return refuse("product_session_required", 401, "Sign in again to continue.");

  try {
    const response = await fetch(`${base}${ORGANIZATION_INSTALLATION_PATH}${item ? `/${segments[0]}/${segments[1]}` : ""}`, {
      method: request.method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000),
      headers: {
        authorization: `Bearer ${credential}`,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      ...(body ? { body } : {}),
    });
    const result: unknown = await response.json().catch(() => null);
    const record = result && typeof result === "object" && !Array.isArray(result) ? (result as Record<string, unknown>) : null;
    if (!response.ok) {
      const code = typeof record?.error === "string" ? record.error : "";
      const status = [400, 401, 403, 404, 409, 503].includes(response.status) ? response.status : 502;
      return refuse(code, status, "The installation could not be changed for your current role and workspace.");
    }
    if (!record) throw new Error("invalid_result");
    if (!mutation) {
      if (!Array.isArray(record.installations) || record.installations.length > 20) throw new Error("invalid_result");
      return reply({ installations: record.installations.map((row) => projectInstallation(row, actor.userId)) });
    }
    return reply({ installation: projectInstallation(record.installation, actor.userId) }, response.status);
  } catch {
    return refuse("organization_installations_unavailable", 502, "The installation service could not be reached.");
  }
}

export async function GET(request: Request, route: Route) {
  return forward(request, route);
}

export async function POST(request: Request, route: Route) {
  return forward(request, route);
}
