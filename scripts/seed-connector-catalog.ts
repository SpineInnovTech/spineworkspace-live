#!/usr/bin/env node
/**
 * Transitional seed only (URL-P2-A). Reads classified legacy YAML; runtime SSOT is
 * `config/capabilities/capability-registry.json` + connector D1. Do not import this
 * path from apps/services/packages — enforced by `check-developer-entry-points-alignment`.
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
  supported_entities?: string[];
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
    '-- Run against Neon fortress DB: psql "$FORTRESS_DATABASE_URL" -f seed-connector-catalog.sql'
  );
  lines.push("BEGIN;");
  lines.push("");

  for (const c of connectors) {
    const supportedEntities = JSON.stringify(c.supported_entities || []);
    // key = provider, but must be unique — suffix duplicates with connector_id
    // so the UNIQUE constraint on key is preserved.
    const providerCount = connectors.filter((x) => x.provider === c.provider).length;
    const key = providerCount > 1 ? `${c.provider}:${c.id}` : c.provider;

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
      `'${escapeSql(key)}'`,
      `'${escapeSql(c.category)}'`,
      `'${escapeSql(c.auth_type)}'`,
      `'${escapeSql(supportedEntities)}'::jsonb`,
      `'[]'::jsonb`,
      `'${escapeSql(c.status)}'`,
    ];

    lines.push(
      `INSERT INTO spine_connector_catalog (${cols.join(", ")}) VALUES (${vals.join(", ")})`
    );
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
