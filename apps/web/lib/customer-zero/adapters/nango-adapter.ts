/**
 * Reference Nango adapter.
 *
 * Nango is plumbing behind the Integration Manager — it handles OAuth token
 * refresh, rate limiting, and retry logic, and provides unified provider
 * schemas. It does NOT decide which integrations to enable, serve frontends, or
 * govern writes.
 *
 * This reference implementation is intentionally transport-agnostic: the actual
 * Nango client (proxy calls, connection creation) is injected via `client`, so
 * the adapter stays unit-testable and free of network/SDK coupling. Wire a real
 * `@nangohq/node` client in at construction in production.
 */

import type {
  AdapterFetchResult,
  IntegrationAdapter,
} from "../adapters"
import type {
  CanonicalModel,
  CanonicalEntityType,
  Integration,
} from "../types"

/** Minimal surface of the Nango client the adapter depends on. */
export interface NangoClient {
  /** Create/attach a connection for a provider using workspace trust. */
  createConnection(input: {
    providerConfigKey: string
    connectionId: string
    identityToken: string
    scopes: string[]
  }): Promise<{ connectionId: string; scopes: string[] }>

  /** Proxy a read against the provider and return raw records. */
  listRecords(input: {
    providerConfigKey: string
    connectionId: string
    model: string
  }): Promise<Array<Record<string, unknown>>>
}

/** Maps a provider + record into the canonical Spine model. */
export type NangoCanonicalizer = (
  provider: string,
  model: string,
  raw: Record<string, unknown>,
) => CanonicalModel | null

/** Which Nango models to pull per provider, and the canonical type they map to. */
const PROVIDER_MODELS: Record<string, Array<{ model: string; entity: CanonicalEntityType }>> = {
  salesforce: [
    { model: "Account", entity: "account" },
    { model: "Contact", entity: "contact" },
    { model: "Case", entity: "case" },
    { model: "Task", entity: "task" },
  ],
  slack: [
    { model: "Channel", entity: "conversation" },
    { model: "Message", entity: "message" },
  ],
}

function defaultCanonicalizer(
  provider: string,
  model: string,
  raw: Record<string, unknown>,
): CanonicalModel | null {
  const entry = PROVIDER_MODELS[provider]?.find((m) => m.model === model)
  if (!entry) return null
  const externalId = String(raw.id ?? raw.Id ?? raw.external_id ?? "")
  if (!externalId) return null

  const resolution_keys: Record<string, string> = { external_id: externalId }
  const email = raw.email ?? raw.Email
  if (typeof email === "string") resolution_keys.email = email.toLowerCase()
  const domain = raw.domain ?? raw.Website
  if (typeof domain === "string") resolution_keys.domain = domain.toLowerCase()

  return {
    entity_type: entry.entity,
    external_id: externalId,
    fields: raw,
    resolution_keys,
  }
}

export class NangoAdapter implements IntegrationAdapter {
  readonly kind = "nango" as const
  private readonly client: NangoClient
  private readonly canonicalize: NangoCanonicalizer

  constructor(client: NangoClient, canonicalize: NangoCanonicalizer = defaultCanonicalizer) {
    this.client = client
    this.canonicalize = canonicalize
  }

  async authorize(input: {
    integration: Integration
    identityToken: string
  }): Promise<{ config: Record<string, unknown>; scopes: string[] }> {
    const providerConfigKey = String(input.integration.provider)
    const connectionId = `${input.integration.workspace_id}-${providerConfigKey}`
    const result = await this.client.createConnection({
      providerConfigKey,
      connectionId,
      identityToken: input.identityToken,
      scopes: input.integration.scopes,
    })
    return {
      config: {
        provider_config_key: providerConfigKey,
        connection_id: result.connectionId,
      },
      scopes: result.scopes,
    }
  }

  async sync(integration: Integration): Promise<AdapterFetchResult> {
    const provider = String(integration.provider)
    const providerConfigKey = String(integration.config.provider_config_key ?? provider)
    const connectionId = String(
      integration.config.connection_id ?? `${integration.workspace_id}-${provider}`,
    )
    const models = PROVIDER_MODELS[provider] ?? []

    const items: AdapterFetchResult["items"] = []
    for (const { model } of models) {
      const records = await this.client.listRecords({
        providerConfigKey,
        connectionId,
        model,
      })
      for (const raw of records) {
        const canonical = this.canonicalize(provider, model, raw)
        if (canonical) items.push({ raw, canonical })
      }
    }
    return { items }
  }
}
