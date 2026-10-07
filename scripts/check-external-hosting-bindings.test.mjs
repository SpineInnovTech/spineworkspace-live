import assert from "node:assert/strict";
import { mkdtemp, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { checkExternalHostingBindings } from "./check-external-hosting-bindings.mjs";

test("passes with vercel guard and no netlify.toml", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: false } }),
    "utf8"
  );
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });
  await writeFile(path.join(root, ".github", "workflows", "ci.yml"), "on:\n  push:\njobs:\n  x:\n    steps: []\n", "utf8");

  const violations = await checkExternalHostingBindings(root);
  assert.deepEqual(violations, []);
});

test("fails when netlify.toml is present", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "hosting-bindings-"));
  await writeFile(
    path.join(root, "vercel.json"),
    JSON.stringify({ git: { deploymentEnabled: false } }),
    "utf8"
  );
  await writeFile(path.join(root, "netlify.toml"), "[build]\n", "utf8");
  await mkdir(path.join(root, ".github", "workflows"), { recursive: true });

  const violations = await checkExternalHostingBindings(root);
  assert.ok(violations.some((v) => v.includes("netlify.toml")));
});
