import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { checkGovernedUrlLiterals } from "./check-governed-url-literals.mjs";

test("passes when strict files omit spineworkspace URLs", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "url-literals-"));
  await mkdir(path.join(root, "apps/marketing/lib"), { recursive: true });
  await writeFile(
    path.join(root, "apps/marketing/lib/workspace-lenses.ts"),
    'import { SPINE_WORKSPACE_APEX } from "./runtime-url-bindings";\nexport const x = SPINE_WORKSPACE_APEX;\n',
    "utf8"
  );
  await writeFile(
    path.join(root, "apps/marketing/proxy.ts"),
    'export function proxy() { return; }\n',
    "utf8"
  );

  const violations = await checkGovernedUrlLiterals(root);
  assert.deepEqual(violations, []);
});

test("fails when proxy embeds a product URL", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "url-literals-"));
  await mkdir(path.join(root, "apps/marketing/lib"), { recursive: true });
  await writeFile(
    path.join(root, "apps/marketing/lib/workspace-lenses.ts"),
    "export const ok = true;\n",
    "utf8"
  );
  await writeFile(
    path.join(root, "apps/marketing/proxy.ts"),
    'const u = "https://auth.spineworkspace.com";\n',
    "utf8"
  );

  const violations = await checkGovernedUrlLiterals(root);
  assert.ok(violations.some((v) => v.includes("proxy.ts")));
});

test("does not flag the repository when the marketing entry files are absent or clean", async () => {
  assert.deepEqual(await checkGovernedUrlLiterals(), []);
});
