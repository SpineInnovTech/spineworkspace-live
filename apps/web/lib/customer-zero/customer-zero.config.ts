/**
 * IW-CUSTOMER-ZERO activation config — Acme Corp.
 *
 * Codifies integration-manager.config.yaml as typed data: one workspace, one
 * read-only ecosystem connection, two Nango integrations (Salesforce + Slack),
 * and the Spine ingestion / Twin (Loop A) settings.
 */

import type { ConnectionPolicy } from "./types"
import type { EnableIntegrationInput } from "./integration-manager"

export interface CustomerZeroConfig {
  workspace: { id: string; slug: string; name: string }
  policy: ConnectionPolicy
  integrations: EnableIntegrationInput[]
  spineIngestion: {
    enabled: boolean
    canonicalModels: string[]
    entityResolution: { matchOn: string[]; confidenceThreshold: number }
  }
  twin: {
    loopA: boolean
    loopB: boolean
    proposalTypes: string[]
  }
}

export const CUSTOMER_ZERO_CONFIG: CustomerZeroConfig = {
  workspace: {
    id: "iw_workspace_acme_corp",
    slug: "acme-corp",
    name: "Acme Corp",
  },
  policy: {
    allow_write: false,
    require_approval: true,
    allowed_scopes: ["read:crm", "read:comms", "propose:ai"],
    data_retention_days: 90,
  },
  integrations: [
    {
      provider: "salesforce",
      adapter: "nango",
      scopes: [
        "read:crm",
        "read:accounts",
        "read:contacts",
        "read:cases",
        "read:tasks",
      ],
    },
    {
      provider: "slack",
      adapter: "nango",
      scopes: ["read:comms", "read:channels", "read:messages", "read:threads"],
    },
  ],
  spineIngestion: {
    enabled: true,
    canonicalModels: [
      "account",
      "contact",
      "case",
      "task",
      "conversation",
      "message",
    ],
    entityResolution: {
      matchOn: ["email", "domain", "external_id"],
      confidenceThreshold: 0.85,
    },
  },
  twin: {
    loopA: true,
    loopB: false,
    proposalTypes: [
      "health_score_risk",
      "escalation_detected",
      "renewal_at_risk",
    ],
  },
}
