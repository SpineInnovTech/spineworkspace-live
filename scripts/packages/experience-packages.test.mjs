import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const EXPERIENCE = ["platform-ui", "spine-fabric-ui", "agentic-home-ui", "workbench-ui", "governance-ui", "marketplace-ui"];
const registry = JSON.parse(readFileSync(path.join(ROOT, "config/packages/public-packages.json"), "utf8"));

function sources(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...sources(full));
    else if (/\.(ts|tsx|mts|mjs|js)$/.test(name)) out.push(full);
  }
  return out;
}

test("experience packages are private and listed as private product packages (ADR-2026-12-02-03)", () => {
  const privateNames = new Set(registry.private.map((e) => e.name));
  for (const name of [...EXPERIENCE, "app-shell"]) {
    const manifest = JSON.parse(readFileSync(path.join(ROOT, "packages", name, "package.json"), "utf8"));
    assert.equal(manifest.private, true, name);
    assert.ok(privateNames.has(`@spineworkspace/${name}`), `${name} is not listed as private`);
    assert.ok(!registry.packages.some((p) => p.name === `@spineworkspace/${name}`), `${name} must not be on the public list`);
  }
});

test("experience packages never import an app or Platform Admin code", () => {
  for (const name of EXPERIENCE) {
    for (const file of sources(path.join(ROOT, "packages", name, "src"))) {
      const text = readFileSync(file, "utf8");
      assert.doesNotMatch(text, /from ["'](?:\.\.\/)+apps\//, file);
      assert.doesNotMatch(text, /from ["']@spineworkspace\/(?:admin|operator-auth)/, file);
    }
  }
});

test("the design system stays presentational: it does not depend on the SDK", () => {
  const manifest = JSON.parse(readFileSync(path.join(ROOT, "packages/design-system/package.json"), "utf8"));
  const deps = { ...manifest.dependencies, ...manifest.peerDependencies };
  assert.ok(!("@spineworkspace/sdk" in deps), "design-system must not depend on @spineworkspace/sdk");
});
