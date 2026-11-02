import assert from "node:assert/strict";
import test from "node:test";
import { commandsFor, packageForFile, planChecks } from "./pre-commit-changed-packages.mjs";

test("maps a source file to its workspace package and ignores docs", () => {
  const pkg = packageForFile("packages/capability/src/resolver.ts");
  assert.equal(pkg?.name, "@spineworkspace/capability");
  assert.equal(packageForFile("docs/canonical/README.md"), null);
  assert.equal(packageForFile("README.md"), null);
  assert.equal(packageForFile("docs/codex-sessions/example/packages/web/src/index.ts"), null);
});

test("plans lint and incremental typecheck only for touched packages", () => {
  const [group] = planChecks([
    "packages/capability/src/resolver.ts",
    "packages/capability/README.md",
    "apps/web/lib/connect/runtime.ts",
  ]);
  assert.equal(group.name, "@spineworkspace/capability");
  const commands = commandsFor(group);
  assert.equal(commands.some(([, args]) => args[1] === "eslint"), false);
  const typecheck = commands.find(([, args]) => args[1] === "tsc");
  assert.ok(typecheck);
  assert.ok(typecheck[1].includes("--incremental"));
  assert.equal(planChecks([
    "packages/capability/src/resolver.ts",
    "apps/web/lib/connect/runtime.ts",
  ]).length, 2);
});
