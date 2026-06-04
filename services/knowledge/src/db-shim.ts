/**
 * Database Shim for Knowledge Service
 *
 * Intercepts Postgres SQL queries and routes:
 * - SELECT queries locally to D1 SQLite edge cache.
 * - INSERT, UPDATE, DELETE writes to Pipeline db-proxy.
 */

export function neonShim(env: any) {
  return async (strings: TemplateStringsArray, ...values: any[]) => {
    // 1. Reconstruct the SQL query with placeholders
    let query = "";
    for (let i = 0; i < strings.length; i++) {
      query += strings[i];
      if (i < values.length) {
        query += `?${i + 1}`;
      }
    }

    const upperQuery = query.trim().toUpperCase();
    const isSelect = upperQuery.startsWith("SELECT");

    // 2. Normalize Postgres syntax to SQLite
    let sql = query
      .replace(/public\./g, "")
      .replace(/memory\./g, "")
      .replace(/::uuid/g, "")
      .replace(/::vector/g, "")
      .replace(/::text\[\]/g, "")
      .replace(/::text/g, "")
      .replace(/::numeric\[\]/g, "")
      .replace(/ILIKE/g, "LIKE")
      .replace(/NOW\(\) - INTERVAL '24 hours'/g, "datetime('now', '-24 hours')")
      .replace(/NOW\(\)/g, "datetime('now')");

    // Map consolidated_memories to org_memory
    if (sql.includes("consolidated_memories")) {
      sql = sql.replace(/consolidated_memories/g, "org_memory");
      sql = sql
        .replace(/consolidation_type/g, "category")
        .replace(/summary/g, "content")
        .replace(/session_count/g, "confidence");
    }

    // Map JSON arrows to direct columns or json_extract
    sql = sql
      .replace(/metadata->>'tenant_id'/g, "tenant_id")
      .replace(/metadata->>'entity_id'/g, "related_entity_ids");

    // If it's a SELECT read query
    if (isSelect) {
      if (!env.DB) {
        throw new Error("D1 database binding 'DB' not configured");
      }

      try {
        const stmt = env.DB.prepare(sql);
        const { results } = await stmt.bind(...values).all();

        // Map columns back to maintain compatibility with legacy code
        const mapped = (results || []).map((row: any) => {
          if (row.category !== undefined && row.content !== undefined) {
            return {
              ...row,
              consolidation_type: row.category,
              summary: row.content,
              session_count: row.confidence ? Math.round(row.confidence * 10) : 0,
              metadata:
                typeof row.metadata === "string" ? JSON.parse(row.metadata) : row.metadata || {},
            };
          }
          if (row.metadata && typeof row.metadata === "string") {
            row.metadata = JSON.parse(row.metadata);
          }
          return row;
        });
        return mapped;
      } catch (err: any) {
        console.error(`[db-shim] D1 query failed: ${sql}\nError: ${err.message}`);
        throw err;
      }
    }

    // If it's a WRITE query (INSERT, UPDATE, DELETE)
    const pipeline = env.PIPELINE;
    if (!pipeline) {
      throw new Error("Pipeline service binding not available for db-proxy writes");
    }

    const queryDbProxy = async (tbl: string, method: string, queryStr?: string, payload?: any) => {
      const response = await pipeline.fetch("http://pipeline/api/v1/db-proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table: tbl, method, query: queryStr, payload }),
      });
      if (!response.ok) {
        throw new Error(`db-proxy write failed: ${response.status} - ${await response.text()}`);
      }
      return response.json();
    };

    if (upperQuery.includes("UPDATE TRIAGE_RESULTS")) {
      const [approval_status, metadataStr, updated_at, id] = values;
      const metadata = typeof metadataStr === "string" ? JSON.parse(metadataStr) : metadataStr;
      return await queryDbProxy("triage_results", "PATCH", `id=eq.${id}`, {
        approval_status,
        metadata,
        updated_at,
      });
    }

    if (
      upperQuery.includes("INSERT INTO CONSOLIDATED_MEMORIES") ||
      upperQuery.includes("INSERT INTO ORG_MEMORY")
    ) {
      const [id, tenant_id, consolidation_type, summary, topic, session_count] = values;
      return await queryDbProxy("memory.org_memory", "POST", undefined, {
        id,
        tenant_id,
        category: consolidation_type,
        content: summary,
        topic,
        confidence: 0.8,
        governance_state: "staging",
      });
    }

    if (
      upperQuery.includes("UPDATE CONSOLIDATED_MEMORIES") ||
      upperQuery.includes("UPDATE ORG_MEMORY")
    ) {
      const [summary, topic, id, tenant_id] = values;
      return await queryDbProxy(
        "memory.org_memory",
        "PATCH",
        `id=eq.${id}&tenant_id=eq.${tenant_id}`,
        {
          content: summary,
          topic,
          updated_at: new Date().toISOString(),
        }
      );
    }

    if (
      upperQuery.includes("DELETE FROM CONSOLIDATED_MEMORIES") ||
      upperQuery.includes("DELETE FROM ORG_MEMORY")
    ) {
      const [id, tenant_id] = values;
      return await queryDbProxy(
        "memory.org_memory",
        "DELETE",
        `id=eq.${id}&tenant_id=eq.${tenant_id}`
      );
    }

    if (upperQuery.includes("UPDATE FILE_VERSIONS")) {
      const [status, id] = values;
      return await queryDbProxy("file_versions", "PATCH", `id=eq.${id}`, {
        status,
        updated_at: new Date().toISOString(),
      });
    }

    throw new Error(`[db-shim] Unsupported write query pattern: ${query}`);
  };
}
