import "server-only";
import { parseConfigurationLifecycleReply, type ConfigurationReplyKind } from "@spineworkspace/contracts";
import { getGatewaySessionCredential } from "../session";
import { BoardConflictError, BoardNotFoundError, BoardOwnerError, BoardStoreUnavailableError } from "./errors";
import { gatewayBase } from "./upstream";
import type { BoardActor } from "./types";

export async function configurationOwnerRequest<K extends ConfigurationReplyKind>(
  actor: BoardActor, request: Request, suffix: string, kind: K, body?: unknown,
) {
  const base = gatewayBase();
  if (!base) throw new BoardStoreUnavailableError("The workspace configuration owner is not connected to this Console.", "not_configured");
  const credential = actor.via === "session" ? await getGatewaySessionCredential(request) : null;
  if (!credential) throw new BoardOwnerError("Sign in again to read or change workspace configuration.", 401);
  let response: Response;
  try {
    response = await fetch(`${base}/api/v1/configuration-lifecycle${suffix}`, { method: body === undefined ? "GET" : "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${credential}`, "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId }, body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(15_000) });
  } catch { throw new BoardStoreUnavailableError("The workspace configuration owner could not be reached. Retry this read before changing anything.", "unreachable"); }
  if (response.status === 404) throw new BoardNotFoundError("Configuration version or workspace not found.");
  if (response.status === 409) throw new BoardConflictError("Configuration or workspace changed. Refresh the version and impact preview before continuing.");
  if ([400, 401, 403, 413].includes(response.status)) throw new BoardOwnerError(response.status === 400 ? "Only workspace.name and the exact reviewed baseline are supported."
    : response.status === 413 ? "The configuration request is too large." : "Your current session or membership does not permit this operation. Sign in again or ask a workspace owner.", response.status);
  if (!response.ok) throw new BoardStoreUnavailableError("The workspace configuration owner is unavailable. No result has been confirmed.", "unreachable");
  let value: unknown;
  try { value = await response.json(); } catch { throw new BoardStoreUnavailableError("The workspace configuration response could not be verified.", "unreachable"); }
  const data = parseConfigurationLifecycleReply(value, { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId }, kind);
  if (!data) throw new BoardStoreUnavailableError("The workspace configuration response did not match the current workspace.", "unreachable");
  return data;
}
