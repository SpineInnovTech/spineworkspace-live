import "server-only";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor, type RequestActor } from "@/lib/server/session";

/**
 * The Console's one access path to the platform (ADR-2026-11-12-04, decision 4).
 *
 * A Console route handler holds no platform state and no database access. It verifies who is asking, then
 * forwards to the Gateway, which owns tenant isolation, business logic and persistence. Routes compose the
 * steps they need, in the order their contract requires:
 *
 * 1. `rejectCrossOrigin`: mutations only.
 * 2. `requirePlatformScope`: a verified One Auth session, a workspace, not a guest, and the Board scope the
 *    browser last loaded.
 * 3. `openPlatformConnection`: the Gateway ingress and the session credential.
 * 4. `callPlatform`: the Gateway call, carrying only server-derived scope and a correlation ID.
 * 5. `platformReply` / `platformFailure`: no-store responses that carry the same correlation ID.
 *
 * Each route keeps its own user-facing messages and its own validation of what the Gateway returns.
 */

export const CORRELATION_HEADER = "x-correlation-id";

const RESPONSE_HEADERS = { "cache-control": "private, no-store", vary: "Cookie, Authorization" } as const;
/** Accept a caller's correlation ID only in a log-safe shape; otherwise mint one. */
const CORRELATION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,127}$/;
const PLATFORM_PATH = /^\/api\/v1\/[A-Za-z0-9/_.:%-]*(?:\?[^#\s]*)?$/;
const correlations = new WeakMap<Request, string>();

export type PlatformFailure = { readonly status: number; readonly error: string; readonly code: string };
export type PlatformResult<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly failure: PlatformFailure };

/** The verified caller. Every field comes from the One Auth session, never from the browser. */
export type PlatformScope = {
  readonly tenantId: string;
  readonly workspaceId: string;
  readonly userId: string;
  readonly profile: RequestActor["profile"];
};

export type PlatformConnection = { readonly base: string; readonly authorization: string };

export type PlatformCall = {
  readonly method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** A Gateway path under `/api/v1/`, built from contract constants and validated segments. */
  readonly path: string;
  readonly body?: string;
  readonly timeoutMs: number;
  /** Send `content-type: application/json` (default true). */
  readonly json?: boolean;
  /** Send `accept: application/json` (default false). */
  readonly accept?: boolean;
};

const failed = (status: number, error: string, code: string): { ok: false; failure: PlatformFailure } => ({
  ok: false,
  failure: { status, error, code },
});

/** One correlation ID per incoming request, reused for the Gateway call and the response. */
export function correlationIdFor(request: Request): string {
  const known = correlations.get(request);
  if (known) return known;
  const offered = request.headers.get(CORRELATION_HEADER)?.trim() ?? "";
  const id = CORRELATION_PATTERN.test(offered) ? offered : crypto.randomUUID();
  correlations.set(request, id);
  return id;
}

export function platformReply(request: Request, body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { ...RESPONSE_HEADERS, [CORRELATION_HEADER]: correlationIdFor(request) },
  });
}

/** The standard error body: a message for people and a stable code for programs. */
export function platformFailure(request: Request, failure: PlatformFailure): Response {
  return platformReply(request, { error: failure.error, code: failure.code }, failure.status);
}

export function rejectCrossOrigin(request: Request): PlatformFailure | null {
  return isSameOriginMutation(request)
    ? null
    : { status: 403, error: "Request origin was rejected.", code: "origin_rejected" };
}

export type ScopeMessages = {
  /** 401 when no verified session exists. */
  readonly signIn: string;
  /** 403 for API keys, guests or a session without a workspace. */
  readonly forbidden?: string;
  /** 409 when the browser's Board scope is stale. */
  readonly changed?: string;
};

export async function requirePlatformScope(
  request: Request,
  messages: ScopeMessages
): Promise<PlatformResult<PlatformScope>> {
  const actor = await resolveActor(request);
  if (!actor) return failed(401, messages.signIn, "sign_in_required");
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return failed(403, messages.forbidden ?? "A verified workspace session is required.", "workspace_session_required");
  }
  const scope: PlatformScope = {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    userId: actor.userId,
    profile: actor.profile,
  };
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey(scope)) {
    return failed(
      409,
      messages.changed ?? "Your workspace or session changed. Refresh before continuing.",
      "integration_workspace_changed"
    );
  }
  return { ok: true, value: scope };
}

export async function openPlatformConnection(
  request: Request,
  unavailable: { readonly error: string; readonly code: string }
): Promise<PlatformResult<PlatformConnection>> {
  const base = gatewayBase();
  if (!base) return failed(503, unavailable.error, unavailable.code);
  const credential = await getGatewaySessionCredential(request);
  if (!credential) return failed(401, "Sign in again to continue.", "product_session_required");
  return { ok: true, value: { base, authorization: `Bearer ${credential}` } };
}

/**
 * Call the Gateway as the verified caller. Tenant and workspace are hints the Gateway checks again against
 * the credential; a stale workspace is refused there with 409.
 */
export function callPlatform(
  request: Request,
  scope: PlatformScope,
  connection: PlatformConnection,
  call: PlatformCall
): Promise<Response> {
  if (!PLATFORM_PATH.test(call.path) || call.path.includes("..") || call.path.includes("//")) {
    throw new Error("platform_path_invalid");
  }
  const headers: Record<string, string> = {
    authorization: connection.authorization,
    "x-tenant-id": scope.tenantId,
    "x-expected-workspace-id": scope.workspaceId,
    [CORRELATION_HEADER]: correlationIdFor(request),
  };
  if (call.json !== false) headers["content-type"] = "application/json";
  if (call.accept) headers.accept = "application/json";
  return fetch(`${connection.base}${call.path}`, {
    method: call.method,
    headers,
    ...(call.body !== undefined ? { body: call.body } : {}),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(call.timeoutMs),
  });
}
