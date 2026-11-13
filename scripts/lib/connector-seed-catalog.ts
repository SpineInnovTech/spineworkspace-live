/**
 * Seed input shared by the transitional connector catalog seeds (URL-P2-A).
 *
 * Legacy rows are read from the classified YAML. Managed-provider rows are
 * derived from MANAGED_CONNECTOR_PROVISION, the list the platform Connect
 * catalog and the gateway already use. Do not copy managed rows into the
 * YAML: it is a de-duplication target and its parity baseline must not grow.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parse } from "yaml";
import { managedConnectorSeedRows } from "../../packages/connectors/src/managed-provision";

export const LEGACY_CATALOG_PATH = "infrastructure/config/connectors/catalog.yaml";
export const MANAGED_PROVISION_PATH = "packages/connectors/src/managed-provision.ts";

/** First line of every generated seed file. */
export const SEED_SOURCE_COMMENT = `-- Generated from ${LEGACY_CATALOG_PATH} and ${MANAGED_PROVISION_PATH}`;

export interface SeedConnector {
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
  sync_config?: unknown;
  fields?: unknown[];
  connection_plane?: string;
}

/** Rows in the legacy YAML, in file order. */
export function loadLegacyCatalog(): SeedConnector[] {
  const parsed = parse(readFileSync(resolve(LEGACY_CATALOG_PATH), "utf-8"));
  const connectors = parsed?.connectors;
  if (!connectors) return [];
  return Array.isArray(connectors) ? connectors : Object.values(connectors);
}

/** Legacy rows, then the managed registrations the YAML does not already list. */
export function loadSeedCatalog(): SeedConnector[] {
  const legacy = loadLegacyCatalog();
  return [...legacy, ...managedConnectorSeedRows(legacy.map((connector) => connector.id))];
}
