import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { assertFrontendVersionBindings, frontendReleaseMessage, uploadedFrontendVersion } from "./frontend-version.mjs";

test("activation selects only the version uploaded for the immutable candidate", () => {
  const sha = "a".repeat(40), tag = "release-attempt";
  const version = {id:"12345678-1234-1234-1234-123456789012", annotations:{"workers/tag":tag,"workers/message":frontendReleaseMessage(sha)}};
  assert.equal(uploadedFrontendVersion({items:[version]}, tag, sha), version.id);
  for (const items of [[], [version,version], [{...version,id:"invalid"}], [{...version,annotations:{"workers/tag":tag,"workers/message":"other commit"}}]])
    assert.throws(() => uploadedFrontendVersion({items}, tag, sha));
});

test("uploaded frontend versions carry the auth and route bindings before activation", () => {
  const bindings = [
    {name:"GATEWAY",type:"service"},
    {name:"PROJECTION_CANVAS",type:"service"},
    {name:"PIPELINE",type:"service",service:"spineworkspace-pipeline",entrypoint:"MemoryReviewService"},
    {name:"IW_ONBOARDING_SECRET",type:"secret_text"},
    {name:"NEON_AUTH_URL",type:"plain_text"},
    {name:"NEXT_PUBLIC_NEON_AUTH_URL",type:"plain_text"},
  ];
  assert.doesNotThrow(() => assertFrontendVersionBindings("web", {resources:{bindings}}));
  for (const binding of bindings) {
    const without = bindings.filter(item => item.name !== binding.name);
    assert.throws(() => assertFrontendVersionBindings("web", {resources:{bindings:without}}), new RegExp(binding.name));
  }
  assert.throws(() => assertFrontendVersionBindings("web", {resources:{bindings:[...bindings.slice(0,-1),{name:"NEXT_PUBLIC_NEON_AUTH_URL",type:"secret_text"}]}}), /NEXT_PUBLIC_NEON_AUTH_URL/);
  for (const override of [{entrypoint:undefined}, {entrypoint:"default"}, {service:"pipeline-test"}]) {
    assert.throws(() => assertFrontendVersionBindings("web", {resources:{bindings:bindings.map(binding => binding.name === "PIPELINE" ? {...binding,...override} : binding)}}), /private MemoryReviewService/);
  }
  assert.doesNotThrow(() => assertFrontendVersionBindings("marketing", {resources:{bindings:[{name:"WEB_APP_URL",type:"plain_text"}]}}));
  assert.throws(() => assertFrontendVersionBindings("marketing", {resources:{bindings:[]}}), /WEB_APP_URL/);
});

test("release annotations reject non-SHA shell input", () => {
  for (const sha of [undefined, "abc", "a".repeat(40) + ";echo", "a".repeat(40) + " extra"])
    assert.throws(() => frontendReleaseMessage(sha), /immutable source SHA/);
});

test("the release annotation survives the pinned OpenNext shell passthrough as one argument", async () => {
  const root = resolve(import.meta.dirname, "../..");
  const { runWrangler } = await import(pathToFileURL(join(root, "apps/web/node_modules/@opennextjs/cloudflare/dist/cli/commands/utils/run-wrangler.js")));
  const directory = mkdtempSync(join(tmpdir(), "frontend-argv-"));
  try {
    const packager = join(directory, "pnpm");
    // The child only records argv: no Wrangler execution or network authority.
    writeFileSync(packager, '#!/usr/bin/env node\nconsole.log(JSON.stringify(process.argv.slice(2)));\n', { mode: 0o700 });
    const sha = "a".repeat(40);
    const message = execFileSync(process.execPath, [join(root, "scripts/release/frontend-version.mjs"), "message", sha], { encoding: "utf8" }).trim();
    const result = runWrangler({packager, monorepoRoot:root}, ["versions upload", "--tag", "release-attempt", "--message", message], {logging:"none"});
    assert.equal(result.success, true);
    assert.deepEqual(JSON.parse(result.stdout), ["exec", "wrangler", "versions", "upload", "--tag", "release-attempt", "--message", message]);
    const version = {id:"12345678-1234-1234-1234-123456789012", annotations:{"workers/tag":"release-attempt","workers/message":message}};
    assert.equal(uploadedFrontendVersion({items:[version]}, "release-attempt", sha), version.id);
  } finally { rmSync(directory, {recursive:true, force:true}); }
});
