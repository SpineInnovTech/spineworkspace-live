import {
  parseRegistryConsole,
  parseRegistryReviewRead,
  registryReviewCommandSchema,
  readRegistryCommand,
  RegistryCommandReadError,
} from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  evidenceScope,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";
import { isSameOriginMutation } from "@/lib/server/request-origin";

export const dynamic = "force-dynamic";

/** Operator registry reviews; Tenants authorizes them against the platform_operators grant. */
async function forward(request: Request, route: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await route.params;
  if (
    new URL(request.url).search ||
    !(path.length === 0 || (path.length === 2 && path[0] === "reviews" && /^[a-f0-9-]{36}$/.test(path[1])))
  )
    return codeFailure(request, 404, "route_not_found");
  if (request.method !== "GET" && !(request.method === "POST" && path.length === 0))
    return codeFailure(request, 405, "method_not_allowed");
  if (request.method === "POST" && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  try {
    const opened = await openCodeStyleCall(
      request,
      { ...CONSOLE_CODES, forbidden: "platform_operator_required", unavailable: "registry_console_unavailable" },
      (scope) => scope.profile === "admin"
    );
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    let command;
    if (request.method === "POST") {
      const parsed = registryReviewCommandSchema.safeParse(await readRegistryCommand(request));
      if (!parsed.success) return codeFailure(request, 400, "invalid_registry_review");
      command = parsed.data;
    }
    const response = await callPlatform(request, scope, connection, {
      method: request.method === "POST" ? "POST" : "GET",
      path: `/api/v1/control-registries${path.length ? `/${path.join("/")}` : ""}`,
      timeoutMs: 15_000,
      ...(command ? { body: JSON.stringify(command) } : {}),
    });
    if (!response.ok)
      return codeFailure(
        request,
        [400, 401, 403, 404, 409, 413].includes(response.status) ? response.status : 503,
        response.status === 409
          ? "registry_snapshot_changed"
          : response.status === 403
            ? "platform_operator_required"
            : "registry_console_unavailable"
      );
    const value: unknown = await response.json();
    if (command) {
      if (
        !value ||
        typeof value !== "object" ||
        !("accepted" in value) ||
        value.accepted !== true ||
        !("reviewId" in value) ||
        typeof value.reviewId !== "string" ||
        !/^pcr_[a-f0-9-]{36}$/.test(value.reviewId) ||
        !("requestKey" in value) ||
        value.requestKey !== command.requestKey
      )
        return codeFailure(request, 503, "registry_response_invalid");
      return platformReply(request, { scope: scopeKey, accepted: true, reviewId: value.reviewId, requestKey: value.requestKey });
    }
    const expected = evidenceScope(scope);
    const data = path.length ? parseRegistryReviewRead(value, expected) : parseRegistryConsole(value, expected);
    if (
      path.length &&
      data &&
      "records" in data &&
      (data.records.length !== 1 || data.records[0].requestKey !== path[1] || data.records[0].actorId !== scope.userId)
    )
      return codeFailure(request, 503, "registry_response_invalid");
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "registry_response_invalid");
  } catch (error) {
    return codeFailure(
      request,
      error instanceof RegistryCommandReadError ? error.status : error instanceof SyntaxError ? 400 : 503,
      error instanceof SyntaxError ? "invalid_registry_review" : "registry_console_unavailable"
    );
  }
}
export const GET = forward;
export const POST = forward;
