/**
 * Customer Zero activation orchestrator.
 *
 * Runs the end-to-end flow the GTM motion describes:
 *
 *   1. Workspace + EcosystemConnection   (one trust boundary)
 *   2. Enable integrations               (reuse the trust — no re-auth)
 *   3. Hydrate the Spine                 (syncAll → SpineIngestionSink)
 *
 * Everything after step 1 reuses the single ecosystem trust. The frontends and
 * Twin never appear here — they read from the Spine afterwards.
 */

import {
  IntegrationManager,
  createEcosystemConnection,
} from "./integration-manager"
import { AdapterRouter, type IntegrationAdapter } from "./adapters"
import { CUSTOMER_ZERO_CONFIG, type CustomerZeroConfig } from "./customer-zero.config"
import type {
  ConnectionPolicy,
  EcosystemAuthProvider,
  Integration,
  SpineIngestionRecord,
  SpineIngestionSink,
  Workspace,
  WorkspaceTier,
} from "./types"

export interface ActivationInput {
  /** Stable identity for the workspace owner (e.g. Descope token.sub). */
  ownerId: string
  /** The workspace's identity token (reused by every integration). */
  identityToken: string
  authProvider?: EcosystemAuthProvider
  tier?: WorkspaceTier
  /** Defaults to the Acme Corp Customer Zero config. */
  config?: CustomerZeroConfig
  policyOverride?: Partial<ConnectionPolicy>
}

export interface ActivationDeps {
  /** Adapters keyed by kind (nango/mcp/native). Inject real clients here. */
  adapters: IntegrationAdapter[]
  /** Where canonicalized records are written — the Spine ingestion pipeline. */
  sink: SpineIngestionSink
}

export interface ActivationResult {
  workspace: Workspace
  ecosystemConnectionId: string
  integrations: Array<{ id: string; provider: string; status: Integration["status"] }>
  hydration: { integrationId: string; provider: string; ingested: number; ok: boolean; error?: string }[]
  totalIngested: number
  durationMs: number
}

let wsCounter = 0
function genWorkspaceId(): string {
  wsCounter += 1
  return `iw_workspace_${Date.now().toString(36)}${wsCounter.toString(36)}`
}

/**
 * Run the full activation. Returns a structured result the onboarding UI can
 * render as a progress log ("✓ 247 accounts", "✓ Building your Spine…").
 */
export async function runActivation(
  input: ActivationInput,
  deps: ActivationDeps,
): Promise<ActivationResult> {
  const started = Date.now()
  const config = input.config ?? CUSTOMER_ZERO_CONFIG

  // --- Step 1: Workspace + the ONE EcosystemConnection ---------------------
  const workspaceId = config.workspace.id || genWorkspaceId()
  const connection = createEcosystemConnection({
    workspaceId,
    authProvider: input.authProvider ?? "oauth2",
    identityToken: input.identityToken,
    policy: { ...config.policy, ...input.policyOverride },
  })

  const workspace: Workspace = {
    id: workspaceId,
    slug: config.workspace.slug,
    name: config.workspace.name,
    tier: input.tier ?? "starter",
    ecosystem_connection_id: connection.id,
    created_at: new Date().toISOString(),
  }

  const router = new AdapterRouter(deps.adapters)
  const manager = new IntegrationManager({
    workspace,
    connection,
    router,
    sink: deps.sink,
  })

  // --- Step 2: Enable integrations (reuse the trust; no re-auth) -----------
  const integrations: Integration[] = []
  for (const spec of config.integrations) {
    const integration = await manager.enable(spec)
    integrations.push(integration)
  }

  // --- Step 3: Hydrate the Spine (the only write path) ---------------------
  const hydration = config.spineIngestion.enabled ? await manager.syncAll() : []
  const totalIngested = hydration.reduce((sum, r) => sum + r.ingested, 0)

  const providerById = new Map(integrations.map((i) => [i.id, i.provider]))

  return {
    workspace,
    ecosystemConnectionId: connection.id,
    integrations: manager
      .list()
      .map((i) => ({ id: i.id, provider: String(i.provider), status: i.status })),
    hydration: hydration.map((r) => ({
      integrationId: r.integrationId,
      provider: String(providerById.get(r.integrationId) ?? ""),
      ingested: r.ingested,
      ok: r.ok,
      error: r.error,
    })),
    totalIngested,
    durationMs: Date.now() - started,
  }
}

/**
 * In-memory Spine ingestion sink. Default for dev/tests and the activation demo;
 * swap for the real D1/Entity360 pipeline in production by implementing
 * SpineIngestionSink.
 */
export class InMemorySpineSink implements SpineIngestionSink {
  readonly records: SpineIngestionRecord[] = []

  async ingest(records: SpineIngestionRecord[]): Promise<void> {
    this.records.push(...records)
  }

  countByType(): Record<string, number> {
    const counts: Record<string, number> = {}
    for (const r of this.records) {
      counts[r.entity_type] = (counts[r.entity_type] ?? 0) + 1
    }
    return counts
  }
}
