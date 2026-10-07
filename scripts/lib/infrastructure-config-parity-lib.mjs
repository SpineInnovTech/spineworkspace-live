import { readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

/**
 * Identifier overlap checks only — not semantic equivalence (scopes, routes, policy).
 * @param {string} haystack
 * @param {string} id
 */
export function identifierPresentInText(haystack, id) {
  if (!id) return false;
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`"id"\\s*:\\s*"${escaped}"`),
    new RegExp(`'${escaped}'`),
    new RegExp(`\\b${escaped}\\b`),
  ];
  return patterns.some((re) => re.test(haystack));
}

/** @param {string} source */
export function extractMcpToolNamesFromToolsRegistry(source) {
  const doc = parseYaml(source);
  const tools = doc?.tools;
  if (!tools || typeof tools !== "object") return [];
  const names = [];
  for (const [key, value] of Object.entries(tools)) {
    if (value && typeof value === "object" && typeof value.name === "string") {
      names.push(value.name);
    } else {
      names.push(key.replace(/_/g, "-"));
    }
  }
  return [...new Set(names)].sort();
}

/** @param {string} source */
export function extractConnectorIdsFromCatalog(source) {
  const doc = parseYaml(source);
  const connectors = doc?.connectors;
  if (!connectors || typeof connectors !== "object") return [];
  return Object.keys(connectors).sort();
}

/** @param {string} source */
export function extractAdkToolNames(source) {
  const names = new Set();
  try {
    const doc = parseYaml(source);
    const caps = doc?.capabilities;
    if (caps && typeof caps === "object") {
      for (const value of Object.values(caps)) {
        if (value && typeof value === "object" && Array.isArray(value.tools)) {
          for (const t of value.tools) {
            if (typeof t === "string") names.add(t);
          }
        }
      }
    }
    if (names.size > 0) {
      return [...names].sort();
    }
  } catch {
    // ADK manifest may contain pseudo-TypeScript fragments; fall back to list items under tools:
  }
  const blockRe = /^\s+tools:\s*$/gm;
  let match;
  while ((match = blockRe.exec(source))) {
    const slice = source.slice(match.index, match.index + 800);
    const itemRe = /^\s+-\s+([a-z0-9][a-z0-9-]*)\s*$/gm;
    let item;
    while ((item = itemRe.exec(slice))) {
      names.add(item[1]);
    }
  }
  return [...names].sort();
}

/**
 * @param {object} entry manifest row
 * @param {string} legacySource
 * @param {string} root
 */
export async function checkIdentifierParity(entry, legacySource, root) {
  const violations = [];
  const mode = entry.parity_mode ?? "none";
  if (mode === "none") {
    return violations;
  }

  const ssotRel = entry.parity_ssot_path ?? entry.target_path;
  if (!ssotRel) {
    violations.push(`${entry.path}: parity_mode=${mode} requires parity_ssot_path or target_path`);
    return violations;
  }

  let ssotText;
  try {
    ssotText = await readFile(path.join(root, ssotRel), "utf8");
  } catch (error) {
    violations.push(
      `${entry.path}: parity SSOT unreadable ${ssotRel} (${error instanceof Error ? error.message : String(error)})`,
    );
    return violations;
  }

  let legacyIds = [];
  const extract = entry.parity_extract ?? entry.kind;
  if (extract === "mcp-tools-registry" || entry.path.includes("tools-registry")) {
    legacyIds = extractMcpToolNamesFromToolsRegistry(legacySource);
  } else if (extract === "connector-catalog" || entry.path.includes("connectors/catalog")) {
    legacyIds = extractConnectorIdsFromCatalog(legacySource);
  } else if (extract === "adk-capability-manifest" || entry.path.includes("adk/manifest")) {
    legacyIds = extractAdkToolNames(legacySource);
  } else {
    return violations;
  }

  const missing = legacyIds.filter((id) => !identifierPresentInText(ssotText, id));
  const maxMissing = entry.max_parity_gaps;
  if (typeof maxMissing !== "number") {
    violations.push(
      `${entry.path}: parity_mode=${mode} requires max_parity_gaps baseline (currently ${missing.length} uncovered of ${legacyIds.length})`,
    );
    return violations;
  }

  if (missing.length > maxMissing) {
    const sample = missing.slice(0, 8).join(", ");
    violations.push(
      `${entry.path}: identifier parity gaps ${missing.length} exceed baseline ${maxMissing} (e.g. ${sample})`,
    );
  }

  return violations;
}
