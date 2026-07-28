#!/usr/bin/env node
/**
 * Seed spine_connector_catalog from catalog.yaml
 * Run: npx tsx scripts/seed-connector-catalog.ts
 */

import { readFileSync } from "fs";
import { resolve } from "path";
import { parse } from "yaml";

interface Connector {
  id: string;
  name: string;
  category: string;
  provider: string;
  auth_type: string;
  status: string;
  logo: string;
  description: string;
  documentation_url?: string;
  oauth_callback_url?: string;
  webhook_endpoint?: string;
  webhook_secret_ref?: string;
  supported_entities?: string[];
  capabilities?: string[];
  sync_config?: {
    frequency_options?: string[];
    default_frequency?: string;
    batch_size?: number;
    incremental_sync?: boolean;
    full_sync_days?: number;
  };
  fields?: Array<{
    entity_type: string;
    fields: string[];
  }>;
}

function loadCatalog(): Connector[] {
  const path = resolve("infrastructure/config/connectors/catalog.yaml");
  const content = readFileSync(path, "utf-8");
  const parsed = parse(content);
  const connectors = parsed.connectors;
  if (!connectors) return [];
  return Array.isArray(connectors) ? connectors : Object.values(connectors);
}

function escapeSql(str: string): string {
  return str.replace(/'/g, "''");
}

function toSql(connectors: Connector[]): string {
  const lines: string[] = [];
  lines.push("-- Generated from infrastructure/config/connectors/catalog.yaml");
  lines.push("-- Run against Neon fortress DB: psql \"$FORTRESS_DATABASE_URL\" -f seed-connector-catalog.sql");
  lines.push("");
  lines.push("BEGIN;");
  lines.push("");

  for (const c of connectors) {
    const supportedEntities = JSON.stringify(c.supported_entities || []);
    const capabilities = JSON.stringify(c.capabilities || []);
    const eventTypes = "[]"; // Not in catalog yet

    const cols = [
      "connector_id",
      "key",
      "category",
      "auth_type",
      "supported_entities_jsonb",
      "event_types_jsonb",
      "status",
    ];

    const vals = [
      `'${escapeSql(c.id)}'`,
      `'${escapeSql(c.provider)}'`,
      `'${escapeSql(c.category)}'`,
      `'${escapeSql(c.auth_type)}'`,
      `'${escapeSql(supportedEntities)}'::jsonb`,
      `'${escapeSql(eventTypes)}'::jsonb`,
      `'${escapeSql(c.status)}'`,
    ];

    lines.push(`INSERT INTO spine_connector_catalog (${cols.join(", ")}) VALUES (${vals.join(", ")})`);
    lines.push(`  ON CONFLICT (connector_id) DO UPDATE SET`);
    lines.push(`    key = EXCLUDED.key,`);
    lines.push(`    category = EXCLUDED.category,`);
    lines.push(`    auth_type = EXCLUDED.auth_type,`);
    lines.push(`    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,`);
    lines.push(`    event_types_jsonb = EXCLUDED.event_types_jsonb,`);
    lines.push(`    status = EXCLUDED.status,`);
    lines.push(`    updated_at = now();`);
    lines.push("");
  }

  lines.push("COMMIT;");
  return lines.join("\n");
}

function main() {
  const connectors = loadCatalog();
  console.error(`Loaded ${connectors.length} connectors from catalog`);
  const sql = toSql(connectors);
  console.log(sql);
}

main();