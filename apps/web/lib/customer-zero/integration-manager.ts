/**
 * Integration Manager — the central hub.
 *
 *   User/Org → EcosystemConnection (one trust) → INTEGRATION MANAGER → Spine → projections
 *
 * Responsibilities:
 *   • Registry   — which integrations exist for a workspace
 *   • Router     — dispatch to the right adapter (Nango / MCP / Native)
 *   • Health     — sync status, error rates, retry state
 *   • Hydration  — pull raw external data and WRITE it to the Spine
 *
 * It is plumbing, not truth. It writes TO the Spine; it never serves frontends,
 * makes decisions, or governs writes.
 */

import { AdapterRouter, resolveAdapterKind, type IntegrationAdapter } from "./adapters"
import type {
  ConnectionPolicy,
  EcosystemConnection,
  Integration,
  IntegrationProvider,
  IntegrationStatus,
  SpineIngestionRecord,
  SpineIngestionSink,
  Workspace,
} from "./types"

let idCounter = 0
function genId(prefix: string): string {
  idCounter += 1
  const rand = Math.random().toString(36).slice(2, 10)
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${rand}`
}

function now(): string {
  return new Date().toISOString()
}

export interface IntegrationManagerContext {
  workspace: Workspace
  connection: EcosystemConnection
  router: AdapterRouter
  sink: SpineIngestionSink
}

export interface EnableIntegrationInput {
  provider: IntegrationProvider
  /**
   * Fine-grained provider scopes THIS integration requests from the adapter
   * (e.g. "read:accounts"). These are how a capability is fulfilled — they are
   * NOT checked 1:1 against the policy.
   */
  scopes: string[]
  /**
   * The coarse policy capability this integration requires (e.g. "read:crm").
   * Validated against ConnectionPolicy.allowed_scopes. Inferred from the
   * provider when omitted.
   */
  capability?: string
  /** Override adapter selection; defaults to resolveAdapterKind(provider). */
  adapter?: Integration["adapter"]
}

/** Coarse policy capability a provider requires by default. */
const PROVIDER_CAPABILITY: Record<string, string> = {
  salesforce: "read:crm",
  hubspot: "read:crm",
  slack: "read:comms",
  notion: "read:docs",
  github: "read:code",
  linear: "read:issues",
}

export function capabilityForProvider(provider: IntegrationProvider): string {
  return PROVIDER_CAPABILITY[String(provider)] ?? "read:crm"
}

export interface SyncResult {
  integrationId: string
  ingested: number
  ok: boolean
  error?: string
}

/**
 * A workspace-scoped Integration Manager. One instance per workspace request
 * context. State (the registry) is intentionally injectable/serializable so it
 * can be backed by D1 in production or held in memory in tests.
 */
export class IntegrationManager {
  private readonly workspace: Workspace
  private readonly connection: EcosystemConnection
  private readonly router: AdapterRouter
  private readonly sink: SpineIngestionSink
  private readonly registry = new Map<string, Integration>()

  constructor(ctx: IntegrationManagerContext, existing: Integration[] = []) {
    this.workspace = ctx.workspace
    this.connection = ctx.connection
    this.router = ctx.router
    this.sink = ctx.sink
    for (const integration of existing) {
      this.registry.set(integration.id, integration)
    }
  }

  // -- Registry -------------------------------------------------------------

  list(): Integration[] {
    return [...this.registry.values()]
  }

  get(integrationId: string): Integration | undefined {
    return this.registry.get(integrationId)
  }

  private get policy(): ConnectionPolicy {
    return this.connection.policy
  }

  // -- Enable (authorize via the ONE trust boundary) ------------------------

  /**
   * Enable an integration under the workspace's existing ecosystem trust. The
   * user does NOT re-authenticate — the stored identity token is reused.
   */
  async enable(input: EnableIntegrationInput): Promise<Integration> {
    if (this.connection.status !== "active") {
      throw new Error(
        `EcosystemConnection ${this.connection.id} is "${this.connection.status}"; enable a workspace connection first.`,
      )
    }

    // The integration's coarse capability must be granted by the connection
    // policy. Fine-grained provider scopes are how that capability is fulfilled
    // and are passed through to the adapter, not policy-checked individually.
    const capability = input.capability ?? capabilityForProvider(input.provider)
    if (!isScopeAllowed(capability, this.policy.allowed_scopes)) {
      throw new Error(
        `Capability "${capability}" (for ${input.provider}) is not permitted by the connection policy`,
      )
    }

    const adapterKind = input.adapter ?? resolveAdapterKind(input.provider)
    const integration: Integration = {
      id: genId("iw_int"),
      workspace_id: this.workspace.id,
      ecosystem_connection_id: this.connection.id,
      provider: input.provider,
      adapter: adapterKind,
      status: "pending",
      config: {},
      scopes: input.scopes,
      health: { status: "pending", error_count: 0, consecutive_failures: 0 },
    }
    this.registry.set(integration.id, integration)

    // Authorize through the adapter, reusing the workspace identity token.
    const adapter = this.router.for(integration)
    const { config, scopes } = await adapter.authorize({
      integration,
      identityToken: this.connection.identity_token,
    })

    const connected: Integration = {
      ...integration,
      config,
      scopes: scopes.length > 0 ? scopes : integration.scopes,
      status: "connected",
      health: { ...integration.health, status: "connected" },
    }
    this.registry.set(connected.id, connected)
    return connected
  }

  // -- Sync (pull + canonicalize + hydrate Spine) ---------------------------

  /** Pull data for one integration, canonicalize, and write it to the Spine. */
  async sync(integrationId: string): Promise<SyncResult> {
    const integration = this.registry.get(integrationId)
    if (!integration) {
      return { integrationId, ingested: 0, ok: false, error: "Unknown integration" }
    }

    const adapter = this.router.for(integration)
    try {
      const { items } = await adapter.sync(integration)
      const ts = now()
      const records: SpineIngestionRecord[] = items.map((item) => ({
        workspace_id: this.workspace.id,
        source_integration_id: integration.id,
        entity_type: item.canonical.entity_type,
        raw_payload: item.raw,
        canonical_model: item.canonical,
        ingested_at: ts,
      }))

      // The ONLY write path: Integration Manager -> Spine ingestion sink.
      await this.sink.ingest(records)

      this.updateHealth(integration.id, {
        status: "connected",
        last_sync_at: ts,
        error_count: integration.health.error_count,
        consecutive_failures: 0,
      })
      this.registry.set(integration.id, {
        ...this.registry.get(integration.id)!,
        last_sync_at: ts,
      })

      return { integrationId, ingested: records.length, ok: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      this.updateHealth(integration.id, {
        status: "error",
        last_error: message,
        error_count: integration.health.error_count + 1,
        consecutive_failures: integration.health.consecutive_failures + 1,
      })
      return { integrationId, ingested: 0, ok: false, error: message }
    }
  }

  /** Sync every connected integration (used on activation hydration). */
  async syncAll(): Promise<SyncResult[]> {
    const results: SyncResult[] = []
    for (const integration of this.registry.values()) {
      if (integration.status === "connected") {
        results.push(await this.sync(integration.id))
      }
    }
    return results
  }

  // -- Write-back (only after Loop A approval) ------------------------------

  /**
   * Execute an approved write back to an external system. Refuses unless the
   * policy allows writes — governance (Loop A) is enforced upstream, this is
   * the final guard.
   */
  async executeApprovedWrite(input: {
    integrationId: string
    action: Record<string, unknown>
  }): Promise<{ ok: boolean; externalId?: string; error?: string }> {
    if (!this.policy.allow_write) {
      return { ok: false, error: "Connection policy is read-only (allow_write=false)" }
    }
    const integration = this.registry.get(input.integrationId)
    if (!integration) return { ok: false, error: "Unknown integration" }

    const adapter = this.router.for(integration)
    if (!adapter.writeBack) {
      return { ok: false, error: `Adapter "${integration.adapter}" has no write-back path` }
    }
    return adapter.writeBack({ integration, action: input.action })
  }

  // -- Health monitor -------------------------------------------------------

  private updateHealth(
    integrationId: string,
    patch: Partial<Integration["health"]> & { status: IntegrationStatus },
  ): void {
    const integration = this.registry.get(integrationId)
    if (!integration) return
    const health = { ...integration.health, ...patch }
    this.registry.set(integrationId, {
      ...integration,
      status: patch.status,
      health,
    })
  }

  healthReport(): Array<{ integrationId: string; provider: string; health: Integration["health"] }> {
    return [...this.registry.values()].map((i) => ({
      integrationId: i.id,
      provider: i.provider,
      health: i.health,
    }))
  }
}

/** Scope matching supports exact and prefix (`read:*`) grants. */
export function isScopeAllowed(scope: string, allowed: string[]): boolean {
  return allowed.some((granted) => {
    if (granted === scope) return true
    if (granted.endsWith(":*")) {
      const prefix = granted.slice(0, -1) // keep the trailing ":"
      return scope.startsWith(prefix)
    }
    return false
  })
}

/**
 * Create the ONE ecosystem connection for a workspace (Customer Zero default
 * policy: read-only, approval-required, 90-day retention).
 */
export function createEcosystemConnection(input: {
  workspaceId: string
  authProvider: EcosystemConnection["auth_provider"]
  identityToken: string
  policy?: Partial<ConnectionPolicy>
}): EcosystemConnection {
  const ts = now()
  return {
    id: genId("iw_eco"),
    workspace_id: input.workspaceId,
    status: "active",
    auth_provider: input.authProvider,
    identity_token: input.identityToken,
    policy: {
      allow_write: false,
      require_approval: true,
      allowed_scopes: ["read:crm", "read:comms", "propose:ai"],
      data_retention_days: 90,
      ...input.policy,
    },
    created_at: ts,
    last_verified: ts,
  }
}
