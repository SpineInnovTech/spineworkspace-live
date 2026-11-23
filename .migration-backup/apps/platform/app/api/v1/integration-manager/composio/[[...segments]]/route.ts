import { NextResponse } from "next/server";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

/**
 * Per-user Composio connections (ADR-2026-11-15-01).
 *
 * Forwards the verified One Auth session to the Gateway's managed-connection
 * intents on the Composio plane and rebuilds a reduced public shape. The only
 * broker artifact that reaches the browser is the HTTPS Connect Link.
 */
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };
const slug = /^[a-z0-9_]{1,64}$/;
const accountStates = new Set([
  "authorized",
  "not_connected",
  "reauthorization_required",
  "disabled",
  "unavailable",
  "configuration_required",
]);
const revocationStates = new Set(["pending", "incomplete", "revoked"]);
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
    !slug.test(item.providerId) ||
    item.broker !== "composio" ||
    typeof item.version !== "number" ||
    !Number.isSafeInteger(item.version) ||
    item.version < 1 ||
    typeof item.enabled !== "boolean" ||
    typeof item.updatedAt !== "string" ||
    !Number.isFinite(Date.parse(item.updatedAt)) ||
    typeof item.state !== "string" ||
    !accountStates.has(item.state) ||
    !(item.revocation === undefined || item.revocation === null || revocationStates.has(String(item.revocation)))
  )
    return null;
  return {
    id: item.id,
    providerId: item.providerId,
    version: item.version,
    enabled: item.enabled,
    updatedAt: item.updatedAt,
    state: item.state,
    revocation: (item.revocation ?? null) as string | null,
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
        !slug.test(segments[0]) ||
        !["status", "authorize", "disable", "revoke"].includes(segments[1])))
  )
    return reply({ error: "Not found." }, 404);
  if (mutation !== (segments[1] === "authorize" || segments[1] === "disable" || segments[1] === "revoke"))
    return reply({ error: "Method not allowed." }, 405);
  let body: Record<string, unknown> | undefined;
  if (mutation) {
    const text = await request.text();
    let value: unknown;
    try {
      value = text.length <= 4096 ? JSON.parse(text || "{}") : null;
    } catch {
      return reply({ error: "Invalid request." }, 400);
    }
    const parsed = record(value);
    if (segments[1] === "authorize") {
      if (!parsed || Object.keys(parsed).length !== 0) return reply({ error: "Invalid request." }, 400);
      body = {};
    } else {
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
  }
  const base = gatewayBase();
  if (!base) return reply({ error: "Connection service unavailable." }, 503);
  const credential = await getGatewaySessionCredential(request);
  const authorization = credential ? `Bearer ${credential}` : null;
  if (!authorization?.startsWith("Bearer "))
    return reply({ error: "Sign in again to continue." }, 401);
  const response = await fetch(
    `${base}/api/v1/managed-connection-intents/composio${segments.length ? `/${segments.join("/")}` : ""}`,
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
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
    }
  );
  if (!response.ok && segments[1] === "revoke") {
    // Spine access closes before Composio is called, so every revoke failure after that point
    // still leaves the app unusable by Spine; only the broker stage is unconfirmed.
    const code = record(await response.json().catch(() => null))?.error;
    const message =
      code === "revocation_unconfirmed"
        ? "Spine can no longer use this app, but its removal at Composio was not confirmed. Try again to finish removing it."
        : code === "revocation_pending" || response.status === 504
          ? "Spine can no longer use this app. Removal at Composio is still running; check again in two minutes."
          : code === "revocation_in_progress"
            ? "A removal for this app is already running. Check again in two minutes."
            : code === "revocation_incomplete"
              ? "A previous removal did not finish. Try removing the app again."
              : response.status === 409
                ? "This app changed since the page loaded. Refresh before continuing."
                : response.status === 503
                  ? "Composio connections are not configured on this platform yet."
                  : "The removal could not be confirmed. Refresh to see the app's current state.";
    return reply({ error: message }, [401, 403, 409, 503, 504].includes(response.status) ? response.status : 502);
  }
  if (!response.ok)
    return reply(
      {
        error:
          response.status === 409
            ? "This app is not connectable right now, or its settings changed. Refresh before continuing."
            : response.status === 503
              ? "Composio connections are not configured on this platform yet."
              : "Your connection could not be confirmed.",
      },
      [401, 403, 409, 503].includes(response.status) ? response.status : 502
    );
  const data = record(await response.json());
  const invalid = () => reply({ error: "Connection service returned an invalid response." }, 502);
  if (!data) return invalid();
  if (segments.length === 0) {
    if (!Array.isArray(data.accounts) || data.accounts.length > 200) return invalid();
    const accounts = data.accounts.map(account);
    return accounts.some((item) => item === null) ? invalid() : reply({ accounts });
  }
  if (segments[1] === "authorize") {
    if (
      typeof data.redirectUrl !== "string" ||
      !data.redirectUrl.startsWith("https://") ||
      typeof data.expiresAt !== "string" ||
      !(Date.parse(data.expiresAt) > Date.now())
    )
      return invalid();
    return reply({ redirectUrl: data.redirectUrl, expiresAt: data.expiresAt });
  }
  const selected = account(data.account);
  if (segments[1] === "disable") return selected ? reply({ account: selected }) : invalid();
  if (segments[1] === "revoke") {
    const revocation = record(data.revocation);
    const report = record(revocation?.report);
    // The whole removal across retries: an account an earlier attempt deleted without a
    // revocation report keeps the provider outcome unconfirmed.
    const whole = record(revocation?.lifecycle);
    const counted = (value: unknown) => (typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null);
    const credentialed = counted(whole?.accountsWithCredentials);
    const reported = counted(whole?.reportedRevoked);
    const unaccounted = counted(whole?.unaccountedAttempts);
    if (
      !selected ||
      data.state !== "revoked" ||
      revocation?.state !== "revoked" ||
      record(report?.broker)?.remaining !== 0 ||
      credentialed === null ||
      reported === null ||
      unaccounted === null
    )
      return invalid();
    // Composio's own report, never independent provider verification. Counts only reach the browser.
    return reply({
      state: "revoked",
      account: selected,
      provider: unaccounted === 0 && credentialed > 0 && reported === credentialed ? "reported_by_composio" : "not_confirmed",
    });
  }
  if (typeof data.state !== "string" || !accountStates.has(data.state)) return invalid();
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
