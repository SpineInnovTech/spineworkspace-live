/**
 * Connector Internal Routes
 * Handles: initialize-spine, schema management
 *
 * Post-migration 079: All schema writes go to `tenant_spine_config` (the SSOT).
 * The old `tenant_schema_configs` table was never created in production.
 */

import { Hono } from "hono";
import { z } from "zod";
import type { Env } from "../types";

const app = new Hono<{ Bindings: Env }>();

const InitializeSpineSchema = z.object({
  domain: z.string(),
  industry: z.string().optional(),
  department: z.string().optional(),
  connectors: z.array(
    z.object({
      provider: z.string(),
      entityTypes: z.array(z.string()),
      flowType: z.enum(["A", "B", "C"]),
    })
  ),
});

/**
 * POST /internal/initialize-spine
 *
 * Sets up tenant schema configuration based on selected domain and connectors.
 * Writes to `tenant_spine_config` — the unified schema SSOT.
 *
 * This function:
 * 1. Builds allowed_entity_types from selected connectors
 * 2. Builds connector_configs per-provider
 * 3. Upserts into tenant_spine_config
 * 4. Upserts onboarding state
 */
app.post("/internal/initialize-spine", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  if (!tenantId) {
    return c.json({ error: "Missing tenant ID" }, 400);
  }

  try {
    const body = await c.req.json();
    const data = InitializeSpineSchema.parse(body);

    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(c.env.DATABASE_URL);

    // Build allowed entity types from selected connectors
    const allowedEntityTypes = new Set<string>();
    const connectorConfigs: Record<string, any> = {};
    const connectorNames: string[] = [];

    for (const connector of data.connectors) {
      // Add entity types for this connector
      connector.entityTypes.forEach((type) => allowedEntityTypes.add(type));

      // Store connector config
      connectorConfigs[connector.provider] = {
        entityTypes: connector.entityTypes,
        flowType: connector.flowType,
        enabled: true,
      };

      connectorNames.push(connector.provider);
    }

    // Determine domains from the department/domain
    const domains = [data.domain];

    // Upsert into tenant_spine_config (SSOT)
    await sql`
      INSERT INTO tenant_spine_config (
        tenant_id,
        domains,
        industry,
        schema_version,
        allowed_entity_types,
        connector_configs,
        connected_connectors,
        updated_at
      ) VALUES (
        ${tenantId},
        ${JSON.stringify(domains)},
        ${data.industry || null},
        'v1',
        ${JSON.stringify(Array.from(allowedEntityTypes))},
        ${JSON.stringify(connectorConfigs)},
        ${JSON.stringify(connectorNames)},
        NOW()
      )
      ON CONFLICT (tenant_id) DO UPDATE SET
        domains = EXCLUDED.domains,
        industry = EXCLUDED.industry,
        allowed_entity_types = (
          SELECT array_agg(DISTINCT elem)
          FROM unnest(
            tenant_spine_config.allowed_entity_types || EXCLUDED.allowed_entity_types
          ) AS elem
        ),
        connector_configs = tenant_spine_config.connector_configs || EXCLUDED.connector_configs,
        connected_connectors = (
          SELECT array_agg(DISTINCT elem)
          FROM unnest(
            COALESCE(tenant_spine_config.connected_connectors, '{}') || EXCLUDED.connected_connectors
          ) AS elem
        ),
        updated_at = NOW()
    `;

    // Create or update onboarding state
    await sql`
      INSERT INTO tenant_onboarding_state (
        tenant_id,
        status,
        current_step,
        completed_steps,
        connectors_config,
        created_at
      ) VALUES (
        ${tenantId},
        'in_progress',
        'loader',
        ${JSON.stringify(["identity", "domain", "connectors", "schema"])},
        ${JSON.stringify(data.connectors)},
        NOW()
      )
      ON CONFLICT (tenant_id) DO UPDATE SET
        status = 'in_progress',
        current_step = 'loader',
        completed_steps = tenant_onboarding_state.completed_steps || EXCLUDED.completed_steps,
        connectors_config = EXCLUDED.connectors_config,
        updated_at = NOW()
    `;

    // Return tenant configuration
    const tenantConfig = {
      id: tenantId,
      domain: data.domain,
      allowedEntityTypes: Array.from(allowedEntityTypes),
      connectors: connectorConfigs,
    };

    return c.json({
      success: true,
      config: tenantConfig,
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Connector] Initialize spine error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Failed to initialize spine",
        correlation_id: correlationId,
      },
      500
    );
  }
});

/**
 * GET /internal/schema/:tenantId
 *
 * Get schema configuration for a tenant.
 * Reads from tenant_spine_config (SSOT).
 */
app.get("/internal/schema/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  try {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(c.env.DATABASE_URL);

    const [config] = await sql`
      SELECT * FROM tenant_spine_config
      WHERE tenant_id = ${tenantId}
      LIMIT 1
    `;

    if (!config) {
      return c.json({ error: "Schema config not found" }, 404);
    }

    return c.json({
      config: {
        domains: config.domains,
        industry: config.industry,
        allowedEntityTypes: config.allowed_entity_types,
        connectorConfigs: config.connector_configs,
        depthMatrix: config.depth_matrix_snapshot,
        schemaVersion: config.schema_version,
        connectedConnectors: config.connected_connectors,
      },
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Connector] Get schema error:", error);
    return c.json(
      {
        error: "Failed to get schema",
        correlation_id: correlationId,
      },
      500
    );
  }
});

export default app;
