import assert from "node:assert/strict";
import { mkdtemp, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { checkExternalHostingBindings } from "./check-external-hosting-bindings.mjs";

test("passes when automatic Git deployment allows dev and main only and Netlify is absent", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: { "**": false, main: true, dev: true } } }),
    "utf8"
  );
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });
  await writeFile(path.join(root, ".github", "workflows", "ci.yml"), "on:\n  push:\njobs:\n  x:\n    steps: []\n", "utf8");

  const violations = await checkExternalHostingBindings(root);
  assert.deepEqual(violations, []);
});

test("fails when Git deployment is disabled", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: false } }),
    "utf8"
  );
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });

  const violations = await checkExternalHostingBindings(root);
  assert.ok(violations.some((v) => v.includes("dev/main-only automatic Git deployments")));
});

test("fails when root netlify.toml is present", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: { "**": false, main: false, dev: false } } }),
    "utf8"
  );
  await writeFile(path.join(root, "netlify.toml"), "[build]\n", "utf8");
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });

  const violations = await checkExternalHostingBindings(root);
  assert.ok(violations.some((v) => v.includes("repository root")));
});

test("fails when split-estate netlify.toml is present under apps/marketing", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: { "**": false, main: false, dev: false } } }),
    "utf8"
  );
  await mkdir(path.join(root, "apps", "admin"), { recursive: true });
  await writeFile(path.join(root, "apps", "admin", "netlify.toml"), "[build]\n", "utf8");
  await mkdir(path.join(root, "apps", "marketing"), { recursive: true });
  await writeFile(path.join(root, "apps", "marketing", "netlify.toml"), "[build]\n", "utf8");
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });

  const violations = await checkExternalHostingBindings(root);
  assert.ok(violations.some((v) => v.includes("apps/marketing/netlify.toml")));
});

test("passes Netlify estate mode when Vercel Git is fully disabled", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: { "**": false, main: false, dev: false } } }),
    "utf8"
  );
  await mkdir(path.join(root, "apps", "admin"), { recursive: true });
  await writeFile(path.join(root, "apps", "admin", "netlify.toml"), "[build]\n", "utf8");
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });
  await writeFile(path.join(root, ".github", "workflows", "ci.yml"), "on:\n  push:\njobs:\n  x:\n    steps: []\n", "utf8");

  const violations = await checkExternalHostingBindings(root);
  assert.deepEqual(violations, []);
});

for (const [name, deploymentEnabled] of [
  ["unrestricted Git deployment", true],
  ["a missing policy", undefined],
  ["a single-star filter that misses slash-named branches", { "*": false, main: true, dev: true }],
  ["an extra allowed branch", { "**": false, main: true, dev: true, staging: true }],
  ["a disabled main branch", { "**": false, main: false, dev: true }],
  ["a missing dev allowance", { "**": false, main: true }],
  ["an empty branch filter", {}],
  ["an array instead of branch rules", [false, true]],
]) {
  test(`fails for ${name}`, async () => {
    const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
    await writeFile(path.join(root, "vercel.json"), JSON.stringify({ git: { deploymentEnabled } }), "utf8");
    await mkdir(path.join(root, ".github", "workflows"), { recursive: true });
    const violations = await checkExternalHostingBindings(root);
    assert.ok(violations.some(v => v.includes("dev/main-only automatic Git deployments")));
  });
}
