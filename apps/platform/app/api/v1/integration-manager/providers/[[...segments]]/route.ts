import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
  type PlatformFailure,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";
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

async function dispatch(request: Request, context: Context) {
  const mutation = request.method === "POST";
  const crossOrigin = mutation ? rejectCrossOrigin(request) : null;
  if (crossOrigin) return platformFailure(request, crossOrigin);
  const scope = await requirePlatformScope(request, {
    signIn: "Sign in to manage your connections.",
    forbidden: "Personal connection access is unavailable.",
  });
  if (!scope.ok) return platformFailure(request, scope.failure);
  const segments = (await context.params).segments ?? [];
  if (
    new URL(request.url).search ||
    (segments.length !== 0 &&
      (segments.length !== 2 ||
        !/^[a-z0-9_-]{1,64}$/.test(segments[0]) ||
        !["status", "disable"].includes(segments[1])))
  )
    return platformFailure(request, { status: 404, error: "Not found.", code: "not_found" });
  if (mutation !== (segments[1] === "disable")) {
    return platformFailure(request, { status: 405, error: "Method not allowed.", code: "method_not_allowed" });
  }
  const invalidRequest: PlatformFailure = { status: 400, error: "Invalid request.", code: "invalid_request" };
  let body: { version: number } | undefined;
  if (mutation) {
    const text = await request.text();
    let value: unknown;
    try {
      value = text.length <= 4096 ? JSON.parse(text) : null;
    } catch {
      return platformFailure(request, invalidRequest);
    }
    const parsed = record(value);
    if (
      !parsed ||
      Object.keys(parsed).length !== 1 ||
      typeof parsed.version !== "number" ||
      !Number.isSafeInteger(parsed.version) ||
      parsed.version < 1
    )
      return platformFailure(request, invalidRequest);
    body = { version: parsed.version };
  }
  const connection = await openPlatformConnection(request, {
    error: "Connection service unavailable.",
    code: "provider_connections_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);
  const response = await callPlatform(request, scope.value, connection.value, {
    method: mutation ? "POST" : "GET",
    path: `/api/v1/managed-connection-intents/providers${segments.length ? `/${segments.join("/")}` : ""}`,
    timeoutMs: 30_000,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const changed = response.status === 409;
    return platformFailure(request, {
      status: [401, 403, 409].includes(response.status) ? response.status : 502,
      error: changed ? "Connection settings changed. Refresh before continuing." : "Your connection could not be confirmed.",
      code: changed ? "connection_settings_changed" : "provider_connection_refused",
    });
  }
  const data = record(await response.json());
  const invalid = () =>
    platformFailure(request, {
      status: 502,
      error: "Connection service returned an invalid response.",
      code: "provider_connection_invalid_response",
    });
  if (!data) return invalid();
  // Rebuild the public shape: no broker identifiers, scopes, tokens or errors.
  if (segments.length === 0) {
    if (!Array.isArray(data.accounts) || data.accounts.length > 200) return invalid();
    const accounts = data.accounts.map(account);
    return accounts.some((item) => item === null) ? invalid() : platformReply(request, { accounts });
  }
  const selected = account(data.account);
  if (segments[1] === "disable") return selected ? platformReply(request, { account: selected }) : invalid();
  if (
    typeof data.state !== "string" ||
    !accountStates.has(data.state) ||
    data.state === "configuration_required" ||
    (data.account !== undefined && !selected)
  )
    return invalid();
  return platformReply(request, { state: data.state, ...(selected ? { account: selected } : {}) });
}

const unreachable = (request: Request) =>
  platformFailure(request, {
    status: 502,
    error: "Connection service could not be reached.",
    code: "provider_connections_unreachable",
  });

export async function GET(request: Request, context: Context) {
  try {
    return await dispatch(request, context);
  } catch {
    return unreachable(request);
  }
}
export async function POST(request: Request, context: Context) {
  try {
    return await dispatch(request, context);
  } catch {
    return unreachable(request);
  }
}
