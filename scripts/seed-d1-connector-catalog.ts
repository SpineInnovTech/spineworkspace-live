#!/usr/bin/env node
/**
 * Seed spine_connector_catalog table in D1 from the YAML catalog.
 * Transitional seed (URL-P2-A) — SSOT: capability-registry + connector D1; not for runtime imports.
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
  logo?: string;
  description?: string;
  documentation_url?: string;
  supported_entities?: string[];
  capabilities?: string[];
  sync_config?: any;
  fields?: any[];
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
  lines.push(
    "-- Run against D1: npx wrangler d1 execute spineworkspace-spine-staging --remote --file=seed-d1.sql"
  );
  lines.push("");

  // Create table if not exists
  lines.push(`
CREATE TABLE IF NOT EXISTS spine_connector_catalog (
  connector_id TEXT PRIMARY KEY,
  key TEXT UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  provider TEXT NOT NULL,
  auth_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available',
  logo_url TEXT,
  description TEXT,
  documentation_url TEXT,
  supported_entities_jsonb TEXT,
  event_types_jsonb TEXT DEFAULT '[]',
  capabilities_jsonb TEXT,
  sync_config_jsonb TEXT,
  fields_jsonb TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`);

  for (const c of connectors) {
    const supportedEntities = JSON.stringify(c.supported_entities || []);
    const capabilities = JSON.stringify(c.capabilities || []);
    const syncConfig = JSON.stringify(c.sync_config || {});
    const fields = JSON.stringify(c.fields || []);

    // key = provider, but must be unique — suffix duplicates with connector_id
    const providerCount = connectors.filter((x) => x.provider === c.provider).length;
    const key = providerCount > 1 ? `${c.provider}:${c.id}` : c.provider;

    const cols = [
      "connector_id",
      "key",
      "name",
      "category",
      "provider",
      "auth_type",
      "status",
      "logo_url",
      "description",
      "documentation_url",
      "supported_entities_jsonb",
      "event_types_jsonb",
      "capabilities_jsonb",
      "sync_config_jsonb",
      "fields_jsonb",
    ];
    const vals = [
      `'${escapeSql(c.id)}'`,
      `'${escapeSql(key)}'`,
      `'${escapeSql(c.name)}'`,
      `'${escapeSql(c.category)}'`,
      `'${escapeSql(c.provider)}'`,
      `'${escapeSql(c.auth_type)}'`,
      `'${escapeSql(c.status || "available")}'`,
      `'${escapeSql(c.logo || "")}'`,
      `'${escapeSql(c.description || "")}'`,
      `'${escapeSql(c.documentation_url || "")}'`,
      `'${escapeSql(supportedEntities)}'`,
      `'[]'`,
      `'${escapeSql(capabilities)}'`,
      `'${escapeSql(syncConfig)}'`,
      `'${escapeSql(fields)}'`,
    ];

    lines.push(
      `INSERT INTO spine_connector_catalog (${cols.join(", ")}) VALUES (${vals.join(", ")})`
    );
    lines.push(`  ON CONFLICT (connector_id) DO UPDATE SET`);
    lines.push(`    key = EXCLUDED.key,`);
    lines.push(`    name = EXCLUDED.name,`);
    lines.push(`    category = EXCLUDED.category,`);
    lines.push(`    provider = EXCLUDED.provider,`);
    lines.push(`    auth_type = EXCLUDED.auth_type,`);
    lines.push(`    status = EXCLUDED.status,`);
    lines.push(`    logo_url = EXCLUDED.logo_url,`);
    lines.push(`    description = EXCLUDED.description,`);
    lines.push(`    documentation_url = EXCLUDED.documentation_url,`);
    lines.push(`    supported_entities_jsonb = EXCLUDED.supported_entities_jsonb,`);
    lines.push(`    event_types_jsonb = EXCLUDED.event_types_jsonb,`);
    lines.push(`    capabilities_jsonb = EXCLUDED.capabilities_jsonb,`);
    lines.push(`    sync_config_jsonb = EXCLUDED.sync_config_jsonb,`);
    lines.push(`    fields_jsonb = EXCLUDED.fields_jsonb,`);
    lines.push(`    updated_at = CURRENT_TIMESTAMP;`);
    lines.push("");
  }

  // No COMMIT needed for D1 - statements execute individually
  return lines.join("\n");
}

function main() {
  const connectors = loadCatalog();
  console.error(`Loaded ${connectors.length} connectors from catalog`);
  const sql = toSql(connectors);
  console.log(sql);
}

main();
