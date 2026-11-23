import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  rejectCrossOrigin,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/** A short-lived Connect session. Tenant and user are verified again by Gateway. */
export async function POST(request: Request) {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return platformFailure(request, crossOrigin);
  const scope = await requirePlatformScope(request, {
    signIn: "Sign in to connect a provider.",
    forbidden: "Your role cannot connect providers.",
  });
  if (!scope.ok) return platformFailure(request, scope.failure);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return platformFailure(request, { status: 400, error: "Invalid request body.", code: "invalid_request" });
  }
  const connectorId =
    body &&
    typeof body === "object" &&
    !Array.isArray(body) &&
    Object.keys(body).length === 1 &&
    "connectorId" in body
      ? body.connectorId
      : null;
  if (typeof connectorId !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(connectorId)) {
    return platformFailure(request, { status: 400, error: "Choose a valid provider.", code: "invalid_provider" });
  }

  if (/^hubspot(?:-marketing)?$/i.test(connectorId)) {
    return platformFailure(request, {
      status: 409,
      error: "Connect HubSpot through your personal connection.",
      code: "personal_connection_required",
    });
  }

  const connection = await openPlatformConnection(request, {
    error: "Gateway is not configured for this deployment.",
    code: "gateway_unconfigured",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);

  try {
    // Tenant and workspace come from the verified actor. Gateway checks membership again.
    const response = await callPlatform(request, scope.value, connection.value, {
      method: "POST",
      path: `/api/v1/managed-connection-intents/providers/${encodeURIComponent(connectorId)}/authorize`,
      body: JSON.stringify({}),
      timeoutMs: 30_000,
      accept: true,
    });
    if (response.status === 409) {
      const conflict = (await response.json().catch(() => null)) as {
        error?: unknown;
        retryAt?: unknown;
      } | null;
      if (conflict?.error === "connection_authorization_in_progress") {
        const retryAt =
          typeof conflict.retryAt === "string" && Number.isFinite(Date.parse(conflict.retryAt))
            ? conflict.retryAt
            : null;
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
      return platformFailure(request, {
        status: 409,
        error: "Your workspace or connection settings changed. Refresh before continuing.",
        code: "connection_settings_changed",
      });
    }
    if (!response.ok) {
      const refused = response.status === 401 || response.status === 403;
      return platformFailure(request, {
        status: refused ? response.status : 502,
        error: refused
          ? "Gateway did not authorize this connection request."
          : "The provider connection service is unavailable.",
        code: refused ? "provider_connection_refused" : "provider_connection_unavailable",
      });
    }
    const payload = (await response.json()) as { token?: unknown; expiresAt?: unknown };
    if (
      typeof payload.token !== "string" ||
      payload.token.length === 0 ||
      typeof payload.expiresAt !== "string" ||
      !(Date.parse(payload.expiresAt) > Date.now())
    ) {
      return platformFailure(request, {
        status: 502,
        error: "The provider connection service returned no session.",
        code: "provider_connection_invalid_response",
      });
    }
    return platformReply(request, { token: payload.token, expiresAt: payload.expiresAt });
  } catch {
    return platformFailure(request, {
      status: 502,
      error: "The provider connection service could not be reached.",
      code: "provider_connection_unreachable",
    });
  }
}
