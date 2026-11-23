import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { activeVersion, artifactDigest, publishFrontend } from "./publish-frontend.mjs";

const SHA = "a".repeat(40);
const PREVIOUS = "11111111-1111-1111-1111-111111111111";
const CURRENT = "22222222-2222-2222-2222-222222222222";
test("artifact digest supports contained OpenNext links and records target content", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "artifact-digest-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "packages"));
  await writeFile(join(root, "packages/runtime.js"), "first");
  await symlink("packages/runtime.js", join(root, "runtime.js"));
  const first = await artifactDigest(root);
  assert.equal(await artifactDigest(root), first);
  await writeFile(join(root, "packages/runtime.js"), "second");
  assert.notEqual(await artifactDigest(root), first);
});

for (const kind of ["absolute", "escape", "broken", "indirect-escape"]) {
  test(`artifact digest rejects ${kind} links`, async (t) => {
    const parent = await mkdtemp(join(tmpdir(), "artifact-boundary-"));
    t.after(() => rm(parent, { recursive: true, force: true }));
    const root = join(parent, "artifact");
    await mkdir(root);
    await writeFile(join(parent, "outside.js"), "outside");
    if (kind === "indirect-escape") await symlink("../outside.js", join(root, "target.js"));
    const target =
      kind === "absolute"
        ? join(parent, "outside.js")
        : kind === "escape"
          ? "../outside.js"
          : kind === "broken"
            ? "missing.js"
            : "target.js";
    await symlink(target, join(root, "link.js"));
    await assert.rejects(artifactDigest(root));
  });
}
const deployment = (version) => ({
  success: true,
  result: {
    deployments: [
      { created_on: "2026-10-27T00:00:00Z", versions: [{ version_id: version, percentage: 100 }] },
    ],
  },
});
async function fixture(t, options = {}) {
  const root = await mkdtemp(join(tmpdir(), "frontend-release-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const target of ["web", "marketing"]) {
    const dir = join(root, `apps/${target}/.open-next`);
    await mkdir(join(dir, "assets"), { recursive: true });
    await mkdir(join(dir, "server-functions"), { recursive: true });
    await writeFile(join(dir, "worker.js"), "export default {};");
    await writeFile(join(dir, "assets/index.html"), "<html>entry</html>");
    await writeFile(join(dir, "server-functions/default.mjs"), "runtime");
  }
  const calls = [];
  let active = PREVIOUS;
  let exists = !options.absent;
  let marker;
  let deleted = false;
  let settingsReads = 0;
  const env = {
    CIRCLE_SHA1: SHA,
    CLOUDFLARE_ACCOUNT_ID: "3b815e3cd31a7ce892c2c65ea8873387",
    CLOUDFLARE_API_TOKEN: "synthetic-test-token",
    FRONTEND_RELEASE_REPORT_DIR: join(root, "receipts"),
    ...options.env,
  };
  const deps = {
    root,
    env,
    readConfig: () => ({ env: { test: {
      name: "spineworkspace-marketing-test", workers_dev: false, preview_urls: false,
      routes: [{ pattern: "marketing-site.test.spineworkspace.com", custom_domain: true }],
      ...options.config,
    } } }),
    run: async (command, args) => {
      calls.push([command, ...args]);
      if (command === "git")
        return args[0] === "rev-parse" ? options.head || SHA : options.dirty || "";
      if (options.failBuild && args.some((x) => x.startsWith("build:cf:")))
        throw new Error("build failed");
      if (options.failPreflight && args.includes("--dry-run")) throw new Error("preflight failed");
      if (args.includes("opennextjs-cloudflare")) {
        if (options.failBeforeCreation) throw new Error("upload failed before mutation");
        active = CURRENT;
        exists = true;
        marker = args[args.indexOf("--message") + 1];
        if (options.breakReceipt) {
          await rm(env.FRONTEND_RELEASE_REPORT_DIR, { recursive: true });
          await writeFile(env.FRONTEND_RELEASE_REPORT_DIR, "blocked");
        }
        if (options.failDeploy) throw new Error("mutated then failed");
      }
      if (
        args[0] === "scripts/circleci/frontend-smoke.mjs" &&
        args[1] !== "--preflight" &&
        options.failSmoke
      )
        throw new Error("render failure");
      if (args.includes("rollback")) {
        assert.equal(args[args.indexOf("rollback") + 1], PREVIOUS);
        if (options.failRollback) throw new Error("rollback failed");
        active = PREVIOUS;
      }
      return "";
    },
    fetch: async (url, init = {}) => {
      calls.push(["fetch", url, init.method || "GET"]);
      const ok = (result) => ({ ok: true, status: 200, json: async () => ({ success: true, result }) });
      if (url.endsWith("/settings")) {
        settingsReads++;
        if (options.raceBeforeDeploy && settingsReads > 2) exists = true;
        if (options.absenceError) return { ok: false, status: options.absenceError,
          json: async () => ({ success: false, errors: [{ code: options.errorCode || 10007 }] }) };
        return exists ? ok({}) : { ok: false, status: 404,
          json: async () => ({ success: false, errors: [{ code: 10007 }] }) };
      }
      if (url.includes("/domains?")) {
        if (url.includes("hostname=")) return ok(options.occupiedHost ? [{ service: "other" }] : []);
        return ok(exists ? [{ service: "spineworkspace-marketing-test",
          hostname: options.foreignDomain ? "foreign.test.spineworkspace.com" : "marketing-site.test.spineworkspace.com" }] : []);
      }
      if (url.includes("/versions?")) return ok({ items: [
        { id: CURRENT, number: 1 }, ...(options.extraVersion ? [{ id: PREVIOUS, number: 2 }] : []),
      ] });
      if (url.endsWith(`/versions/${CURRENT}`)) return ok({ id: CURRENT, number: 1,
        annotations: { "workers/message": options.foreignMarker ? "foreign" : marker } });
      if (init.method === "DELETE") {
        assert.ok(exists);
        deleted = true;
        exists = false;
        return ok(null);
      }
      return {
        ok: true,
        json: async () =>
          options.noPrevious ? { success: true, result: { deployments: [] } } : deployment(active),
      };
    },
  };
  return {
    deps,
    calls,
    deleted: () => deleted,
    receipt: () =>
      readFile(join(env.FRONTEND_RELEASE_REPORT_DIR, "marketing-test.json"), "utf8").then(
        JSON.parse
      ),
  };
}
const mutates = (calls) => calls.some((c) => c.includes("opennextjs-cloudflare"));

test("deployment parser rejects missing, split and partial active versions", () => {
  assert.equal(activeVersion(deployment(PREVIOUS)), PREVIOUS);
  assert.throws(() => activeVersion({ success: false }));
  assert.throws(() => activeVersion({ success: true, result: { deployments: [] } }));
  const split = deployment(PREVIOUS);
  split.result.deployments[0].versions.push({ version_id: CURRENT, percentage: 50 });
  assert.throws(() => activeVersion(split));
  const partial = deployment(PREVIOUS);
  partial.result.deployments[0].versions[0].percentage = 99;
  assert.throws(() => activeVersion(partial));
});
for (const [name, options] of Object.entries({
  sourceMismatch: { head: "b".repeat(40) },
  dirty: { dirty: "?? unknown" },
  conflictingSource: { env: { TARGET_VERSION: "b".repeat(40) } },
  missingSource: { env: { CIRCLE_SHA1: "" } },
  wrongAccount: { env: { CLOUDFLARE_ACCOUNT_ID: "other" } },
})) {
  test(`${name} stops before build or publication`, async (t) => {
    const f = await fixture(t, options);
    await assert.rejects(publishFrontend("marketing", "test", "false", f.deps));
    assert.ok(!f.calls.some((c) => c.some((x) => x.startsWith("build:cf:"))));
    assert.ok(!mutates(f.calls));
  });
}
for (const options of [{ failBuild: true }, { failPreflight: true }, { noPrevious: true }]) {
  test(`prepublication failure ${JSON.stringify(options)} cannot upload`, async (t) => {
    const f = await fixture(t, options);
    await assert.rejects(publishFrontend("marketing", "test", "false", f.deps));
    assert.ok(!mutates(f.calls));
  });
}
for (const environment of ["test", "prod"]) {
  test(`${environment} dry run never calls remote API or upload`, async (t) => {
    const f = await fixture(t);
    const result = await publishFrontend("marketing", environment, "true", f.deps);
    assert.equal(result.published, false);
    assert.ok(!mutates(f.calls));
    assert.ok(!f.calls.some((c) => c[0] === "fetch"));
  });
}
test("TEST success records source, previous/new version and runtime artifact digest", async (t) => {
  const f = await fixture(t);
  const result = await publishFrontend("marketing", "test", "false", f.deps);
  assert.equal(result.source_sha, SHA);
  assert.equal(result.previous_version, PREVIOUS);
  assert.equal(result.published_version, CURRENT);
  assert.equal(result.status, "entry_verified");
  assert.equal((await f.receipt()).status, "entry_verified");
  await writeFile(
    join(f.deps.root, "apps/marketing/.open-next/server-functions/default.mjs"),
    "changed runtime"
  );
  const second = await publishFrontend("marketing", "test", "false", f.deps);
  assert.notEqual(result.artifact_sha256, second.artifact_sha256);
});
for (const options of [
  { failDeploy: true },
  { failSmoke: true },
  { failSmoke: true, breakReceipt: true },
  { failSmoke: true, failRollback: true },
]) {
  test(`postpublication failure ${JSON.stringify(options)} attempts exact-version rollback`, async (t) => {
    const f = await fixture(t, options);
    await assert.rejects(
      publishFrontend("marketing", "test", "false", f.deps),
      options.failRollback ? /rollback_failed/ : /rolled_back/
    );
    assert.equal(f.calls.filter((c) => c.includes("rollback")).length, 1);
    if (!options.breakReceipt)
      assert.equal(
        (await f.receipt()).status,
        options.failRollback ? "rollback_failed" : "rolled_back"
      );
  });
}
test("live production stays in the protected production executor", async (t) => {
  const f = await fixture(t);
  for (const target of ["web", "marketing"])
    await assert.rejects(publishFrontend(target, "prod", "false", f.deps), /circleci-production/);
  assert.equal(f.calls.length, 0);
});


test("explicit TEST bootstrap records the owned first version and source marker", async (t) => {
  const f = await fixture(t, { absent: true, env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
  const result = await publishFrontend("marketing", "test", "false", f.deps);
  assert.equal(result.mode, "bootstrap");
  assert.equal(result.previous_version, null);
  assert.equal(result.published_version, CURRENT);
  assert.equal(result.status, "entry_verified");
  assert.match(result.bootstrap_marker, /^spine-test-bootstrap:[a-f0-9-]+:a{40}$/);
  assert.deepEqual(result.bootstrap_hosts, ["marketing-site.test.spineworkspace.com"]);
  assert.equal(f.deleted(), false);
});

for (const [name, options] of Object.entries({
  existing: {},
  forbidden: { absent: true, absenceError: 403 },
  notFoundWrongCode: { absent: true, absenceError: 404, errorCode: 7003 },
  occupiedHostname: { absent: true, occupiedHost: true },
  appearedBeforeDeploy: { absent: true, raceBeforeDeploy: true },
  productionHostname: { absent: true, config: { routes: [{ pattern: "spineworkspace.com", custom_domain: true }] } },
  publicPreview: { absent: true, config: { workers_dev: true } },
  wrongIdentity: { absent: true, config: { name: "spineworkspace-marketing" } },
})) {
  test(`bootstrap ${name} cannot publish or delete`, async (t) => {
    const f = await fixture(t, { ...options, env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
    await assert.rejects(publishFrontend("marketing", "test", "false", f.deps));
    assert.equal(mutates(f.calls), false);
    assert.equal(f.deleted(), false);
  });
}

for (const options of [{ failDeploy: true }, { failSmoke: true }, { failSmoke: true, breakReceipt: true }]) {
  test(`owned failed bootstrap cleans up without a rollback version ${JSON.stringify(options)}`, async (t) => {
    const f = await fixture(t, { ...options, absent: true, env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
    await assert.rejects(publishFrontend("marketing", "test", "false", f.deps), /bootstrap_removed/);
    assert.equal(f.deleted(), true);
    assert.equal(f.calls.some(c => c.includes("rollback")), false);
  });
}
for (const options of [{ foreignMarker: true }, { extraVersion: true }, { foreignDomain: true }]) {
  test(`bootstrap ownership conflict refuses cleanup ${JSON.stringify(options)}`, async (t) => {
    const f = await fixture(t, { ...options, absent: true, env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
    await assert.rejects(publishFrontend("marketing", "test", "false", f.deps), /bootstrap_cleanup_blocked/);
    assert.equal(f.deleted(), false);
  });
}
test("failed bootstrap before upload confirms absence without deletion", async (t) => {
  const f = await fixture(t, { absent: true, failBeforeCreation: true, env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
  await assert.rejects(publishFrontend("marketing", "test", "false", f.deps), /bootstrap_not_created/);
  assert.equal(f.deleted(), false);
});
test("bootstrap cannot target production, including dry runs", async (t) => {
  const f = await fixture(t, { env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
  await assert.rejects(publishFrontend("marketing", "prod", "true", f.deps), /restricted to TEST/);
  assert.equal(f.calls.length, 0);
});
test("bootstrap dry run never reads or changes remote resources", async (t) => {
  const f = await fixture(t, { env: { FRONTEND_TEST_BOOTSTRAP: "true" } });
  const result = await publishFrontend("marketing", "test", "true", f.deps);
  assert.equal(result.published, false);
  assert.equal(f.calls.some(c => c[0] === "fetch"), false);
});

test("frontend publication builds workspace dependencies before the Cloudflare build", async (t) => {
  const f = await fixture(t);
  await publishFrontend("marketing", "test", "false", f.deps);
  const steps = f.calls.map((call) => call.join(" "));
  const dependencies = steps.indexOf("pnpm exec turbo run build --filter=@spineworkspace/marketing^...");
  const build = steps.indexOf("pnpm --filter @spineworkspace/marketing run build:cf:test");
  assert.ok(dependencies >= 0 && build > dependencies, steps.join("\n"));
});
