import { MANAGED_CONNECTION_INTENT_PATH } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" } });
function publicReference(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_reference");
  const row = value as Record<string, unknown>;
  if (typeof row.reference !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(row.reference) ||
      typeof row.revision !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(row.revision) ||
      typeof row.label !== "string" || !row.label || row.label.length > 200 ||
      typeof row.portalId !== "string" || !/^[1-9][0-9]{0,19}$/.test(row.portalId)) throw new Error("invalid_reference");
  return { reference: row.reference, revision: row.revision, label: row.label, portalId: row.portalId };
}
async function forward(request: Request) {
  const starting = request.method === "POST";
  if (starting && !isSameOriginMutation(request)) return reply({ error: "Request origin was rejected." }, 403);
  if (new URL(request.url).search) return reply({ error: "Invalid request." }, 400);
  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "Sign in to manage connections." }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") return reply({ error: "A verified workspace session is required." }, 403);
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })) return reply({ error: "Your workspace or session changed. Refresh before continuing." }, 409);
  let body: { reference: string; revision: string } | undefined;
  if (starting) {
    const text = await request.text();
    if (text.length > 1024) return reply({ error: "Invalid connection selection." }, 400);
    const input: unknown = (() => { try { return JSON.parse(text); } catch { return null; } })();
    const item = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : {};
    if (Object.keys(item).length !== 2 || typeof item.reference !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.reference) ||
        typeof item.revision !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(item.revision)) return reply({ error: "Invalid connection selection." }, 400);
    body = { reference: item.reference, revision: item.revision };
  }
  const base = gatewayBase();
  if (!base) return reply({ error: "Existing HubSpot connections are unavailable." }, 503);
  const credential = await getGatewaySessionCredential();
  const authorization = credential ? `Bearer ${credential}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return reply({ error: "Sign in again to continue." }, 401);
  try {
    const response = await fetch(`${base}${MANAGED_CONNECTION_INTENT_PATH}/hubspot/adoption`, {
      method: request.method, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(25_000),
      headers: { authorization, "content-type": "application/json", "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) return reply({ error: response.status === 409
      ? "Your connection settings changed. Refresh before continuing."
      : "The existing connection could not be confirmed for your current role and workspace." }, [401, 403, 409, 503].includes(response.status) ? response.status : 502);
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("invalid_result");
    const record = result as Record<string, unknown>;
    if (!Array.isArray(record.available) || record.available.length > 50) throw new Error("invalid_result");
    const adopted = record.adopted === null ? null : { ...publicReference(record.adopted), state: "authorized" };
    if (record.adopted !== null && (record.adopted as Record<string, unknown>).state !== "authorized") throw new Error("invalid_state");
    return reply({ available: record.available.map(publicReference), adopted }, response.status);
  } catch {
    return reply({ error: "The existing HubSpot connection service could not be reached." }, 502);
  }
}
export const GET = forward;
export const POST = forward;
