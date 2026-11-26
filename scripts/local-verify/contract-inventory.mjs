#!/usr/bin/env node
// Contract inventory — extracts the canonical API surface per mandatory V1
// service: route path literals, the service bindings the gateway forwards to,
// and environment-specific origins. Informational baseline for parity checks.
import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;

const SERVICES = [
  "gateway",
  "tenants",
  "schema-ai",
  "govern",
  "twin-orchestrator",
  "mcp-connector",
  "pipeline",
  "normalizer",
  "continuity",
  "hermes",
  "loader",
];

const ROUTE_LITERAL = /["'`](\/(?:api|v1|oauth|webhooks|health|mcp|\.well-known)[^"'`\s]*)["'`]/g;

const inventory = {};
for (const service of SERVICES) {
  const srcDir = join(root, "services", service, "src");
  if (!existsSync(srcDir)) {
    inventory[service] = { error: "no src directory" };
    continue;
  }
  const routes = new Set();
  const bindings = new Set();
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(path);
      } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")) {
        const text = readFileSync(path, "utf8");
        for (const match of text.matchAll(ROUTE_LITERAL)) {
          routes.add(match[1]);
        }
        for (const match of text.matchAll(/env\.([A-Z][A-Z0-9_]+)\.fetch\(/g)) {
          bindings.add(match[1]);
        }
      }
    }
  };
  walk(srcDir);
  inventory[service] = {
    routes: [...routes].sort(),
    forwardsToBindings: [...bindings].sort(),
  };
}

// Gateway binding declarations vs. mesh membership.
const gatewayToml = readFileSync(join(root, "services/gateway/wrangler.toml"), "utf8");
const declaredBindings = [...gatewayToml.matchAll(/^\[\[services\]\]\s*\nbinding\s*=\s*"([A-Z_]+)"/gm)].map((m) => m[1]);
const meshScript = readFileSync(join(root, "scripts/bootstrap/local-dev-mesh.sh"), "utf8");
const meshedServices = [...meshScript.matchAll(/^  "([a-z-]+):\d+:/gm)].map((m) => m[1]);

const out = {
  generatedAt: new Date().toISOString(),
  services: inventory,
  gateway: {
    declaredServiceBindings: declaredBindings,
    meshedServices,
    unmeshedBindings: declaredBindings.filter((b) => {
      const slug = b.toLowerCase().replace(/_/g, "-").replace(/^spineworkspace-/, "");
      return !meshedServices.some((s) => slug.includes(s) || s.includes(slug));
    }),
  },
};
const reportDir = join(root, "docs/local-verification");
mkdirSync(reportDir, { recursive: true });
writeFileSync(join(reportDir, "api-contract-inventory.json"), JSON.stringify(out, null, 2));
console.log(`contract inventory: ${Object.keys(inventory).length} services, ${out.gateway.declaredServiceBindings.length} gateway bindings, ${out.gateway.unmeshedBindings.length} unmeshed`);
