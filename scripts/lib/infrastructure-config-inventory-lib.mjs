import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

export const INVENTORY_MANIFEST_REL = "config/infrastructure-config-inventory.json";

export const PRODUCT_URL_RE = /https?:\/\/[a-z0-9][a-z0-9.-]*\.spineworkspace\.com/gi;

export const SECRET_REF_RE =
  /\b[A-Z][A-Z0-9_]*(?:_SECRET|_TOKEN|_KEY|_PASSWORD)\b|_secret_ref:\s*\S+/gi;

export const CAPABILITY_SIGNAL_RE =
  /\b(capabilities|capability|tools:|mcp_endpoint|oauth_callback|webhook_endpoint)\b/i;

const DISPOSITIONS = new Set(["MIGRATE", "DEDUPLICATE", "EXEMPT", "DEPRECATE"]);

export async function loadInventoryManifest(root) {
  const raw = await readFile(path.join(root, INVENTORY_MANIFEST_REL), "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.entries)) {
    throw new Error(`${INVENTORY_MANIFEST_REL}: entries must be an array`);
  }
  return parsed;
}

export async function listInfrastructureConfigYaml(root) {
  const base = path.join(root, "infrastructure/config");
  const files = [];

  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".yaml")) {
        files.push(path.relative(root, full).split(path.sep).join("/"));
      }
    }
  }

  try {
    await walk(base);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return [];
    }
    throw error;
  }

  return files.sort();
}

export function countProductUrls(source) {
  const matches = source.match(PRODUCT_URL_RE);
  return matches ? matches.length : 0;
}

export function detectFlags(source) {
  const spineworkspace_url_literals = countProductUrls(source);
  return {
    contains_urls: spineworkspace_url_literals > 0 || /https?:\/\//i.test(source),
    contains_secrets: SECRET_REF_RE.test(source),
    contains_capabilities: CAPABILITY_SIGNAL_RE.test(source),
    spineworkspace_url_literals,
  };
}

export function validateManifestEntry(entry, index) {
  const problems = [];
  const prefix = `entries[${index}]`;

  if (!entry.path || typeof entry.path !== "string") {
    problems.push(`${prefix}: path is required`);
  }
  if (!DISPOSITIONS.has(entry.disposition)) {
    problems.push(`${prefix}: invalid disposition ${entry.disposition}`);
  }
  if (entry.disposition === "MIGRATE") {
    if (!entry.target_path || !String(entry.target_path).trim()) {
      problems.push(`${prefix}: MIGRATE requires target_path`);
    }
    if (!entry.target_fabric_kind || !String(entry.target_fabric_kind).trim()) {
      problems.push(`${prefix}: MIGRATE requires target_fabric_kind`);
    }
  }
  if (entry.disposition === "DEPRECATE" && entry.deprecated_references_allowed !== true) {
    // references checked separately
  }

  return problems;
}

export function inventoryRow(entry, flags) {
  return {
    path: entry.path,
    kind: entry.kind ?? "",
    owner: entry.owner ?? "",
    runtime_consumer: entry.runtime_consumer ?? "",
    existing_ssot: entry.existing_ssot ?? "",
    contains_urls: String(flags.contains_urls ?? entry.contains_urls ?? false),
    contains_secrets: String(flags.contains_secrets ?? entry.contains_secrets ?? false),
    contains_capabilities: String(flags.contains_capabilities ?? entry.contains_capabilities ?? false),
    disposition: entry.disposition,
    target_path: entry.target_path ?? "",
    reason: (entry.reason ?? "").replace(/\s+/g, " ").trim(),
    spineworkspace_url_literals: String(flags.spineworkspace_url_literals ?? 0),
    url_governance: entry.url_governance ?? "",
  };
}

export function toCsv(rows) {
  const headers = [
    "path",
    "kind",
    "owner",
    "runtime_consumer",
    "existing_ssot",
    "contains_urls",
    "contains_secrets",
    "contains_capabilities",
    "disposition",
    "target_path",
    "reason",
    "spineworkspace_url_literals",
    "url_governance",
  ];
  const escape = (value) => {
    const s = String(value ?? "");
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(","));
  }
  return `${lines.join("\n")}\n`;
}
