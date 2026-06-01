/**
 * Entity 360 Client for Think Service
 *
 * Fetches the unified Entity 360 view from D1 domain tables when available,
 * with automatic fallback to Supabase REST.
 * Twin ONLY reads through this client — never from scattered sources.
 */

import type { Entity360 } from "@integratewise/types";

interface Entity360ClientConfig {
  supabaseUrl: string;
  supabaseKey: string;
  db?: D1Database;
}

export class Entity360Client {
  private config: Entity360ClientConfig;

  constructor(config: Entity360ClientConfig) {
    this.config = config;
  }

  /**
   * Fetch a single Entity 360
   */
  async get(tenantId: string, spineId: string, _layers?: string[]): Promise<Entity360 | null> {
    if (this.config.db) {
      return this.getFromD1(tenantId, spineId);
    }
    return this.getFromSupabase(tenantId, spineId);
  }

  private async getFromD1(tenantId: string, spineId: string): Promise<Entity360 | null> {
    const db = this.config.db!;
    try {
      // 1. Search in D1 domain tables in parallel
      const tables = ["decide_data", "build_data", "grow_data", "run_data", "cross_data"];
      const queries = tables.map(table => 
        db.prepare(`SELECT * FROM ${table} WHERE id = ? AND tenant_id = ? LIMIT 1`).bind(spineId, tenantId).first<any>()
      );
      const results = await Promise.all(queries);
      
      let foundEntity: any = null;
      let matchedTable = "";
      
      for (let i = 0; i < results.length; i++) {
        if (results[i]) {
          foundEntity = results[i];
          matchedTable = tables[i];
          break;
        }
      }

      if (!foundEntity) return null;

      // Parse data payload
      let rawData: any = {};
      try {
        rawData = typeof foundEntity.data === "string" ? JSON.parse(foundEntity.data) : (foundEntity.data || {});
      } catch {}

      const entityType = foundEntity.type || "unknown";

      // 2. Parallel fetch related layers from D1
      const [signals, context, memories, goals] = await Promise.all([
        this.fetchSignalsD1(db, tenantId, spineId),
        this.fetchContextD1(db, tenantId, spineId),
        this.fetchMemoriesD1(db, tenantId, spineId),
        this.fetchGoalsD1(db, tenantId, spineId),
      ]);

      const updatedAt = foundEntity.updated_at || foundEntity.created_at || new Date().toISOString();
      const ageMs = Date.now() - new Date(updatedAt).getTime();

      return {
        spine_id: spineId,
        tenant_id: tenantId,
        entity_type: entityType,
        display_name: foundEntity.name || rawData.name || rawData.title || rawData.company || "Unnamed",
        truth: {
          data: { ...foundEntity, data: rawData },
          source_table: matchedTable,
          source_schema: "d1",
          updated_at: updatedAt,
          freshness: ageMs < 3600000 ? "live" : ageMs < 86400000 ? "recent" : "stale",
          sources: foundEntity.source_tool ? [foundEntity.source_tool] : [],
        },
        context: {
          recent: context,
          total_count: context.length,
        },
        signals: {
          active: signals,
          summary: this.summarizeSignals(signals),
        },
        memory: {
          recent: memories,
          total_count: memories.length,
        },
        goals: {
          active: goals,
          health: this.computeGoalHealth(goals),
        },
        relationships: { children: [], related: [] },
        meta: {
          assembled_at: new Date().toISOString(),
          hydration_bucket: rawData.hydration_bucket || "B0",
          department: rawData.department || "BIZOPS",
          industry: rawData.industry,
          schema_version: "v1",
          cache_hit: false,
        },
      };
    } catch (err) {
      console.warn("[Entity360Client:D1] Failed to fetch:", err);
      return null;
    }
  }

  private async fetchSignalsD1(db: D1Database, _tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await db.prepare(
        `SELECT * FROM cross_data 
         WHERE type = 'signal' 
         AND status = 'new'
         AND (source_id = ? OR json_extract(data, '$.entity_id') = ?)
         ORDER BY created_at DESC LIMIT 20`
      ).bind(entityId, entityId).all();

      return (res.results || []).map((r: any) => {
        let rawData: any = {};
        try { rawData = typeof r.data === "string" ? JSON.parse(r.data) : (r.data || {}); } catch {}
        return {
          id: r.id,
          type: r.category || "unknown",
          severity: r.severity || "info",
          title: r.name || "Signal",
          description: rawData.description || "",
          evidence: (rawData.key_indicators || []).map((ind: string) => ({
            type: "pattern",
            source: rawData.generated_by || "system",
            description: ind,
          })),
          confidence: rawData.confidence || 0.5,
          created_at: r.created_at,
          generated_by: rawData.generated_by || "pipeline",
        };
      });
    } catch {
      return [];
    }
  }

  private async fetchContextD1(db: D1Database, _tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await db.prepare(
        `SELECT id, type, name as title, status, data, created_at FROM build_data 
         WHERE type = 'document' 
         AND json_extract(data, '$.entity_id') = ?
         ORDER BY created_at DESC LIMIT 10`
      ).bind(entityId).all();

      return (res.results || []).map((r: any) => {
        let rawData: any = {};
        try { rawData = typeof r.data === "string" ? JSON.parse(r.data) : (r.data || {}); } catch {}
        return {
          id: r.id,
          type: r.type,
          title: r.title,
          summary: rawData.summary || "",
          source: rawData.source || "system",
          created_at: r.created_at
        };
      });
    } catch {
      return [];
    }
  }

  private async fetchMemoriesD1(db: D1Database, tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await db.prepare(
        `SELECT id, category as memory_type, content, created_at FROM personal_memory 
         WHERE tenant_id = ? 
         AND (linked_entity_id = ? OR json_extract(tags, '$') LIKE ?)
         ORDER BY created_at DESC LIMIT 15`
      ).bind(tenantId, entityId, `%${entityId}%`).all();

      return (res.results || []).map((r: any) => ({
        id: r.id,
        memory_type: r.memory_type,
        content: r.content,
        confidence: 0.9,
        source: "personal_memory",
        created_at: r.created_at
      }));
    } catch {
      return [];
    }
  }

  private async fetchGoalsD1(db: D1Database, tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await db.prepare(
        `SELECT id, name as title, status, due_date, data FROM decide_data 
         WHERE type = 'okr' 
         AND tenant_id = ?
         AND (committed_to = ? OR json_extract(data, '$.account_id') = ?)
         ORDER BY created_at DESC LIMIT 10`
      ).bind(tenantId, entityId, entityId).all();

      return (res.results || []).map((r: any) => {
        let rawData: any = {};
        try { rawData = typeof r.data === "string" ? JSON.parse(r.data) : (r.data || {}); } catch {}
        return {
          id: r.id,
          title: r.title,
          status: r.status,
          progress: rawData.progress || 0,
          target_date: r.due_date
        };
      });
    } catch {
      return [];
    }
  }

  private async getFromSupabase(tenantId: string, spineId: string): Promise<Entity360 | null> {
    try {
      const params: Record<string, string> = {
        spine_id: `eq.${spineId}`,
        tenant_id: `eq.${tenantId}`,
        select: "*",
        limit: "1",
      };

      const entityRes = await fetch(
        `${this.config.supabaseUrl}/rest/v1/entities?${new URLSearchParams(params)}`,
        {
          headers: {
            apikey: this.config.supabaseKey,
            Authorization: `Bearer ${this.config.supabaseKey}`,
          },
        }
      );

      if (!entityRes.ok) return null;
      const entities = (await entityRes.json()) as any[];
      if (!entities.length) {
        const byId = await fetch(
          `${this.config.supabaseUrl}/rest/v1/entities?id=eq.${spineId}&tenant_id=eq.${tenantId}&select=*&limit=1`,
          {
            headers: {
              apikey: this.config.supabaseKey,
              Authorization: `Bearer ${this.config.supabaseKey}`,
            },
          }
        );
        if (!byId.ok) return null;
        const byIdRows = (await byId.json()) as any[];
        if (!byIdRows.length) return null;
        entities.push(byIdRows[0]);
      }

      const entity = entities[0];
      const entityType = entity.entity_type || "unknown";

      const [signals, context, memories, goals] = await Promise.all([
        this.fetchSignals(tenantId, spineId),
        this.fetchContext(tenantId, spineId),
        this.fetchMemories(tenantId, spineId),
        this.fetchGoals(tenantId, spineId),
      ]);

      const updatedAt = entity.updated_at || entity.created_at || new Date().toISOString();
      const ageMs = Date.now() - new Date(updatedAt).getTime();

      return {
        spine_id: spineId,
        tenant_id: tenantId,
        entity_type: entityType,
        display_name: entity.name || entity.title || entity.company || "Unnamed",
        truth: {
          data: entity,
          source_table: "entities",
          source_schema: "public",
          updated_at: updatedAt,
          freshness: ageMs < 3600000 ? "live" : ageMs < 86400000 ? "recent" : "stale",
          sources: entity.source ? [entity.source] : [],
        },
        context: {
          recent: context,
          total_count: context.length,
        },
        signals: {
          active: signals,
          summary: this.summarizeSignals(signals),
        },
        memory: {
          recent: memories,
          total_count: memories.length,
        },
        goals: {
          active: goals,
          health: this.computeGoalHealth(goals),
        },
        relationships: { children: [], related: [] },
        meta: {
          assembled_at: new Date().toISOString(),
          hydration_bucket: entity.hydration_bucket || "B0",
          department: entity.department || "BIZOPS",
          industry: entity.industry,
          schema_version: "v1",
          cache_hit: false,
        },
      };
    } catch (err) {
      console.warn("[Entity360Client:Supabase] Failed to fetch:", err);
      return null;
    }
  }

  private async fetchSignals(tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await fetch(
        `${this.config.supabaseUrl}/rest/v1/signals?entity_id=eq.${entityId}&tenant_id=eq.${tenantId}&status=eq.active&order=created_at.desc&limit=20`,
        {
          headers: {
            apikey: this.config.supabaseKey,
            Authorization: `Bearer ${this.config.supabaseKey}`,
          },
        }
      );
      if (!res.ok) return [];
      const rows = (await res.json()) as any[];
      return rows.map((r) => ({
        id: r.id,
        type: r.signal_type || "unknown",
        severity: r.severity || "info",
        title: r.title || "Signal",
        description: r.description || "",
        evidence: (r.key_indicators || []).map((ind: string) => ({
          type: "pattern",
          source: r.generated_by || "system",
          description: ind,
        })),
        confidence: r.confidence || 0.5,
        created_at: r.created_at,
        generated_by: r.generated_by || "pipeline",
      }));
    } catch {
      return [];
    }
  }

  private async fetchContext(tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await fetch(
        `${this.config.supabaseUrl}/rest/v1/context_extractions?entity_id=eq.${entityId}&tenant_id=eq.${tenantId}&order=created_at.desc&limit=10&select=id,type,title,summary,source,created_at`,
        {
          headers: {
            apikey: this.config.supabaseKey,
            Authorization: `Bearer ${this.config.supabaseKey}`,
          },
        }
      );
      if (!res.ok) return [];
      return (await res.json()) as any[];
    } catch {
      return [];
    }
  }

  private async fetchMemories(tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await fetch(
        `${this.config.supabaseUrl}/rest/v1/ai_memories?entity_id=eq.${entityId}&tenant_id=eq.${tenantId}&order=created_at.desc&limit=15&select=id,memory_type,content,confidence,source,created_at`,
        {
          headers: {
            apikey: this.config.supabaseKey,
            Authorization: `Bearer ${this.config.supabaseKey}`,
          },
        }
      );
      if (!res.ok) return [];
      return (await res.json()) as any[];
    } catch {
      return [];
    }
  }

  private async fetchGoals(tenantId: string, entityId: string): Promise<any[]> {
    try {
      const res = await fetch(
        `${this.config.supabaseUrl}/rest/v1/goals?or=(entity_id.eq.${entityId},account_id.eq.${entityId})&tenant_id=eq.${tenantId}&order=created_at.desc&limit=10&select=id,title,status,progress,target_date`,
        {
          headers: {
            apikey: this.config.supabaseKey,
            Authorization: `Bearer ${this.config.supabaseKey}`,
          },
        }
      );
      if (!res.ok) return [];
      return (await res.json()) as any[];
    } catch {
      return [];
    }
  }

  private summarizeSignals(signals: any[]) {
    const s = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    for (const sig of signals) {
      if (sig.severity in s) (s as any)[sig.severity]++;
    }
    return s;
  }

  private computeGoalHealth(goals: any[]): "on_track" | "at_risk" | "off_track" | "no_goals" {
    if (!goals.length) return "no_goals";
    const atRisk = goals.filter((g) => g.status === "at_risk").length;
    if (atRisk > goals.length / 2) return "off_track";
    if (atRisk > 0) return "at_risk";
    return "on_track";
  }
}
