import { NextResponse } from "next/server";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };
const accountStates = new Set([
  "authorized",
  "not_connected",
  "reauthorization_required",
  "disabled",
  "unavailable",
  "configuration_required",
]);
function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
function account(value: unknown) {
  const item = record(value);
  if (
    !item ||
    typeof item.id !== "string" ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(item.id) ||
    typeof item.providerId !== "string" ||
    !/^[a-z0-9_-]{1,64}$/.test(item.providerId) ||
    typeof item.name !== "string" ||
    item.name.length > 200 ||
    typeof item.version !== "number" ||
    !Number.isSafeInteger(item.version) ||
    item.version < 1 ||
    typeof item.enabled !== "boolean" ||
    typeof item.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(item.updatedAt)) ||
    typeof item.state !== "string" ||
    !accountStates.has(item.state) ||
    item.connectionScope !== "personal" ||
    item.authorizationOnly !== true
  )
    return null;
  return {
    id: item.id,
    providerId: item.providerId,
    name: item.name,
    version: item.version,
    enabled: item.enabled,
    updatedAt: item.updatedAt,
    state: item.state,
    connectionScope: "personal",
    authorizationOnly: true,
  };
}
type Context = { params: Promise<{ segments?: string[] }> };
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers });

async function dispatch(request: Request, context: Context) {
  const mutation = request.method === "POST";
  if (mutation && !isSameOriginMutation(request))
    return reply({ error: "Request origin was rejected." }, 403);
  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "Sign in to manage your connections." }, 401);
  if (actor.via !== "session" || actor.profile === "guest" || !actor.workspaceId)
    return reply({ error: "Personal connection access is unavailable." }, 403);
  if (
    request.headers.get(BOARD_SCOPE_HEADER) !==
    boardScopeKey({ ...actor, workspaceId: actor.workspaceId })
  )
    return reply({ error: "Your workspace or session changed. Refresh before continuing." }, 409);
  const segments = (await context.params).segments ?? [];
  if (
    new URL(request.url).search ||
    (segments.length !== 0 &&
      (segments.length !== 2 ||
        !/^[a-z0-9_-]{1,64}$/.test(segments[0]) ||
        !["status", "disable"].includes(segments[1])))
  )
    return reply({ error: "Not found." }, 404);
  if (mutation !== (segments[1] === "disable")) return reply({ error: "Method not allowed." }, 405);
  let body: { version: number } | undefined;
  if (mutation) {
    const text = await request.text();
    let value: unknown;
    try {
      value = text.length <= 4096 ? JSON.parse(text) : null;
    } catch {
      return reply({ error: "Invalid request." }, 400);
    }
    const parsed = record(value);
    if (
      !parsed ||
      Object.keys(parsed).length !== 1 ||
      typeof parsed.version !== "number" ||
      !Number.isSafeInteger(parsed.version) ||
      parsed.version < 1
    )
      return reply({ error: "Invalid request." }, 400);
    body = { version: parsed.version };
  }
  const base = gatewayBase();
  if (!base) return reply({ error: "Connection service unavailable." }, 503);
  const credential = await getGatewaySessionCredential();
  const authorization = credential ? `Bearer ${credential}` : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer "))
    return reply({ error: "Sign in again to continue." }, 401);
  const response = await fetch(
    `${base}/api/v1/managed-connection-intents/providers${segments.length ? `/${segments.join("/")}` : ""}`,
    {
      method: request.method,
      headers: {
        authorization,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    }
  );
  if (!response.ok)
    return reply(
      {
        error:
          response.status === 409
            ? "Connection settings changed. Refresh before continuing."
            : "Your connection could not be confirmed.",
      },
      [401, 403, 409].includes(response.status) ? response.status : 502
    );
  const data = record(await response.json());
  const invalid = () => reply({ error: "Connection service returned an invalid response." }, 502);
  if (!data) return invalid();
  // Rebuild the public shape: no broker identifiers, scopes, tokens or errors.
  if (segments.length === 0) {
    if (!Array.isArray(data.accounts) || data.accounts.length > 200) return invalid();
    const accounts = data.accounts.map(account);
    return accounts.some((item) => item === null) ? invalid() : reply({ accounts });
  }
  const selected = account(data.account);
  if (segments[1] === "disable") return selected ? reply({ account: selected }) : invalid();
  if (
    typeof data.state !== "string" ||
    !accountStates.has(data.state) ||
    data.state === "configuration_required" ||
    (data.account !== undefined && !selected)
  )
    return invalid();
  return reply({ state: data.state, ...(selected ? { account: selected } : {}) });
}

export async function GET(request: Request, context: Context) {
  try {
    return await dispatch(request, context);
  } catch {
    return reply({ error: "Connection service could not be reached." }, 502);
  }
}
export async function POST(request: Request, context: Context) {
  try {
    return await dispatch(request, context);
  } catch {
    return reply({ error: "Connection service could not be reached." }, 502);
  }
}
