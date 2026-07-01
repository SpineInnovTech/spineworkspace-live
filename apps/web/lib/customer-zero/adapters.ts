/**
 * Integration Adapters — plumbing behind the Integration Manager.
 *
 * Adapters are the ONLY thing that talks to external app APIs. They fetch raw
 * data and normalize it into CanonicalModels. They do not decide which
 * integrations to enable (the Manager does), do not serve frontends (Spine
 * does), and do not govern writes (Loop A does).
 */

import type {
  AdapterKind,
  CanonicalModel,
  Integration,
  IntegrationProvider,
} from "./types"

export interface AdapterFetchResult {
  /** Raw provider payloads, paired with the canonical model each maps to. */
  items: Array<{ raw: unknown; canonical: CanonicalModel }>
}

/**
 * The contract every adapter (Nango / MCP / Native) implements. Kept minimal:
 * authorize (reuse the workspace trust), sync (pull + canonicalize), and an
 * optional write-back path used only after Loop A approval.
 */
export interface IntegrationAdapter {
  readonly kind: AdapterKind

  /**
   * Complete the provider handshake using the workspace's existing ecosystem
   * trust (no separate per-user OAuth). Returns provider-specific connection
   * config to persist on the Integration record.
   */
  authorize(input: {
    integration: Integration
    identityToken: string
  }): Promise<{ config: Record<string, unknown>; scopes: string[] }>

  /** Pull data for the given integration and canonicalize it for the Spine. */
  sync(integration: Integration): Promise<AdapterFetchResult>

  /**
   * Execute an approved write back to the external system. Only ever called
   * after Loop A approval + a policy that allows writes.
   */
  writeBack?(input: {
    integration: Integration
    action: Record<string, unknown>
  }): Promise<{ ok: boolean; externalId?: string; error?: string }>
}

/** Chooses the adapter kind for a provider (Nango vs MCP vs Native). */
export function resolveAdapterKind(provider: IntegrationProvider): AdapterKind {
  switch (provider) {
    // Mature unified APIs with OAuth handled → Nango
    case "salesforce":
    case "slack":
    case "hubspot":
    case "notion":
      return "nango"
    // Tool-calling / AI-native semantics → MCP
    case "github":
    case "linear":
      return "mcp"
    default:
      return "native"
  }
}

/**
 * Registry of concrete adapters, keyed by kind. Concrete implementations
 * (real Nango/MCP clients) are injected at construction so this module stays
 * dependency-free and unit-testable.
 */
export class AdapterRouter {
  private readonly adapters = new Map<AdapterKind, IntegrationAdapter>()

  constructor(adapters: IntegrationAdapter[] = []) {
    for (const adapter of adapters) {
      this.adapters.set(adapter.kind, adapter)
    }
  }

  register(adapter: IntegrationAdapter): void {
    this.adapters.set(adapter.kind, adapter)
  }

  /** Route an integration to its adapter (by the record's declared adapter). */
  for(integration: Integration): IntegrationAdapter {
    const adapter = this.adapters.get(integration.adapter)
    if (!adapter) {
      throw new Error(
        `No adapter registered for kind "${integration.adapter}" (integration ${integration.id})`,
      )
    }
    return adapter
  }

  has(kind: AdapterKind): boolean {
    return this.adapters.has(kind)
  }
}
