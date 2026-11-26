#!/usr/bin/env node
/**
 * generate-mcp-routes.mjs — emit the gateway's upstream route table.
 *
 * Reads the canonical registry (config/capabilities/mcp-global.json) and
 * writes services/mcp-gateway/src/proxy/routes.generated.ts containing every
 * HTTP-transport, active-state server as { endpoint, headers }.
 *
 * The generated file is the route table for /mcp/{server-id} proxying —
 * commit it; regenerate whenever the registry changes:
 *   node scripts/generate-mcp-routes.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY = join(ROOT, "config/capabilities/mcp-global.json");
const OUT = join(ROOT, "services/mcp-gateway/src/proxy/routes.generated.ts");

const ACTIVE_STATES = new Set(["available", "configured"]);
// Servers that must never be proxied: the gateway itself (loop) and
// anything already on our own host (also a loop).
const SELF_HOSTS = ["mcp.spineworkspace.com", "spine.spineworkspace.com"];

const registry = JSON.parse(readFileSync(REGISTRY, "utf8"));
const routes = {};
const skipped = [];

for (const s of registry.servers ?? []) {
  if (s.transport !== "http" || !s.endpoint || !ACTIVE_STATES.has(s.state)) {
    skipped.push(`${s.id} (${s.transport}/${s.state})`);
    continue;
  }
  let host;
  try {
    host = new URL(s.endpoint).hostname;
  } catch {
    skipped.push(`${s.id} (bad endpoint)`);
    continue;
  }
  if (SELF_HOSTS.includes(host)) {
    skipped.push(`${s.id} (self)`);
    continue;
  }
  routes[s.id] = { endpoint: s.endpoint, headers: s.headers ?? {} };
}

const body = `/**
 * GENERATED FILE — do not edit. Regenerate with:
 *   node scripts/generate-mcp-routes.mjs
 * Source: config/capabilities/mcp-global.json (${registry.version ?? "no-version"})
 * ${Object.keys(routes).length} proxiable HTTP upstreams, ${skipped.length} skipped.
 */
export interface UpstreamRoute {
  endpoint: string;
  headers: Record<string, string>;
}

export const UPSTREAM_ROUTES: Record<string, UpstreamRoute> = ${JSON.stringify(routes, null, 2)};
`;

writeFileSync(OUT, body);
console.log(`wrote ${Object.keys(routes).length} routes → ${OUT}`);
if (skipped.length) console.log(`skipped: ${skipped.join(", ")}`);
