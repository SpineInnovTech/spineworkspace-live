#!/usr/bin/env node
/**
 * Platform acceptance audit — every Console navigation destination, classified.
 *
 * Joins the navigation catalogue with the on-disk pages and the rendering state, then writes a
 * machine-readable acceptance matrix (`docs/operations/platform-acceptance-matrix.json`).
 *
 * Honesty rule: a destination is `contractBound` only when its declared binding is `bound`, and
 * every destination is `liveData: false`, `operational: false`, `deployed: false` and
 * `verified: false` until a deployed estate and an external customer tenant prove the journey.
 * This script reconciles routes; it never upgrades a screen to operational because it renders data.
 *
 *   node --experimental-strip-types scripts/platform/acceptance-audit.mjs --write
 *   node --experimental-strip-types scripts/platform/acceptance-audit.mjs --check
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CUSTOMER_NAV_GROUPS } from "../../apps/platform/lib/navigation-catalog.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const MATRIX_PATH = "docs/operations/platform-acceptance-matrix.json";
const SHELL_DIR = "apps/platform/app/(shell)";

/** Module → the service that owns the destination's data. */
const MODULE_OWNER = {
  "integration-manager": "Gateway · connector marketplace",
  "configuration-manager": "Gateway · configuration",
  "mcp-marketplace": "Gateway · MCP registry",
  "connector-marketplace": "Gateway · connector marketplace",
  "twin-ai-home": "Intelligence · Twin",
  "memory-business-context": "Pipeline · canonical context",
  "organization-admin": "Tenancy · identity",
  "governance-operations": "Gateway · governance",
  shared: "Gateway",
};

/** Route-specific corrections: the owner as source proves it, and operations implemented in source. */
const OVERRIDES = {
  "/": { owner: "Gateway · workspace discovery" },
  "/activity": { owner: "Gateway · activity evidence" },
  "/readiness": { owner: "Gateway · workspace discovery" },
  "/integrate/hosts": {
    owner: "Tenancy · consent ledger + Gateway host setup receipts",
    operations: ["read"],
  },
  "/integrate/connection-health": { owner: "Gateway · marketplace connections", operations: ["read"] },
  "/capabilities/mcp-pool": {
    owner: "Gateway · tenant MCP inventory",
    operations: ["read", "register", "discover", "activate", "pause", "revoke"],
  },
  "/capabilities/mcp-clients": { owner: "Gateway · tenant MCP inventory", operations: ["read"] },
  "/capabilities/mcp-registry": { owner: "Build · provisioned MCP catalog", operations: ["read"] },
  "/capabilities/distribution": { owner: "Public spine-marketplace catalog", operations: ["read"] },
  "/agents": { owner: "Intelligence · agent registry", operations: ["read"] },
  "/agents/registry": { owner: "Intelligence · agent registry", operations: ["read"] },
  "/agents/runtime": { owner: "Intelligence · agent runtime health", operations: ["read"] },
  "/agents/executions": { owner: "Gateway · governance console", operations: ["read"] },
  "/developers/sdk": { owner: "Public npm registry", operations: ["read"] },
  "/admin/workspaces": { owner: "Tenancy · workspaces", operations: ["read"] },
  "/admin/organizations": { owner: "Tenancy · identity and workspaces", operations: ["read"] },
  "/admin/members": { owner: "Tenancy · members", operations: ["read"] },
  "/admin/billing": { owner: "Billing · entitlements", operations: ["read"] },
  "/admin/entitlements": { owner: "Billing · entitlements", operations: ["read"] },
  "/admin/quotas": { owner: "Billing · entitlements", operations: ["read"] },
  "/admin/costs": { owner: "Billing · usage", operations: ["read"] },
  "/admin/invoices": { owner: "Billing · invoices", operations: ["read"] },
  "/memory": { owner: "Gateway · memory", operations: ["read"] },
  "/context": { owner: "Pipeline · canonical context", operations: ["read"] },
  "/context/fabric": { owner: "Gateway · scoped context graph", operations: ["read"] },
  "/context/files": { owner: "Gateway · knowledge search", operations: ["search authorized excerpts"] },
  "/agentic/prompts": { owner: "Local browser draft; saved registry unbound", operations: ["edit and validate local draft"] },
  "/developers/playground": { owner: "Gateway · developer checks", operations: ["run allowlisted read check", "read saved receipt"] },
  "/govern/evidence": { owner: "Gateway · Governance executions", operations: ["read bounded execution receipts"] },
  "/context/graph": { owner: "Pipeline · canonical context", operations: ["read"] },
  "/context/continuity": { owner: "Gateway · continuity", operations: ["read"] },
  "/context/knowledge": { owner: "Gateway · knowledge", operations: ["read"] },
  "/govern/approvals": { owner: "Gateway · governance console", operations: ["read"] },
  "/govern/executions": { owner: "Gateway · governance console", operations: ["read"] },
  "/govern/audit": { owner: "Gateway · governance console", operations: ["read"] },
  "/operations/services": { owner: "Operations · committed service inventory" },
  "/operations/center": { owner: "Operations · committed service inventory" },
};

function pageFiles() {
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = path.join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry === "page.tsx") found.push(full);
    }
  };
  walk(path.join(ROOT, SHELL_DIR));
  return found;
}

function routeForFile(file) {
  const rel = path.relative(path.join(ROOT, SHELL_DIR), path.dirname(file)).replaceAll("\\", "/");
  return rel === "" || rel === "." ? "/" : `/${rel}`;
}

function classifyPage(file) {
  const source = readFileSync(file, "utf8");
  const rel = path.relative(ROOT, file).replaceAll("\\", "/");
  if (source.includes("ModuleUnbound")) return { kind: "module_unbound", file: rel };
  const redirect = /redirect\("([^"]+)"\)/.exec(source);
  if (redirect) return { kind: "redirect", file: rel, redirectsTo: redirect[1] };
  return { kind: "implemented", file: rel };
}

export function buildMatrix() {
  const pages = new Map(pageFiles().map((file) => [routeForFile(file), classifyPage(file)]));
  const destinations = new Map();
  for (const group of CUSTOMER_NAV_GROUPS) {
    for (const destination of group.destinations) {
      if (!destinations.has(destination.route)) {
        destinations.set(destination.route, { group, destination });
      }
    }
  }

  const entries = [];
  const reconciliation = { pagesNotInNavigation: [], unboundWithoutModuleUnboundPage: [] };
  for (const [route, { group, destination }] of [...destinations.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const page = pages.get(route) ?? { kind: "missing", file: null };
    const override = OVERRIDES[route] ?? {};
    const binding = destination.binding;
    if (binding !== "bound" && page.kind !== "module_unbound" && page.kind !== "missing") {
      reconciliation.unboundWithoutModuleUnboundPage.push({ route, page: page.kind });
    }
    entries.push({
      route,
      label: destination.label,
      group: group.label,
      module: destination.module,
      surface: destination.surface,
      roles: destination.roles,
      adminOnly: Boolean(destination.adminOnly),
      binding,
      contract: destination.contractName ?? null,
      page,
      owner: override.owner ?? MODULE_OWNER[destination.module] ?? "Gateway",
      operations: {
        status: override.operations ? "declared" : "unclassified",
        items: override.operations ?? [],
        source: override.operations ? "route implementation" : null,
      },
      readiness: {
        implemented: page.kind !== "missing",
        contractBound: binding === "bound",
        liveData: false,
        operational: false,
        deployed: false,
        verified: false,
      },
      blocking:
        binding === "bound"
          ? null
          : destination.contractName ??
            (binding === "unsupported" ? "no backend capability exists" : "contract named by the catalogue"),
    });
  }
  for (const [route, page] of pages) {
    if (!destinations.has(route)) reconciliation.pagesNotInNavigation.push(route);
  }
  const moduleUnboundMentions = readdirSync(path.join(ROOT, SHELL_DIR), { recursive: true })
    .filter((entry) => typeof entry === "string" && entry.endsWith(".tsx"))
    .filter((entry) => {
      const full = path.join(ROOT, SHELL_DIR, entry);
      return statSync(full).isFile() && readFileSync(full, "utf8").includes("ModuleUnbound");
    })
    .map((entry) => path.join(SHELL_DIR, entry).replaceAll("\\", "/"));

  const bound = entries.filter((entry) => entry.binding === "bound").length;
  const unbound = entries.length - bound;
  const moduleUnboundPages = entries.filter((entry) => entry.page.kind === "module_unbound").length;
  return {
    version: "platform-acceptance.v1",
    generatedFrom: {
      catalogue: "apps/platform/lib/navigation-catalog.ts",
      pages: "apps/platform/app/(shell)",
      applications: ["apps/platform", "apps/marketing"],
    },
    counts: {
      destinations: entries.length,
      bound,
      unbound,
      contract: entries.filter((entry) => entry.binding === "contract").length,
      unsupported: entries.filter((entry) => entry.binding === "unsupported").length,
      moduleUnboundPages,
      moduleUnboundMentions: moduleUnboundMentions.length,
    },
    reconciliation: {
      ...reconciliation,
      moduleUnboundMentionFiles: moduleUnboundMentions,
      note:
        "ModuleUnbound mentions include test files; only page.tsx files count as placeholder destinations. " +
        "Contract-bound destinations may render a real page that states its missing contract instead of ModuleUnbound.",
    },
    verification: {
      state: "unverified",
      note:
        "Deployment, live data and an external customer tenant were not inspected in this repository session. " +
        "No destination is marked operational, deployed or verified by route binding alone.",
    },
    destinations: entries,
  };
}

export function buildJson(matrix = buildMatrix()) {
  return `${JSON.stringify(matrix, null, 2)}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = path.join(ROOT, MATRIX_PATH);
  const next = buildJson();
  if (process.argv.includes("--check")) {
    if (!existsSync(target) || readFileSync(target, "utf8") !== next) {
      console.error(`${MATRIX_PATH} is stale — run pnpm audit:platform-acceptance`);
      process.exit(1);
    }
    console.log(`${MATRIX_PATH} — OK`);
  } else if (process.argv.includes("--write")) {
    writeFileSync(target, next);
    const { counts } = buildMatrix();
    console.log(
      `${MATRIX_PATH} — written (${counts.destinations} destinations: ${counts.bound} bound, ${counts.unbound} unbound; ` +
        `${counts.moduleUnboundPages} ModuleUnbound pages, ${counts.moduleUnboundMentions} mentions)`
    );
  } else {
    console.error("Usage: acceptance-audit.mjs --write | --check");
    process.exit(2);
  }
}
