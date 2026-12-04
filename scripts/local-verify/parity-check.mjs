#!/usr/bin/env node
// Contract-parity guardrail — fails the local release gate on undocumented
// differences between local and production contracts.
//
// Checks:
//   1. Browser code never calls absolute http(s) API origins (relative URLs only).
//   2. Server-to-Gateway calls resolve the origin via the shared transport
//      (no hardcoded gateway hosts outside the resolver).
//   3. No silent fallback from local to production endpoints in env resolution.
//   4. Frontend API routes called by the browser exist under app/api
//      (no local-only business APIs).
//   5. Gateway service bindings are either meshed locally or documented as
//      intentionally unmeshed.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const webDir = join(root, "apps/web");
const findings = [];
const fail = (check, file, detail) => findings.push({ severity: "fail", check, file, detail });
const note = (check, file, detail) => findings.push({ severity: "note", check, file, detail });

const walk = (dir, ext, skip = () => false) => {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!["node_modules", ".next", "dist"].includes(entry.name) && !skip(path)) walk(path, ext, skip).forEach((f) => out.push(f));
    } else if (ext.some((e) => entry.name.endsWith(e)) && !entry.name.includes(".test.")) {
      out.push(path);
    }
  }
  return out;
};

// 1. Browser code: no absolute API origins in client components.
const clientFiles = walk(join(webDir, "components"), [".tsx", ".ts"]).concat(
  walk(join(webDir, "app"), [".tsx", ".ts"]).filter((f) => {
    const text = readFileSync(f, "utf8");
    return text.startsWith('"use client"') || text.startsWith("'use client'");
  })
);
for (const file of clientFiles) {
  const text = readFileSync(file, "utf8");
  if (!text.includes('"use client"') && !text.includes("'use client'")) continue;
  for (const match of text.matchAll(/fetch\(\s*["'`](https?:\/\/[^"'`]+)["'`]/g)) {
    fail("browser-relative-urls", relative(root, file), `absolute fetch origin: ${match[1]}`);
  }
}

// 2. Server-to-Gateway: hardcoded gateway hosts only allowed in the resolver.
const RESOLVER_FILES = new Set([
  "apps/web/lib/server/gateway-transport.ts",
  "apps/web/lib/server/gateway-fetch.ts",
  "apps/web/lib/server/gateway.ts",
  "apps/web/lib/gateway/default-origin.ts",
]);
const serverFiles = walk(join(webDir, "lib"), [".ts"]).concat(walk(join(webDir, "app/api"), [".ts"]));
for (const file of serverFiles) {
  const rel = relative(root, file);
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/["'`](https?:\/\/(?:gateway|api)[^"'`\s]*spineworkspace\.com[^"'`\s]*)["'`]/g)) {
    if (!RESOLVER_FILES.has(rel)) {
      fail("gateway-origin-resolution", rel, `hardcoded gateway origin outside resolver: ${match[1]}`);
    }
  }
}

// 3. No silent fallback to production in env resolution.
const transportPath = join(webDir, "lib/server/gateway-transport.ts");
if (existsSync(transportPath)) {
  const text = readFileSync(transportPath, "utf8");
  const fallbackPatterns = [/fallback.*spineworkspace\.com/i, /\|\|\s*["'`]https:\/\/(?!localhost|127\.0\.0\.1)/];
  for (const pattern of fallbackPatterns) {
    if (pattern.test(text)) {
      fail("no-silent-fallback", "apps/web/lib/server/gateway-transport.ts", `possible silent fallback: ${pattern}`);
    }
  }
}

// 4. Browser-called /api routes must exist under app/api.
const apiRoutes = new Set();
const apiDir = join(webDir, "app/api");
for (const file of walk(apiDir, ["route.ts", "route.tsx"])) {
  const route = relative(apiDir, file).replace(/\/route\.tsx?$/, "").replace(/\[\.\.\.([^\]]+)\]/g, ":...$1").replace(/\[/g, ":").replace(/\]/g, "");
  apiRoutes.add("/api/" + route);
}
const browserApiCalls = new Map();
for (const file of clientFiles) {
  const text = readFileSync(file, "utf8");
  if (!text.includes('"use client"') && !text.includes("'use client'")) continue;
  // Static single/double-quoted paths only; backtick template literals are
  // handled separately below (they cannot be resolved statically).
  for (const match of text.matchAll(/fetch\(\s*["'](\/api\/[^"'\s?]+)["']/g)) {
    browserApiCalls.set(match[1], relative(root, file));
  }
  // Template-literal paths: record for manual review, cannot resolve statically.
  for (const match of text.matchAll(/fetch\(\s*`(\/api\/[^`]*\$\{[^`]*)`/g)) {
    note("browser-api-route-exists", relative(root, file), `dynamic path (manual review): ${match[1].slice(0, 80)}`);
  }
}
for (const [path, file] of browserApiCalls) {
  const normalized = path.replace(/\/[0-9a-f-]{8,}(?=\/|$)/gi, "/:id");
  const exists =
    apiRoutes.has(path) ||
    [...apiRoutes].some((route) => {
      const pattern = route.replace(/:\.\.\.[^/]+/g, ".+").replace(/:[^/]+/g, "[^/]+");
      return new RegExp(`^${pattern}$`).test(normalized);
    });
  if (!exists) {
    fail("browser-api-route-exists", file, `browser calls ${path} but no matching app/api route exists`);
  }
}

// 5. Gateway bindings: meshed or documented.
const gatewayToml = readFileSync(join(root, "services/gateway/wrangler.toml"), "utf8");
const declaredBindings = [...gatewayToml.matchAll(/^\[\[services\]\]\s*\nbinding\s*=\s*"([A-Z_]+)"/gm)].map((m) => m[1]);
const meshScript = readFileSync(join(root, "scripts/bootstrap/local-dev-mesh.sh"), "utf8");
const meshedServices = [...meshScript.matchAll(/^  "([a-z-]+):\d+:/gm)].map((m) => m[1]);
// Bindings intentionally not in the local mesh, with the reason:
//   BFF → spineworkspace-workflow (workflow service, not on the V1 E2E path)
//   PROJECTION_AUTHORITY / PROJECTION_AUDIENCE → self-bindings to the gateway
//   INTEGRATION_MANAGEMENT_MCP → admin-side integration management, not V1 E2E
const DOCUMENTED_UNMESHED = [
  "INTELLIGENCE",
  "CONNECTOR",
  "CONNECTOR_SYNC",
  "KNOWLEDGE",
  "SPINE",
  "WORKFLOW",
  "WEBHOOK_INGRESS",
  "MCP_POOL",
  "MARKETPLACE_INSTALLATION",
  "HUB_CONTROLLER",
  "ADMIN",
  "BILLING",
  "FOLDER_WATCHER",
  "AGENT_RUNTIME",
  "PIPELINE_MEMORY_REVIEW",
  "BFF",
  "PROJECTION_AUTHORITY",
  "PROJECTION_AUDIENCE",
  "INTEGRATION_MANAGEMENT_MCP",
];
for (const binding of declaredBindings) {
  const slug = binding.toLowerCase().replace(/_/g, "-");
  const meshed = meshedServices.some((s) => slug.includes(s));
  if (!meshed && !DOCUMENTED_UNMESHED.includes(binding)) {
    fail("binding-mesh-coverage", "services/gateway/wrangler.toml", `binding ${binding} is neither meshed locally nor documented as unmeshed`);
  } else if (!meshed) {
    note("binding-mesh-coverage", "services/gateway/wrangler.toml", `binding ${binding} documented unmeshed`);
  }
}

const failures = findings.filter((f) => f.severity === "fail");
console.log(JSON.stringify({ generatedAt: new Date().toISOString(), totals: { checks: 5, failures: failures.length, notes: findings.length - failures.length }, findings }, null, 2));
process.exit(failures.length > 0 ? 1 : 0);
