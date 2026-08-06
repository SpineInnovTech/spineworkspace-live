/**
 * Workbench read client.
 *
 * Every canonical read goes through the Gateway. No browser call reaches Neon,
 * D1, KV, R2, the credential wall, a provider, Hermes or the internal MCP Pool
 * (Architecture §16.7).
 *
 * There is no mock branch here on purpose. A mock fallback in a read path is
 * how a broken deployment renders as a working one, which OneAuth spec
 * stop-ship #11 forbids in production and the Real-state law forbids in
 * Customer Zero.
 */

import { gatewayClient, type GatewayRequestError } from "../gateway-client";
import {
  isCompatibleContract,
  isWorkspaceDiscoveryResponse,
  WORKSPACE_DISCOVERY_CONTRACT,
  type PlatformResponse,
  type WorkspaceDiscovery,
} from "./contract";

export class WorkbenchContractError extends Error {
  readonly code = "WORKBENCH_CONTRACT_ERROR";
  readonly path: string;

  constructor(path: string, detail: string) {
    super(`Gateway response for ${path} did not match the Workbench contract: ${detail}`);
    this.name = "WorkbenchContractError";
    this.path = path;
  }
}

function isGatewayRequestError(err: unknown): err is GatewayRequestError {
  return (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof (err as GatewayRequestError).status === "number"
  );
}

export interface WorkbenchReadFailure {
  kind: "unauthenticated" | "forbidden" | "unavailable" | "contract" | "unknown";
  message: string;
  retryable: boolean;
}

export function toReadFailure(err: unknown): WorkbenchReadFailure {
  if (err instanceof WorkbenchContractError) {
    return { kind: "contract", message: err.message, retryable: false };
  }
  if (isGatewayRequestError(err)) {
    if (err.status === 401) {
      // The Gateway no longer defaults a missing tenant to Customer Zero, so a
      // 401 here genuinely means no verified principal — not a routing fault.
      return {
        kind: "unauthenticated",
        message: "Your session could not be verified for this workspace.",
        retryable: false,
      };
    }
    if (err.status === 403) {
      return {
        kind: "forbidden",
        message: err.message || "You do not have access to this workspace.",
        retryable: false,
      };
    }
    return {
      kind: "unavailable",
      message: err.message || "The workspace could not be reached.",
      retryable: err.retryable,
    };
  }
  return {
    kind: "unknown",
    message: err instanceof Error ? err.message : "Something went wrong.",
    retryable: false,
  };
}

// ─── Reads ───────────────────────────────────────────────────────────────────

const DISCOVERY_PATH = "/api/v1/workspace/discovery";

/**
 * The first canonical read after sign-in or workspace switch (Architecture
 * §16.7). Navigation, connector counts, capability availability, approval
 * counts and continuity freshness all come from this one call, so the surface
 * cannot disagree with the platform about what the user can do.
 *
 * Returns the whole envelope, not just `data` — `state`, `errors` and
 * `freshness` are what let the shell distinguish "you have nothing" from
 * "we could not find out".
 */
export async function fetchWorkspaceDiscovery(): Promise<
  PlatformResponse<WorkspaceDiscovery>
> {
  const payload = await gatewayClient.get<unknown>(DISCOVERY_PATH);

  if (!isWorkspaceDiscoveryResponse(payload)) {
    throw new WorkbenchContractError(
      DISCOVERY_PATH,
      "envelope or navigation/projections/capabilities missing"
    );
  }

  if (!isCompatibleContract(payload.contractVersion)) {
    throw new WorkbenchContractError(
      DISCOVERY_PATH,
      `contract ${payload.contractVersion} is not compatible with ` +
        `${WORKSPACE_DISCOVERY_CONTRACT}; refusing to guess at the shape`
    );
  }

  return payload;
}
