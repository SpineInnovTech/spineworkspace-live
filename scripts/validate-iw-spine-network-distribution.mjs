#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageRoot = resolve(repoRoot, "packages/spine-network");
const canonicalEndpoint = "https://mcp.integratewise.ai/mcp";
const canonicalIssuer = "https://auth.integratewise.ai";

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

function collectStrings(value, result = []) {
  if (typeof value === "string") result.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => collectStrings(entry, result));
  else if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      result.push(key);
      collectStrings(entry, result);
    }
  }
  return result;
}

const packageJson = await readJson(resolve(packageRoot, "package.json"));
const manifest = await readJson(resolve(packageRoot, "distribution-manifest.json"));
const server = await readJson(resolve(repoRoot, "services/mcp-connector/server.json"));
const openAiMcp = await readJson(resolve(repoRoot, "plugins/iw-spine-network/.mcp.json"));

assert.equal(packageJson.name, "iw-spine-network");
assert.equal(packageJson.version, manifest.version);
assert.equal(packageJson.private, undefined, "public entry package must not be marked private");
assert.equal(packageJson.publishConfig?.access, "public");
assert.deepEqual(
  ["dist", "hosts", "distribution-manifest.json", "README.md"].filter(
    (entry) => !packageJson.files.includes(entry)
  ),
  [],
  "npm package must ship runtime, host adapters, manifest, and README"
);

assert.equal(manifest.canonical.endpoint, canonicalEndpoint);
assert.equal(manifest.canonical.oauthIssuer, canonicalIssuer);
assert.equal(manifest.canonical.toolCount, 19);
assert.equal(server.transport?.url, canonicalEndpoint);
assert.equal(server.authentication?.issuer, canonicalIssuer);
assert.equal(server.tools?.length, 19);
assert.equal(openAiMcp.mcpServers?.["iw-spine-network"]?.url, canonicalEndpoint);

const requiredHosts = [
  "openai",
  "claude-code",
  "gemini-cli",
  "vscode",
  "windsurf",
  "cursor",
  "generic-remote",
  "generic-stdio",
];
assert.deepEqual(Object.keys(manifest.hosts), requiredHosts);

for (const [host, descriptor] of Object.entries(manifest.hosts)) {
  if (host === "openai") continue;

  const config = await readJson(resolve(packageRoot, descriptor.artifact));
  const strings = collectStrings(config);
  const joined = strings.join("\n");

  assert.doesNotMatch(
    joined,
    /tenant.?id|workspace.?id|x-tenant-id/i,
    `${host} must not accept client-selected tenant/workspace authority`
  );
  assert.doesNotMatch(
    joined,
    /spine.?schema|database.?url|connector.?secret|client.?secret/i,
    `${host} must not expose private implementation or credentials`
  );

  if (descriptor.mode === "remote") {
    assert.ok(strings.includes(canonicalEndpoint), `${host} must use the canonical MCP endpoint`);
    assert.ok(!strings.some((entry) => entry.includes("/mcp/v1")), `${host} uses a stale endpoint`);
  } else {
    assert.ok(strings.includes("npx"), `${host} stdio adapter must use npx`);
    assert.ok(
      strings.includes(`iw-spine-network@${manifest.version}`),
      `${host} stdio adapter must pin the distribution version`
    );
    assert.ok(strings.includes("${IW_API_KEY}"), `${host} must use a secret placeholder`);
  }
}

const privateBoundaryText = manifest.privateBoundaries.join(" ").toLowerCase();
for (const boundary of ["spine schema", "one-auth", "managed connector", "mcp pool"]) {
  assert.ok(privateBoundaryText.includes(boundary), `private boundary missing: ${boundary}`);
}

console.log(
  `IW-Spine-Network ${manifest.version}: ${requiredHosts.length} host adapters validated against ${server.tools.length} public tools.`
);
