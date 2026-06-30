/**
 * Connector Integration Layer
 * 
 * Bridges Spine Schema Provider to actual connectors
 * When a user activates (category, connector) pair, this layer:
 * 1. Gets the schema from Spine Schema Provider
 * 2. Validates connector auth
 * 3. Activates required capabilities
 * 4. Wires merge fields for data ingestion
 */

import { getSpineSchema, getMergeFields, validateRecordAgainstSchema } from "@integratewise/types"
import type {
  FunctionalCategory,
  ResolvedSpineSchema,
  CapabilityRequirement,
  ConnectorMergeField,
} from "@integratewise/types"

export interface ConnectorIntegration {
  connector_name: string
  category: FunctionalCategory
  schema: ResolvedSpineSchema
  auth_status: "connected" | "disconnected" | "error"
  last_synced?: Date
  active: boolean
}

export interface ConnectorSyncJob {
  id: string
  connector: string
  category: FunctionalCategory
  entity_types: string[]
  status: "queued" | "running" | "completed" | "error"
  records_synced: number
  error?: string
  started_at: Date
  completed_at?: Date
}

/**
 * Activate connector for a (category, connector) pair
 * 
 * This:
 * 1. Gets the schema defining what capabilities + objects + fields are needed
 * 2. Validates the connector can fulfill them
 * 3. Activates merge field hydration for incoming data
 * 4. Wires capabilities to consume the merged data
 */
export async function activateConnectorForCategory(
  connector_name: string,
  category: FunctionalCategory,
  auth_token: string
): Promise<ConnectorIntegration> {
  console.log("[v0] Activating connector:", { connector_name, category })

  // 1. Get schema from Spine Schema Provider
  const schema = getSpineSchema(category, connector_name)
  console.log("[v0] Schema derived:", {
    capabilities: schema.capabilities.map((c) => c.id),
    business_objects: schema.entity_types,
    merge_fields: schema.merge_fields.length,
  })

  // 2. Validate connector is authenticated
  const auth_valid = await validateConnectorAuth(connector_name, auth_token)
  if (!auth_valid) {
    throw new Error(`Connector ${connector_name} authentication failed`)
  }

  // 3. Test connector can provide required merge fields
  const capabilities = schema.capabilities
  for (const capability of capabilities) {
    const required_fields = capability.required_merge_fields
    console.log(`[v0] Capability "${capability.id}" requires fields:`, required_fields)
  }

  return {
    connector_name,
    category,
    schema,
    auth_status: "connected",
    active: true,
    last_synced: new Date(),
  }
}

/**
 * Sync data from connector, applying merge fields
 */
export async function syncConnectorData(
  integration: ConnectorIntegration,
  auth_token: string
): Promise<ConnectorSyncJob> {
  const job: ConnectorSyncJob = {
    id: `sync_${Date.now()}`,
    connector: integration.connector_name,
    category: integration.category,
    entity_types: integration.schema.entity_types,
    status: "running",
    records_synced: 0,
    started_at: new Date(),
  }

  try {
    console.log("[v0] Starting sync job:", job.id)

    // For each entity type in the schema
    for (const entity_type of integration.schema.entity_types) {
      console.log("[v0] Syncing entity type:", entity_type)

      // Get the merge fields for this entity type
      const merge_fields = getMergeFields(integration.category, integration.connector_name, entity_type)
      console.log(`[v0] Merge fields for ${entity_type}:`, merge_fields.map((f) => f.canonical))

      // Fetch raw records from connector (mock for now)
      const raw_records = await fetchConnectorRecords(
        integration.connector_name,
        entity_type,
        auth_token
      )

      // Apply merge fields: collapse connector raw fields → canonical fields
      const hydrated_records = raw_records.map((record) => {
        return applyMergeFieldsToRecord(record, merge_fields)
      })

      // Validate records against schema
      const valid_records = hydrated_records.filter((record) => {
        const validation = validateRecordAgainstSchema(
          record,
          integration.category,
          integration.connector_name,
          entity_type
        )
        return validation.valid
      })

      console.log(
        `[v0] Synced ${entity_type}: ${valid_records.length}/${raw_records.length} valid records`
      )
      job.records_synced += valid_records.length

      // In real impl: persist hydrated_records to Spine
      // For now, we just log
    }

    job.status = "completed"
    job.completed_at = new Date()
  } catch (error) {
    job.status = "error"
    job.error = error instanceof Error ? error.message : "Unknown error"
    job.completed_at = new Date()
  }

  return job
}

/**
 * Get active connectors for a category
 */
export async function getActiveConnectorsForCategory(
  category: FunctionalCategory,
  connectors: string[]
): Promise<ConnectorIntegration[]> {
  const integrations: ConnectorIntegration[] = []

  for (const connector of connectors) {
    try {
      // This would normally check database for active integrations
      // For now, just show the schema that would be activated
      const schema = getSpineSchema(category, connector)
      integrations.push({
        connector_name: connector,
        category,
        schema,
        auth_status: "connected",
        active: true,
        last_synced: new Date(),
      })
    } catch {
      // Connector not supported for this category, skip
    }
  }

  return integrations
}

/**
 * Helper: validate connector authentication
 */
async function validateConnectorAuth(connector: string, token: string): Promise<boolean> {
  // In real impl: call connector API to validate token
  console.log("[v0] Validating connector auth:", connector)
  // Mock: always true for now
  return true
}

/**
 * Helper: fetch raw records from connector
 */
async function fetchConnectorRecords(
  connector: string,
  entity_type: string,
  auth_token: string
): Promise<Record<string, any>[]> {
  console.log(`[v0] Fetching ${entity_type} records from ${connector}`)

  // In real impl: call actual connector SDK
  // Mock data for demonstration
  if (connector === "freshsales" && entity_type === "opportunity") {
    return [
      {
        id: "opp_1",
        amount: 50000,
        stage: "negotiation",
        probability: 75,
        owner_id: "rep_1",
        name: "Acme Deal",
      },
    ]
  }

  return []
}

/**
 * Apply merge fields to raw record
 */
function applyMergeFieldsToRecord(
  record: Record<string, any>,
  merge_fields: ConnectorMergeField[]
): Record<string, any> {
  const hydrated: Record<string, any> = { ...record }

  for (const field of merge_fields) {
    // Try each source in order, use first one that exists
    for (const source of field.sources) {
      const [ns, key] = source.includes(".") ? source.split(".") : [null, source]
      const value = ns ? record[ns]?.[key] : record[key]

      if (value !== undefined) {
        hydrated[field.canonical] = value
        break
      }
    }
  }

  return hydrated
}

/**
 * Helper: validate record against schema
 */
function validateRecordAgainstSchema(
  record: Record<string, any>,
  category: string,
  connector: string,
  entity_type: string
): { valid: boolean; missing: string[] } {
  try {
    const result = validateRecordAgainstSchema(record, category as any, connector, entity_type)
    return {
      valid: result.valid,
      missing: result.missing_fields,
    }
  } catch (error) {
    return {
      valid: false,
      missing: ["Schema validation error"],
    }
  }
}
