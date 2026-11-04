import type { GovernedTransport } from "../transport.js";
import type { SessionResponse, WorkbenchActor } from "../workbench-types.js";

/** One Access session and execution authority, as resolved by the Gateway. */
export function createSessionApi(transport: GovernedTransport) {
  return {
    /** The signed-in user, tenant, and saved work profile. */
    me: () => transport.request<SessionResponse>("/api/v1/auth/me"),
    /** The human actor the Gateway will execute as. Host sessions are refused. */
    actor: () => transport.request<WorkbenchActor>("/api/v1/workbench/actor"),
  };
}
