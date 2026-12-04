import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { ROOT } from "../../scripts/applications/validate-registry.mjs";

const registry = JSON.parse(readFileSync(join(ROOT, "config/hosts/registry.json"), "utf8"));

const CATEGORIES = [
  "general-assistant",
  "coding-cli",
  "ide-agent",
  "autonomous-developer",
  "application-builder",
  "open-source-agent",
  "local-ai",
  "enterprise-agent-platform",
];
const CAPABILITY_KEYS = ["mcpClient", "mcpServer", "plugin", "oauth", "continuity", "delegation"];

test("the host registry declares its contract and provenance", () => {
  assert.equal(registry.version, "spine-host-registry.v1");
  assert.match(registry.note, /Level 1 discovery only/u);
  assert(
    Array.isArray(registry.hosts) && registry.hosts.length >= 20,
    "expected the identified host set"
  );
});

test("every host is a discovery record, never a capability claim", () => {
  const ids = new Set();
  for (const host of registry.hosts) {
    assert.match(host.id, /^[a-z0-9][a-z0-9-]+$/u, host.id);
    assert(!ids.has(host.id), `duplicate host id ${host.id}`);
    ids.add(host.id);
    assert(host.name && host.vendor, host.id);
    assert(CATEGORIES.includes(host.category), `${host.id} has an unknown category`);
    assert.equal(host.evidenceLevel, 1, `${host.id} must stay level 1 until it is proven`);
    assert.equal(host.lifecycle, "discovered", `${host.id} must not claim a later lifecycle state`);
    for (const key of CAPABILITY_KEYS) {
      assert.equal(host.capabilities[key], "unknown", `${host.id} asserts ${key}`);
    }
    assert.match(host.note, /No connection, authorization, tool discovery or continuity/u);
  }
});

test("a config reference points at a file that exists", () => {
  for (const host of registry.hosts) {
    for (const reference of host.configRefs ?? []) {
      assert(
        existsSync(join(ROOT, reference)),
        `${host.id} references a missing config: ${reference}`
      );
    }
  }
});

test("the public host inventory and the marketplace host shelf stay distinguishable", () => {
  const marketplaceHosts = JSON.parse(
    readFileSync(join(ROOT, "marketplace/apps/iw-spine-network.json"), "utf8")
  );
  // The marketplace entry is the distribution record; the registry is the discovery
  // inventory. Neither may be read as evidence that a host connects.
  assert.equal(typeof marketplaceHosts.id, "string");
  assert(registry.hosts.every((host) => host.evidenceLevel === 1));
});
