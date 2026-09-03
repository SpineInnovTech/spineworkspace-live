import type { LegacyProjectionRequest, SpineEntity } from "../types";
// The mapper lives in types/index.ts; a bare "../types" resolves types.ts, which lacks it,
// and the D1 fallback then silently swallowed the resulting TypeError.
import { mapSpineEntitiesToView } from "../types/index";
import type { CanonicalEntityEnvelope } from "@integratewise/types";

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
  constructor(private env: any = {}) {}

  private static readonly DEPARTMENT_SLUG_MAP: Record<string, string> = {
    'account-success': 'CUSTOMER_SUCCESS',
    'technical-account-success': 'CUSTOMER_SUCCESS',
    'sales': 'SALES',
    'marketing': 'MARKETING',
    'content': 'MARKETING',
    'service': 'SERVICE',
    'support': 'SUPPORT',
    'productengineering': 'PRODUCT_ENGINEERING',
    'businessops': 'BIZOPS',
    'finance-revops': 'FINANCE',
    'founderops': 'FOUNDER',
    'ops': 'OPS',
    'humanresources': 'HUMAN_RESOURCES',
    'legal': 'LEGAL',
    'personal': 'PERSONAL',
  };

  async assemble(request: LegacyProjectionRequest): Promise<any[]> {
    const { tenant_id, department, include = {}, options = {} } = request;
    const entityTypes = this.getEntityTypesForDepartment(department);
    const limit = options.entity_limit || 100;

    // Primary read path: Service binding to Pipeline worker for policy-normalized entities
    if (this.env?.PIPELINE) {
      try {
        const typesParam = entityTypes.join(",");
        const res = await this.env.PIPELINE.fetch(
          `http://internal/v1/spine/entities?type=${encodeURIComponent(typesParam)}&limit=${limit}`,
          {
            headers: {
              "x-tenant-id": tenant_id,
              "cf-worker": "projection-engine",
            },
          }
        );
        if (res.ok) {
          const body: any = await res.json();
          const list = Array.isArray(body) ? body : body.entities || body.data || [];
          if (list.length > 0) {
            // Check if response contains canonical Spine Fabric entities
            const firstItem = list[0];
            if (firstItem.canonical_id && firstItem.entity_type && firstItem.payload) {
              // Canonical Spine Fabric format - use mapping functions
              return mapSpineEntitiesToView(list as CanonicalEntityEnvelope[]);
            }
            
            // Legacy format - map inline (deprecated, will be removed)
            console.warn("[EntityAssembler] Legacy entity format detected, use canonical Spine Fabric format");
            return list.map((item: any) => {
              const meta =
                typeof item.metadata === "string" ? JSON.parse(item.metadata) : item.metadata || {};
              return {
                id: item.id,
                entity_type: item.entity_type || item.type,
                name: item.name,
                status: item.status,
                metadata: meta,
                source_tool: item.source_tool || item.source,
                source_id: item.source_id,
                tenant_id: item.tenant_id || tenant_id,
                created_at: item.created_at,
                updated_at: item.updated_at,
                provenance: item.provenance || (meta?.provenance ?? null),
                // Canonical KPI & Business Context dimensions (§11.1a)
                target_value: item.target_value ?? meta.target_value,
                current_value: item.current_value ?? meta.current_value,
                unit: item.unit ?? meta.unit,
                measured_at: item.measured_at ?? meta.measured_at,
                value: item.value ?? meta.value,
                probability: item.probability ?? meta.probability,
                stage: item.stage ?? meta.stage,
                target_date: item.target_date ?? meta.target_date,
                amount: item.amount ?? meta.amount,
                currency: item.currency ?? meta.currency,
                financial_status: item.financial_status ?? meta.financial_status,
                effective_date: item.effective_date ?? meta.effective_date,
                health_score: item.health_score ?? meta.health_score,
                annual_value: item.annual_value ?? meta.annual_value,
                score: item.score ?? meta.score,
                severity: item.severity ?? meta.severity,
                sla_due_at: item.sla_due_at ?? meta.sla_due_at,
                progress_pct: item.progress_pct ?? meta.progress_pct,
              };
            });
          }
        }
      } catch (pipelineErr) {
        console.warn(
          "[EntityAssembler] Pipeline binding fetch failed, falling back to D1:",
          pipelineErr
        );
      }
    }

    // Secondary read path: Direct D1 spine_entities query fallback
    if (!this.env.DB) {
      console.warn(
        "[EntityAssembler] Neither Pipeline service binding nor D1 DB binding is available"
      );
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
        .bind(tenant_id, ...entityTypes, limit)
        .all();

      // Map D1 rows to canonical Spine Fabric entities
      const canonicalEntities: CanonicalEntityEnvelope[] = (results.results || []).map((row: any) => {
        const meta = row.metadata
          ? typeof row.metadata === "string"
            ? JSON.parse(row.metadata)
            : row.metadata
          : {};
        
        return {
          canonical_id: row.id,
          entity_type: row.entity_type,
          tenant_id: row.tenant_id,
          version: meta.version || 1,
          valid_from: row.created_at,
          valid_until: null,
          payload: meta,
          evidence_refs: meta.evidence_refs || [],
          permissions: meta.permissions || { readers: [], writers: [], deleters: [], capabilities: [] },
          metadata: {
            tags: meta.tags || [],
            labels: meta.labels || {},
            custom: meta.custom || {},
            created_at: row.created_at,
            updated_at: row.updated_at,
            created_by: meta.created_by || 'system',
            updated_by: meta.updated_by || 'system',
          },
        };
      });

      // Use mapping functions to convert to view models
      return mapSpineEntitiesToView(canonicalEntities);
    } catch (error) {
      console.error("[EntityAssembler] Failed to assemble entities from D1:", error);
      return [];
    }
  }

  private normalizeDepartment(department: string): string {
    return EntityAssembler.DEPARTMENT_SLUG_MAP[department.toLowerCase()] || department.toUpperCase();
  }

  private getEntityTypesForDepartment(department: string): string[] {
    const normalized = this.normalizeDepartment(department);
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
    const baseTypes = map[normalized] || map.BIZOPS;
    // Always include Activity (work) for all departments
    return [...new Set([...baseTypes, 'Activity'])];
  }
}
