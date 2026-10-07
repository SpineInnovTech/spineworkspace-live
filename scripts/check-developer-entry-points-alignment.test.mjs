import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  checkDeveloperEntryPointsAlignment,
  runtimeSourceReferencesInfraConfig,
} from "./lib/developer-entry-points-alignment-lib.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("runtimeSourceReferencesInfraConfig detects legacy path substring", () => {
  assert.equal(runtimeSourceReferencesInfraConfig('const x = "infrastructure/config/foo.yaml";'), true);
  assert.equal(runtimeSourceReferencesInfraConfig("export const ok = 1;"), false);
});

test("passes when isolated fixture runtime trees omit infrastructure/config", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "dep-align-"));
  await mkdir(path.join(root, "services/gateway/src"), { recursive: true });
  await writeFile(path.join(root, "services/gateway/src/index.ts"), "export {};\n", "utf8");
  const violations = await checkDeveloperEntryPointsAlignment(root);
  assert.equal(violations.length, 0);
});

test("fixture repository flags violating app file (root-anchored scan)", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "dep-align-"));
  await mkdir(path.join(root, "apps/web/lib"), { recursive: true });
  await writeFile(
    path.join(root, "apps/web/lib/bad.ts"),
    'export const p = "infrastructure/config/connectors/catalog.yaml";\n',
    "utf8",
  );
  const violations = await checkDeveloperEntryPointsAlignment(root);
  assert.equal(violations.length, 1);
  assert.match(violations[0], /apps\/web\/lib\/bad\.ts/);
});

test("repository apps/services/packages omit infrastructure/config paths", async () => {
  const violations = await checkDeveloperEntryPointsAlignment(repositoryRoot);
  assert.deepEqual(violations, []);
});

test("allows allowlisted seed script path pattern", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "dep-align-"));
  await mkdir(path.join(root, "scripts"), { recursive: true });
  await writeFile(
    path.join(root, "scripts/seed-connector-catalog.ts"),
    'const p = "infrastructure/config/connectors/catalog.yaml";\n',
    "utf8",
  );
  const violations = await checkDeveloperEntryPointsAlignment(root);
  assert.equal(violations.length, 0);
});

test("fails unallowlisted script referencing infrastructure/config", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "dep-align-"));
  await mkdir(path.join(root, "scripts"), { recursive: true });
  await writeFile(
    path.join(root, "scripts/random-tool.mjs"),
    'const x = "infrastructure/config/mcp/tools-registry.yaml";\n',
    "utf8",
  );
  const violations = await checkDeveloperEntryPointsAlignment(root);
  assert.ok(violations.some((v) => v.includes("random-tool.mjs")));
});
