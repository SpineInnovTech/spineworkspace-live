import { PERSONAL_HUBSPOT_AUTHORIZATION_PATH } from "@spineworkspace/contracts";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

const STATES = new Set([
  "not_connected",
  "authorized",
  "reauthorization_required",
  "disabled",
  "unavailable",
]);

/** Gateway 409 detail: an open authorization window, with the time it may be retried. */
function authorizationConflict(request: Request, conflict: { error?: unknown; retryAt?: unknown } | null) {
  if (conflict?.error !== "connection_authorization_in_progress") {
    return platformFailure(request, {
      status: 409,
      error: "Your connection settings changed. Refresh and try again.",
      code: "connection_settings_changed",
    });
  }
  const retryAt =
    typeof conflict.retryAt === "string" && Number.isFinite(Date.parse(conflict.retryAt)) ? conflict.retryAt : null;
  return platformReply(
    request,
    {
      error:
        "An authorization window is already open. Complete it, then refresh connection status. If that window was lost, try again after it expires." +
        (retryAt ? ` Retry after ${new Date(retryAt).toUTCString()}.` : ""),
      code: "connection_authorization_in_progress",
      ...(retryAt ? { retryAt } : {}),
    },
    409
  );
}

async function forward(request: Request) {
  const scope = await requirePlatformScope(request, { signIn: "Sign in to manage your HubSpot connection." });
  if (!scope.ok) return platformFailure(request, scope.failure);
  const connection = await openPlatformConnection(request, {
    error: "Personal HubSpot authorization is not configured.",
    code: "personal_hubspot_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);
  const starting = request.method === "POST";
  const unreachable = {
    status: 502,
    error: "The personal connection service could not be reached.",
    code: "personal_hubspot_unreachable",
  };

  try {
    const response = await callPlatform(request, scope.value, connection.value, {
      method: starting ? "POST" : "GET",
      path: PERSONAL_HUBSPOT_AUTHORIZATION_PATH,
      timeoutMs: 10_000,
      ...(starting ? { body: "{}" } : {}),
    });
    if (response.status === 401 || response.status === 403) {
      return platformFailure(request, {
        status: response.status,
        error: "The workspace did not authorize this request.",
        code: "personal_hubspot_refused",
      });
    }
    if (response.status === 503) {
      return platformFailure(request, {
        status: 503,
        error: "Personal HubSpot authorization is unavailable in this environment.",
        code: "personal_hubspot_unavailable",
      });
    }
    if (response.status === 409) {
      return authorizationConflict(request, (await response.json().catch(() => null)) as {
        error?: unknown;
        retryAt?: unknown;
      } | null);
    }
    if (!response.ok) {
      return platformFailure(request, {
        status: 502,
        error: "The personal connection service did not respond.",
        code: "personal_hubspot_unreachable",
      });
    }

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
      return platformReply(request, { token: data.token, expiresAt: data.expiresAt });
    }
    if (!starting && typeof data?.state === "string" && STATES.has(data.state)) {
      return platformReply(request, { state: data.state });
    }
    return platformFailure(request, {
      status: 502,
      error: "The personal connection service returned an invalid response.",
      code: "personal_hubspot_invalid_response",
    });
  } catch {
    return platformFailure(request, unreachable);
  }
}

export async function GET(request: Request) {
  return forward(request);
}

export async function POST(request: Request) {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return platformFailure(request, crossOrigin);
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).length !== 0) {
    return platformFailure(request, { status: 400, error: "Invalid request body.", code: "invalid_request" });
  }
  return forward(request);
}
