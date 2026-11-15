export type ConnectedTool = {
  id: string;
  name: string;
  status: "active" | "connected";
  capabilityIds: string[];
};

export type WorkspaceDiscoveryState = "ready" | "partial" | "degraded" | "pending";

export type ConnectedToolsSnapshot = {
  state: WorkspaceDiscoveryState;
  connectedTools: ConnectedTool[];
};

export type WorkspaceDiscoveryLoader = () => Promise<ConnectedToolsSnapshot>;

type DiscoveryClientOptions = {
  gatewayUrl?: string;
  getAccessToken?: () => string | null | undefined | Promise<string | null | undefined>;
  fetcher?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function connectedTool(value: unknown): ConnectedTool {
  if (!isRecord(value)) throw new Error("Discovery returned an invalid connected tool.");

  const { id, name, status, capabilityIds } = value;
  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !name ||
    (status !== "active" && status !== "connected") ||
    !Array.isArray(capabilityIds) ||
    capabilityIds.some((capabilityId) => typeof capabilityId !== "string")
  ) {
    throw new Error("Discovery returned an invalid connected tool.");
  }

  return {
    id,
    name,
    status,
    capabilityIds: [...new Set(capabilityIds as string[])].sort(),
  };
}

export function connectedToolsFromDiscovery(value: unknown): ConnectedTool[] {
  if (!isRecord(value) || value.contractVersion !== "workspace-discovery.v1") {
    throw new Error("Unsupported workspace Discovery response.");
  }
  if (!isRecord(value.data) || !Array.isArray(value.data.connectedTools)) {
    throw new Error("Workspace Discovery did not provide connected tools.");
  }

  return [
    ...new Map(
      value.data.connectedTools.map((candidate) => {
        const tool = connectedTool(candidate);
        return [tool.id, tool] as const;
      })
    ).values(),
  ].sort((left, right) => left.name.localeCompare(right.name));
}

function discoveryState(value: unknown): WorkspaceDiscoveryState {
  if (!isRecord(value)) throw new Error("Workspace Discovery returned an invalid response.");
  const state = value.state;
  if (state === "ready" || state === "partial" || state === "degraded" || state === "pending") {
    return state;
  }
  throw new Error("Workspace Discovery returned an invalid state.");
}

export function createWorkspaceDiscoveryClient({
  gatewayUrl = "",
  getAccessToken,
  fetcher = fetch,
}: DiscoveryClientOptions = {}): WorkspaceDiscoveryLoader {
  const baseUrl = gatewayUrl.replace(/\/+$/, "");
  const endpoint = `${baseUrl}/api/v1/workspace/discovery`;

  return async () => {
    const accessToken = await getAccessToken?.();
    const response = await fetcher(endpoint, {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    });

    if (!response.ok) {
      throw new Error(`Workspace Discovery failed with status ${response.status}.`);
    }

    const value: unknown = await response.json();
    return {
      state: discoveryState(value),
      connectedTools: connectedToolsFromDiscovery(value),
    };
  };
}
