import { MANAGED_CONNECTION_INTENT_PATH } from "@spineworkspace/contracts";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

function publicReference(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_reference");
  const row = value as Record<string, unknown>;
  if (typeof row.reference !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(row.reference) ||
      typeof row.revision !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(row.revision) ||
      typeof row.label !== "string" || !row.label || row.label.length > 200 ||
      typeof row.portalId !== "string" || !/^[1-9][0-9]{0,19}$/.test(row.portalId)) throw new Error("invalid_reference");
  return { reference: row.reference, revision: row.revision, label: row.label, portalId: row.portalId };
}

const invalidSelection = { status: 400, error: "Invalid connection selection.", code: "invalid_request" } as const;

async function forward(request: Request) {
  const starting = request.method === "POST";
  const crossOrigin = starting ? rejectCrossOrigin(request) : null;
  if (crossOrigin) return platformFailure(request, crossOrigin);
  if (new URL(request.url).search) {
    return platformFailure(request, { status: 400, error: "Invalid request.", code: "invalid_request" });
  }
  const scope = await requirePlatformScope(request, { signIn: "Sign in to manage connections." });
  if (!scope.ok) return platformFailure(request, scope.failure);
  let body: { reference: string; revision: string } | undefined;
  if (starting) {
    const text = await request.text();
    if (text.length > 1024) return platformFailure(request, invalidSelection);
    const input: unknown = (() => { try { return JSON.parse(text); } catch { return null; } })();
    const item = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : {};
    if (Object.keys(item).length !== 2 || typeof item.reference !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(item.reference) ||
        typeof item.revision !== "string" || !/^[a-zA-Z0-9_.-]{1,100}$/.test(item.revision)) return platformFailure(request, invalidSelection);
    body = { reference: item.reference, revision: item.revision };
  }
  const connection = await openPlatformConnection(request, {
    error: "Existing HubSpot connections are unavailable.",
    code: "hubspot_adoption_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);
  try {
    const response = await callPlatform(request, scope.value, connection.value, {
      method: starting ? "POST" : "GET",
      path: `${MANAGED_CONNECTION_INTENT_PATH}/hubspot/adoption`,
      timeoutMs: 25_000,
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) {
      const changed = response.status === 409;
      return platformFailure(request, {
        status: [401, 403, 409, 503].includes(response.status) ? response.status : 502,
        error: changed
          ? "Your connection settings changed. Refresh before continuing."
          : "The existing connection could not be confirmed for your current role and workspace.",
        code: changed ? "connection_settings_changed" : "hubspot_adoption_refused",
      });
    }
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || Array.isArray(result)) throw new Error("invalid_result");
    const record = result as Record<string, unknown>;
    if (!Array.isArray(record.available) || record.available.length > 50) throw new Error("invalid_result");
    const adopted = record.adopted === null ? null : { ...publicReference(record.adopted), state: "authorized" };
    if (record.adopted !== null && (record.adopted as Record<string, unknown>).state !== "authorized") throw new Error("invalid_state");
    return platformReply(request, { available: record.available.map(publicReference), adopted }, response.status);
  } catch {
    return platformFailure(request, {
      status: 502,
      error: "The existing HubSpot connection service could not be reached.",
      code: "hubspot_adoption_unreachable",
    });
  }
}
export const GET = forward;
export const POST = forward;
