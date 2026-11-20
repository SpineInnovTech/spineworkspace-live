import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { assertFrontendVersionBindings, frontendReleaseMessage, uploadedFrontendVersion, preflightFrontend } from "./frontend-version.mjs";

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
    {name:"AUTH_COOKIE_DOMAIN",type:"plain_text",text:"spineworkspace.com"},
    {name:"PLATFORM_CONSOLE_URL",type:"plain_text",text:"https://platform.spineworkspace.com"},
  ];
  assert.doesNotThrow(() => assertFrontendVersionBindings("web", {resources:{bindings}}));
  for (const binding of bindings) {
    const without = bindings.filter(item => item.name !== binding.name);
    assert.throws(() => assertFrontendVersionBindings("web", {resources:{bindings:without}}), new RegExp(binding.name));
  }
  assert.throws(() => assertFrontendVersionBindings("web", {resources:{bindings:[...bindings.filter(binding => binding.name !== "NEXT_PUBLIC_NEON_AUTH_URL"),{name:"NEXT_PUBLIC_NEON_AUTH_URL",type:"secret_text"}]}}), /NEXT_PUBLIC_NEON_AUTH_URL/);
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

const platformBindings = [
  { name: "IW_ONBOARDING_SECRET", type: "secret_text" },
  ...Object.entries({ ENVIRONMENT: "production", IW_GATEWAY_URL: "https://gateway.spineworkspace.com",
    ONE_ACCESS_LOGIN_URL: "https://app.spineworkspace.com/login", AUTH_COOKIE_DOMAIN: "spineworkspace.com",
    PLATFORM_BOARD_PERSISTENCE: "disabled",
    NEON_AUTH_URL: "https://ep-aged-tooth-awmhna1n.neonauth.c-12.us-east-1.aws.neon.tech/neondb/auth" }).map(([name, text]) => ({ name, text, type: "plain_text" })),
];
test("Platform activation requires the production handoff and rejects unverified persistence", () => {
  assert.doesNotThrow(() => assertFrontendVersionBindings("platform", { resources: { bindings: platformBindings } }));
  for (const binding of platformBindings) {
    assert.throws(() => assertFrontendVersionBindings("platform", { resources: { bindings: platformBindings.filter(b => b !== binding) } }), new RegExp(binding.name));
    if (binding.type === "plain_text") assert.throws(() => assertFrontendVersionBindings("platform", { resources: { bindings: platformBindings.map(b => b === binding ? { ...b, text: "other" } : b) } }), new RegExp(binding.name));
  }
  assert.throws(() => assertFrontendVersionBindings("platform", { resources: { bindings: [...platformBindings, { name: "DATABASE_URL", type: "secret_text" }] } }), /separately verified persistence/);
});
test("Platform first-install is an explicit prerequisite, never a permission or network-error fallback", async () => {
  const { CloudflareHttpError } = await import("./frontend-routes.mjs");
  await assert.rejects(preflightFrontend("platform", async () => { throw new CloudflareHttpError(404); }, "account"), /reviewed unrouted bootstrap/);
  for (const error of [new CloudflareHttpError(403), new Error("network unavailable")])
    await assert.rejects(preflightFrontend("platform", async () => { throw error; }, "account"), candidate => candidate === error);
  await assert.rejects(preflightFrontend("web", async () => { throw new CloudflareHttpError(404); }, "account"), /HTTP 404/);
});
test("Platform bootstrap must retain shared sign-in and no public preview routes", async () => {
  const request = async (_method, path) => path.endsWith("/settings") ? { bindings: platformBindings } : { enabled: false, previews_enabled: false };
  await preflightFrontend("platform", request, "account");
  await assert.rejects(preflightFrontend("platform", async (_method, path) => path.endsWith("/settings") ? { bindings: [] } : {}, "account"), /IW_ONBOARDING_SECRET/);
  for (const flags of [{ enabled: true, previews_enabled: false }, { enabled: false, previews_enabled: true }, {}])
    await assert.rejects(preflightFrontend("platform", async (method, path) => path.endsWith("/subdomain") ? flags : request(method, path), "account"), /must be disabled/);
});
