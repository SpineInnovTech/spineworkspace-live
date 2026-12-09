import generated from "./service-inventory.generated.json";

/**
 * The Service Manager's inventory.
 *
 * `service-inventory.generated.json` is written by `scripts/services/build-service-inventory.mjs` from
 * `services/*​/wrangler.toml`, `config/deployments/deployment-ownership.json` and the MCP registry states. It is
 * configuration: nothing here is a runtime observation. Health, deployed version, logs and metrics need
 * `GET /api/v1/operations/services`, which does not exist yet, so the page states "unverified" instead of guessing.
 */

export interface ServiceBindingCounts {
  total: number;
  service: number;
}

export interface ServiceInventoryEntry {
  id: string;
  worker: string;
  source: string;
  config: string;
  main: string | null;
  runtime: string;
  accountId: string | null;
  workersDev: boolean | null;
  compatibilityDate: string | null;
  environments: string[];
  bindings: ServiceBindingCounts;
  releaseUnit: boolean;
  ownershipNote: string;
  mcpRegistryState: string | null;
  deploymentAuthority: string;
  runtimeVerification: string;
}

export interface ServiceInventoryFile {
  schema: string;
  source: string;
  runtimeVerification: string;
  services: ServiceInventoryEntry[];
}

export const SERVICE_INVENTORY = generated as ServiceInventoryFile;

export interface ServiceInventorySummary {
  total: number;
  releaseUnits: number;
  outsideRelease: number;
  withMcpRegistry: number;
  environments: string[];
}

export function summariseServices(file: ServiceInventoryFile = SERVICE_INVENTORY): ServiceInventorySummary {
  const environments = new Set<string>();
  for (const service of file.services) for (const environment of service.environments) environments.add(environment);
  return {
    total: file.services.length,
    releaseUnits: file.services.filter((service) => service.releaseUnit).length,
    outsideRelease: file.services.filter((service) => !service.releaseUnit).length,
    withMcpRegistry: file.services.filter((service) => service.mcpRegistryState).length,
    environments: [...environments].sort(),
  };
}

/** Every service the page shows, with its environments as one readable line. */
export function serviceRows(file: ServiceInventoryFile = SERVICE_INVENTORY) {
  return file.services.map((service) => ({
    ...service,
    environmentLabel: service.environments.length ? service.environments.join(" · ") : "none declared",
    bindingLabel: `${service.bindings.total} declared${service.bindings.service ? ` · ${service.bindings.service} service` : ""}`,
  }));
}
