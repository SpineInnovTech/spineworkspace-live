import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PKG = "packages/spineworkspace-mcp-tool-connector";

/**
 * The legacy direct-D1 MCP prototype is retired (RETIRED.md). These assertions make restoring it a
 * deliberate act: it cannot quietly regain a Worker config or be registered as a release unit.
 */
test("retired legacy MCP tool connector stays out of the deployable estate", () => {
  assert.equal(existsSync(path.join(ROOT, PKG, "wrangler.toml")), false, "wrangler.toml must stay removed");

  const catalog = JSON.parse(readFileSync(path.join(ROOT, "config/deployments/deployable-catalog.json"), "utf8"));
  const entries = catalog.entries ?? catalog.items ?? catalog;
  assert.deepEqual(entries.filter((entry) => entry.source === PKG), [], "catalog must not list the package");

  const ownership = JSON.parse(readFileSync(path.join(ROOT, "config/deployments/deployment-ownership.json"), "utf8"));
  const units = ownership.units ?? [];
  assert.deepEqual(units.filter((unit) => unit.path === PKG), [], "ownership must not register it");
});

test("retirement keeps its reasoning in the package", () => {
  const notes = readFileSync(path.join(ROOT, PKG, "RETIRED.md"), "utf8");
  assert.match(notes, /not\*\* a deployable runtime/);
  assert.match(notes, /get_context_continuity/);
});
