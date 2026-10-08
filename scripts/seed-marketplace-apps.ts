#!/usr/bin/env node
/** Transitional seed (URL-P2-A) — legacy catalog YAML; marketplace JSON + platform-bindings are packaging SSOT. */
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
    "-- Run against D1: npx wrangler d1 execute marketplace_installations --remote --file=seed-d1.sql"
  );
  lines.push("");

  for (const c of connectors) {
    const tools = JSON.stringify(c.supported_entities || []);
    const requiredScopes = JSON.stringify([]); // OAuth scopes would be provider-specific
    const configSchema = JSON.stringify({}); // Empty for now
    const manifest = JSON.stringify({
      provider: c.provider,
      auth_type: c.auth_type,
      supported_entities: c.supported_entities || [],
      capabilities: c.capabilities || [],
      sync_config: c.sync_config || {},
    });

    const status = c.status === "available" ? "available" : "preview";

    const cols = [
      "id",
      "name",
      "description",
      "category",
      "logo_url",
      "connector_id",
      "status",
      "required_scopes",
      "config_schema",
      "version",
      "icon",
      "onboarding_trigger",
      "published",
      "tools",
      "manifest",
      "created_at",
      "updated_at",
    ];
    const vals = [
      `'${escapeSql(c.id)}'`,
      `'${escapeSql(c.name)}'`,
      `'${escapeSql(c.description || "")}'`,
      `'${escapeSql(c.category)}'`,
      `'${escapeSql(c.logo || "")}'`,
      `'${escapeSql(c.id)}'`,
      `'${escapeSql(status)}'`,
      `'${escapeSql(requiredScopes)}'`,
      `'${escapeSql(configSchema)}'`,
      `'${escapeSql("1.0.0")}'`,
      `'${escapeSql(c.logo || "")}'`,
      `'${escapeSql("1")}'`,
      `'${escapeSql("1")}'`,
      `'${escapeSql(tools)}'`,
      `'${escapeSql(manifest)}'`,
      `datetime('now')`,
      `datetime('now')`,
    ];

    lines.push(`INSERT INTO marketplace_apps (${cols.join(", ")}) VALUES (${vals.join(", ")})`);
    lines.push(`  ON CONFLICT (id) DO UPDATE SET`);
    lines.push(`    name = EXCLUDED.name,`);
    lines.push(`    description = EXCLUDED.description,`);
    lines.push(`    category = EXCLUDED.category,`);
    lines.push(`    logo_url = EXCLUDED.logo_url,`);
    lines.push(`    connector_id = EXCLUDED.connector_id,`);
    lines.push(`    status = EXCLUDED.status,`);
    lines.push(`    required_scopes = EXCLUDED.required_scopes,`);
    lines.push(`    config_schema = EXCLUDED.config_schema,`);
    lines.push(`    version = EXCLUDED.version,`);
    lines.push(`    icon = EXCLUDED.icon,`);
    lines.push(`    onboarding_trigger = EXCLUDED.onboarding_trigger,`);
    lines.push(`    published = EXCLUDED.published,`);
    lines.push(`    tools = EXCLUDED.tools,`);
    lines.push(`    manifest = EXCLUDED.manifest,`);
    lines.push(`    updated_at = datetime('now');`);
    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  const connectors = loadCatalog();
  console.error(`Loaded ${connectors.length} connectors from catalog`);
  const sql = toSql(connectors);
  console.log(sql);
}

main();
