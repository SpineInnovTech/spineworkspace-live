import { CONNECTION_REGISTRY_PATH } from "@spineworkspace/contracts";
import { projectRegistry } from "@/lib/connection-registry";
import {
  callPlatform,
  openPlatformConnection,
  platformFailure,
  platformReply,
  requirePlatformScope,
} from "@/lib/server/platform-api";

/**
 * Read-only view over the Gateway's unified connection registry: every
 * connection this person may see in the current workspace, in both ownership
 * modes, with how each status is known. Credential and delegation references
 * never leave the server.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (new URL(request.url).search) {
    return platformFailure(request, { status: 400, error: "Invalid request.", code: "invalid_request" });
  }
  const scope = await requirePlatformScope(request, { signIn: "Sign in to review connections." });
  if (!scope.ok) return platformFailure(request, scope.failure);
  const connection = await openPlatformConnection(request, {
    error: "The connection registry is unavailable.",
    code: "connection_registry_unavailable",
  });
  if (!connection.ok) return platformFailure(request, connection.failure);

  try {
    const response = await callPlatform(request, scope.value, connection.value, {
      method: "GET",
      path: CONNECTION_REGISTRY_PATH,
      timeoutMs: 20_000,
      json: false,
    });
    if (!response.ok) {
      const changed = response.status === 409;
      return platformFailure(request, {
        status: [401, 403, 409, 503].includes(response.status) ? response.status : 502,
        error: changed
          ? "Your workspace changed. Refresh before continuing."
          : "Connections could not be read for your current role and workspace.",
        code: changed ? "integration_workspace_changed" : "connection_registry_refused",
      });
    }
    return platformReply(request, projectRegistry(await response.json(), scope.value.userId));
  } catch {
    return platformFailure(request, {
      status: 502,
      error: "The connection registry could not be reached.",
      code: "connection_registry_unreachable",
    });
  }
}
