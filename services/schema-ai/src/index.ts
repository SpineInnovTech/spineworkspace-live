/**
 * Schema AI — Worker Entry Point
 *
 * Endpoints:
 *   POST /schema/infer        — Infer canonical schema from raw connector data
 *   POST /schema/register     — Register normalized schema into D1
 *   GET  /schema/:tenant      — Get registered schemas for a tenant
 *   POST /schema/drift        — Detect drift between current and new schema
 *   GET  /schema/capabilities — Get registered capabilities for a tenant
 */

import { normalizeSchema } from "./normalizer.js";
import {
  registerSchema,
  getRegisteredSchemas,
  getRegisteredCapabilities,
  getLastSnapshot,
  SCHEMA_REGISTRY_DDL,
} from "./registry.js";
import { detectDrift, isDriftSignificant } from "./drift.js";
import type { Env, SchemaAIRequest, NormalizedSchemaResult } from "./types.js";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname: path, searchParams } = url;

    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: CORS_HEADERS });

    try {
      if (path === "/schema/infer" && request.method === "POST") {
        const body = (await request.json()) as SchemaAIRequest;
        const result = normalizeSchema(body.connectorId, body.rawSchema);
        return json({
          connectorId: body.connectorId,
          tenantId: body.tenantId,
          entityTypes: result.entities,
          capabilities: result.capabilities,
          confidence: result.entities.length
            ? result.entities.reduce((s, e) => s + e.confidence, 0) / result.entities.length
            : 0,
        });
      }

      if (path === "/schema/register" && request.method === "POST") {
        const body = (await request.json()) as SchemaAIRequest;
        const inferred = normalizeSchema(body.connectorId, body.rawSchema);
        const normalized: NormalizedSchemaResult = {
          connectorId: body.connectorId,
          tenantId: body.tenantId,
          entityTypes: inferred.entities,
          capabilities: inferred.capabilities,
          confidence: inferred.entities.length
            ? inferred.entities.reduce((s, e) => s + e.confidence, 0) / inferred.entities.length
            : 0,
        };
        const result = await registerSchema(env.SCHEMA_DB, normalized);
        return json({ ...result, connectorId: body.connectorId });
      }

      const tenantMatch = path.match(/^\/schema\/([^/]+)$/);
      if (tenantMatch && request.method === "GET") {
        const schemas = await getRegisteredSchemas(
          env.SCHEMA_DB,
          tenantMatch[1],
          searchParams.get("connector") ?? undefined
        );
        return json({ tenantId: tenantMatch[1], schemas, count: schemas.length });
      }

      const capsMatch = path.match(/^\/schema\/([^/]+)\/capabilities$/);
      if (capsMatch && request.method === "GET") {
        const capabilities = await getRegisteredCapabilities(
          env.SCHEMA_DB,
          capsMatch[1],
          searchParams.get("connector") ?? undefined
        );
        return json({ tenantId: capsMatch[1], capabilities, count: capabilities.length });
      }

      if (path === "/schema/drift" && request.method === "POST") {
        const body = (await request.json()) as SchemaAIRequest;
        const previousEntities = await getLastSnapshot(
          env.SCHEMA_DB,
          body.tenantId,
          body.connectorId
        );
        if (!previousEntities) return json({ drift: null, message: "No previous schema found" });

        const newInferred = normalizeSchema(body.connectorId, body.rawSchema);
        const previous = {
          connectorId: body.connectorId,
          tenantId: body.tenantId,
          entityTypes: previousEntities,
          timestamp: new Date().toISOString(),
        };
        const current = {
          connectorId: body.connectorId,
          tenantId: body.tenantId,
          entityTypes: newInferred.entities,
          timestamp: new Date().toISOString(),
        };
        const driftReport = detectDrift(previous, current);
        return json({
          drift: driftReport,
          significant: isDriftSignificant(driftReport),
          summary: {
            addedEntities: driftReport.addedEntities.length,
            removedEntities: driftReport.removedEntities.length,
            addedFields: driftReport.addedFields.length,
            removedFields: driftReport.removedFields.length,
            modifiedFields: driftReport.modifiedFields.length,
          },
        });
      }

      if (path === "/health") return json({ status: "ok", service: "schema-ai", version: "1.0.0" });

      if (path === "/")
        return json({
          service: "integratewise-schema-ai",
          version: "1.0.0",
          endpoints: [
            "POST /schema/infer",
            "POST /schema/register",
            "GET /schema/:tenant",
            "GET /schema/:tenant/capabilities",
            "POST /schema/drift",
            "GET /health",
          ],
        });

      return json({ error: "Not found", path }, 404);
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "Internal error" }, 500);
    }
  },

  async scheduled(_event: ScheduledEvent, env: Env): Promise<void> {
    try {
      await env.SCHEMA_DB.exec(SCHEMA_REGISTRY_DDL);
      console.log("[schema-ai] D1 schema initialized");
    } catch (error) {
      console.error("[schema-ai] D1 schema init failed:", error);
    }
  },
};
