import "server-only";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import {
  CHANGE_AUTHORITY_MESSAGE,
  changeAuthorityRequired,
  getGatewaySessionCredential,
  resolveActor,
  type RequestActor,
} from "@/lib/server/session";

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

export type PlatformFailure = {
  readonly status: number;
  readonly error: string;
  readonly code: string;
  /** Present only when the failure's body must carry a human explanation. */
  readonly message?: string;
};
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

const failed = (
  status: number,
  error: string,
  code: string,
  message?: string
): { ok: false; failure: PlatformFailure } => ({
  ok: false,
  failure: { status, error, code, ...(message ? { message } : {}) },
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
  return platformReply(
    request,
    failure.message
      ? { error: failure.error, code: failure.code, message: failure.message }
      : { error: failure.error, code: failure.code },
    failure.status
  );
}

export function rejectCrossOrigin(request: Request): PlatformFailure | null {
  return isSameOriginMutation(request)
    ? null
    : { status: 403, error: "Request origin was rejected.", code: "origin_rejected" };
}

export type ScopeMessages = {
  /** 401 when no verified session exists. */
  readonly signIn: string;
  /** 403 for API keys, guests, a session without a workspace, or `allow` refusing. */
  readonly forbidden?: string;
  /** 409 when the browser's Board scope is stale. */
  readonly changed?: string;
  /** Stable codes for these failures, where a route's contract already names them. */
  readonly codes?: { readonly signIn?: string; readonly forbidden?: string; readonly changed?: string };
  /** Further authorization over the verified scope, such as an admin-only view. */
  readonly allow?: (scope: PlatformScope) => boolean;
};

export async function requirePlatformScope(
  request: Request,
  messages: ScopeMessages
): Promise<PlatformResult<PlatformScope>> {
  const codes = messages.codes ?? {};
  const actor = await resolveActor(request);
  if (!actor) {
    const blocked =
      typeof changeAuthorityRequired === "function" ? await changeAuthorityRequired(request) : false;
    if (blocked)
      return failed(403, "change_authority_required", "change_authority_required", CHANGE_AUTHORITY_MESSAGE);
    return failed(401, messages.signIn, codes.signIn ?? "sign_in_required");
  }
  const scope: PlatformScope | null =
    actor.via === "session" && actor.workspaceId && actor.profile !== "guest"
      ? { tenantId: actor.tenantId, workspaceId: actor.workspaceId, userId: actor.userId, profile: actor.profile }
      : null;
  if (!scope || (messages.allow && !messages.allow(scope))) {
    return failed(
      403,
      messages.forbidden ?? "A verified workspace session is required.",
      codes.forbidden ?? "workspace_session_required"
    );
  }
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey(scope)) {
    return failed(
      409,
      messages.changed ?? "Your workspace or session changed. Refresh before continuing.",
      codes.changed ?? "integration_workspace_changed"
    );
  }
  return { ok: true, value: scope };
}

/** The Gateway ingress for this deployment; `GATEWAY_URL` is the older binding name. */
export function platformGatewayBase(): string | null {
  return gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "") || null;
}

export async function openPlatformConnection(
  request: Request,
  unavailable: { readonly error: string; readonly code: string },
  sessionRequired: { readonly error: string; readonly code: string } = {
    error: "Sign in again to continue.",
    code: "product_session_required",
  }
): Promise<PlatformResult<PlatformConnection>> {
  const base = platformGatewayBase();
  if (!base) return failed(503, unavailable.error, unavailable.code);
  const credential = await getGatewaySessionCredential(request);
  if (!credential) return failed(401, sessionRequired.error, sessionRequired.code);
  return { ok: true, value: { base, authorization: `Bearer ${credential}` } };
}

/** Failure codes for routes whose `error` field is itself a machine code. */
export type CodeStyle = {
  readonly signIn: string;
  readonly forbidden: string;
  readonly changed: string;
  readonly unavailable: string;
};

export const CONSOLE_CODES = {
  signIn: "authentication_required",
  forbidden: "forbidden",
  changed: "workspace_changed",
} as const;

/** A failure whose message is its code, for routes whose clients read `error` as a code. */
export function codeFailure(request: Request, status: number, code: string): Response {
  return platformFailure(request, { status, error: code, code });
}

/**
 * Scope and connection for a code-style route. The scope key is what the route returns to the
 * browser so it can detect a changed workspace; evidence parsers take `evidenceScope(scope)`.
 */
export async function openCodeStyleCall(
  request: Request,
  codes: CodeStyle,
  allow?: (scope: PlatformScope) => boolean
): Promise<PlatformResult<{ scope: PlatformScope; scopeKey: string; connection: PlatformConnection }>> {
  const scope = await requirePlatformScope(request, {
    signIn: codes.signIn,
    forbidden: codes.forbidden,
    changed: codes.changed,
    codes,
    allow,
  });
  if (!scope.ok) return scope;
  const connection = await openPlatformConnection(
    request,
    { error: codes.unavailable, code: codes.unavailable },
    { error: codes.signIn, code: codes.signIn }
  );
  if (!connection.ok) return connection;
  return { ok: true, value: { scope: scope.value, scopeKey: boardScopeKey(scope.value), connection: connection.value } };
}

/** The scope an evidence contract must match: tenant, workspace and the person asking. */
export function evidenceScope(scope: PlatformScope) {
  return { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.userId };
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
  const pathname = call.path.split("?", 1)[0] ?? "";
  if (!PLATFORM_PATH.test(call.path) || pathname.includes("..") || pathname.includes("//")) {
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
    redirect: "manual",
    signal: AbortSignal.timeout(call.timeoutMs),
  });
}
