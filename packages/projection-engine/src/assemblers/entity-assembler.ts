import type { LegacyProjectionRequest, SpineEntity } from "../types";

/**
 * Entity Assembler — Retrieves canonical entities from the Adaptive Spine.
 *
 * The Spine stores entities across multiple substrates:
 * - D1: Relational entities (accounts, contacts, deals, tasks)
 * - KV: Cached entities, sessions
 * - R2: Large documents, attachments
 * - Vector: Embeddings (not directly assembled here)
 *
 * This assembler knows the communication hierarchy:
 * 1. In-process (if same worker)
 * 2. D1/KV/R2/DO direct access
 * 3. Service binding (Pipeline worker)
 * 4. Queue (async)
 * 5. External HTTP (browser/SaaS boundary only)
 */
export class EntityAssembler {
  constructor(private env: any) {}

  async assemble(request: LegacyProjectionRequest): Promise<any[]> {
    const { tenant_id, department, include = {}, options = {} } = request;
    const entityTypes = this.getEntityTypesForDepartment(department);
    const limit = options.entity_limit || 100;

    // For now, read from D1 spine_entities table
    // TODO: When Pipeline service is ready, read via service binding
    if (!this.env.DB) {
      console.warn("[EntityAssembler] D1 binding not available");
      return [];
    }

    try {
      // Build query based on requested entity types
      const placeholders = entityTypes.map(() => "?").join(",");
      const query = `
        SELECT id, entity_type, name, status, metadata, source_tool, source_id, 
               tenant_id, created_at, updated_at
        FROM spine_entities
        WHERE tenant_id = ? AND entity_type IN (${placeholders})
        ORDER BY updated_at DESC
        LIMIT ?
      `;

      const results = await this.env.DB.prepare(query)
        .bind(tenant_id, ...entityTypes, options.entity_limit || 100)
        .all();

      return (results.results || []).map((row: any) => ({
        id: row.id,
        entity_type: row.entity_type,
        name: row.name,
        status: row.status,
        metadata: row.metadata ? JSON.parse(row.metadata) : {},
        source_tool: row.source_tool,
        source_id: row.source_id,
        tenant_id: row.tenant_id,
        created_at: row.created_at,
        updated_at: row.updated_at,
        // Provenance (from metadata or separate table)
        provenance: row.metadata ? JSON.parse(row.metadata).provenance : null,
      }));
    } catch (error) {
      console.error("[EntityAssembler] Failed to assemble entities:", error);
      return [];
    }
  }

  private getEntityTypesForDepartment(department: string): string[] {
    const map: Record<string, string[]> = {
      CUSTOMER_SUCCESS: ["account", "person", "engagement", "task", "signal", "document", "event"],
      SALES: ["account", "person", "deal", "task", "signal", "event", "document"],
      REVOPS: ["account", "deal", "person", "signal", "event", "document", "task"],
      MARKETING: ["account", "person", "campaign", "signal", "event", "document", "task"],
      PRODUCT_ENGINEERING: ["project", "task", "person", "incident", "signal", "document", "event"],
      FINANCE: ["account", "invoice", "person", "signal", "document", "event", "task"],
      SERVICE: ["account", "person", "ticket", "signal", "event", "document", "task"],
      PROCUREMENT: ["vendor", "contract", "person", "signal", "document", "event", "task"],
      BIZOPS: ["account", "person", "project", "task", "signal", "document", "event"],
      PERSONAL: ["person", "task", "document", "event", "note", "signal", "engagement"],
    };
    return map[department] || map.BIZOPS;
  }
}
