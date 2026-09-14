import {
  createCanonicalRegistry,
  type ToolCapability,
} from "@integratewise/capability";

export interface ToolRegistryEnv {
  INTEGRATION_MANAGEMENT?: Fetcher;
  ENVIRONMENT?: string;
}

export class ToolRegistryUnavailableError extends Error {
  readonly status: number;

  constructor(status = 503) {
    super(`Capability tool registry unavailable (HTTP ${status})`);
    this.name = "ToolRegistryUnavailableError";
    this.status = status;
  }
}

// Static metadata exists only as a deterministic package/unit-test fixture.
// Every deployed environment sets ENVIRONMENT and must bind Integration Management.
const TEST_REGISTRY = createCanonicalRegistry();

export async function listDurableTools(env: ToolRegistryEnv): Promise<readonly ToolCapability[]> {
  if (!env.INTEGRATION_MANAGEMENT) {
    if (!env.ENVIRONMENT || env.ENVIRONMENT === "test") {
      return TEST_REGISTRY.listTools();
    }
    throw new ToolRegistryUnavailableError();
  }

  const response = await env.INTEGRATION_MANAGEMENT.fetch(
    "http://integration-management/api/v1/capability-registry/tools",
  ).catch(() => null);
  if (!response) throw new ToolRegistryUnavailableError(503);
  if (!response.ok) throw new ToolRegistryUnavailableError(response.status);

  const body = (await response.json().catch(() => null)) as
    | { tools?: ToolCapability[] }
    | null;
  if (!body || !Array.isArray(body.tools)) {
    throw new ToolRegistryUnavailableError(502);
  }

  return body.tools;
}

export async function getDurableTool(
  env: ToolRegistryEnv,
  toolCapabilityId: string,
): Promise<ToolCapability | undefined> {
  return (await listDurableTools(env)).find((tool) => tool.id === toolCapabilityId);
}
