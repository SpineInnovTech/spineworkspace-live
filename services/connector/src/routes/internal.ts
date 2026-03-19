/**
 * Connector Internal Routes
 * Handles: initialize-spine, schema management
 */

import { Hono } from 'hono';
import { z } from 'zod';
import type { Env } from '../types';

const app = new Hono<{ Bindings: Env }>();

const InitializeSpineSchema = z.object({
  domain: z.string(),
  industry: z.string().optional(),
  department: z.string().optional(),
  connectors: z.array(z.object({
    provider: z.string(),
    entityTypes: z.array(z.string()),
    flowType: z.enum(['A', 'B', 'C']),
  })),
});

/**
 * POST /internal/initialize-spine
 * 
 * Sets up tenant schema configuration based on selected domain and connectors.
 */
app.post('/internal/initialize-spine', async (c) => {
  const tenantId = c.req.header('x-tenant-id');
  const correlationId = c.req.header('x-correlation-id') || crypto.randomUUID();
  
  if (!tenantId) {
    return c.json({ error: 'Missing tenant ID' }, 400);
  }
  
  try {
    const body = await c.req.json();
    const data = InitializeSpineSchema.parse(body);
    
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(c.env.DATABASE_URL);
    
    // Build allowed entity types from selected connectors
    const allowedEntityTypes = new Set<string>();
    const connectorConfigs: Record<string, any> = {};
    
    for (const connector of data.connectors) {
      // Add entity types for this connector
      connector.entityTypes.forEach(type => allowedEntityTypes.add(type));
      
      // Store connector config
      connectorConfigs[connector.provider] = {
        entityTypes: connector.entityTypes,
        flowType: connector.flowType,
        enabled: true,
      };
    }
    
    // Create or update tenant schema configuration
    await sql`
      INSERT INTO tenant_schema_configs (
        tenant_id,
        domain,
        industry,
        department,
        allowed_entity_types,
        connector_configs,
        depth_matrix,
        updated_at
      ) VALUES (
        ${tenantId},
        ${data.domain},
        ${data.industry || null},
        ${data.department || null},
        ${JSON.stringify(Array.from(allowedEntityTypes))},
        ${JSON.stringify(connectorConfigs)},
        ${JSON.stringify({})},
        NOW()
      )
      ON CONFLICT (tenant_id) DO UPDATE SET
        domain = EXCLUDED.domain,
        industry = EXCLUDED.industry,
        department = EXCLUDED.department,
        allowed_entity_types = tenant_schema_configs.allowed_entity_types || EXCLUDED.allowed_entity_types,
        connector_configs = tenant_schema_configs.connector_configs || EXCLUDED.connector_configs,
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
        ${JSON.stringify(['identity', 'domain', 'connectors', 'schema'])},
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
    console.error('[Connector] Initialize spine error:', error);
    return c.json({
      error: error instanceof Error ? error.message : 'Failed to initialize spine',
      correlation_id: correlationId,
    }, 500);
  }
});

/**
 * GET /internal/schema/:tenantId
 * 
 * Get schema configuration for a tenant.
 */
app.get('/internal/schema/:tenantId', async (c) => {
  const tenantId = c.req.param('tenantId');
  const correlationId = c.req.header('x-correlation-id') || crypto.randomUUID();
  
  try {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(c.env.DATABASE_URL);
    
    const [config] = await sql`
      SELECT * FROM tenant_schema_configs
      WHERE tenant_id = ${tenantId}
      LIMIT 1
    `;
    
    if (!config) {
      return c.json({ error: 'Schema config not found' }, 404);
    }
    
    return c.json({
      config: {
        domain: config.domain,
        industry: config.industry,
        department: config.department,
        allowedEntityTypes: config.allowed_entity_types,
        connectorConfigs: config.connector_configs,
        depthMatrix: config.depth_matrix,
      },
      correlation_id: correlationId,
    });
    
  } catch (error) {
    console.error('[Connector] Get schema error:', error);
    return c.json({
      error: 'Failed to get schema',
      correlation_id: correlationId,
    }, 500);
  }
});

export default app;
