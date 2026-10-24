import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  artifactHash,
  assertPublisher,
  currentVersion,
  releaseFrontend,
  rollbackFrontend,
  inspectFrontend,
  WORKFLOW,
} from "./frontend-release.mjs";

const source = "2".repeat(40),
  previousSource = "1".repeat(40);
const previous = "11111111-1111-1111-1111-111111111111",
  uploaded = "22222222-2222-2222-2222-222222222222",
  concurrent = "33333333-3333-3333-3333-333333333333";
function fixture(options = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "frontend-fence-"));
  const app = path.join(root, "apps/web"),
    output = path.join(root, "release/receipt.json");
  mkdirSync(path.join(app, ".open-next/assets"), { recursive: true });
  writeFileSync(
    path.join(app, "wrangler.jsonc"),
    '{"name":"web-dev","account_id":"' + "a".repeat(32) + '","env":{"prod":{"name":"web"}}}'
  );
  writeFileSync(
    path.join(app, ".open-next/worker.js"),
    "export default {fetch(){return new Response('built')}}"
  );
  writeFileSync(path.join(app, ".open-next/assets/style.css"), "body{color:navy}");
  const env = {
    GITHUB_ACTIONS: "true",
    GITHUB_EVENT_NAME: "workflow_dispatch",
    GITHUB_WORKFLOW: WORKFLOW,
    GITHUB_REPOSITORY: "SpineInnovTech/spineworkspace-live",
    GITHUB_REF: "refs/heads/main",
    GITHUB_SHA: source,
    FRONTEND_RELEASE_SHA: source,
    FRONTEND_EXPECTED_ACTIVE_VERSION: previous,
    CLOUDFLARE_ACCOUNT_ID: "a".repeat(32),
    GITHUB_RUN_ID: "123",
  };
  const originalArtifact = artifactHash(root, "web").sha256;
  const calls = [];
  let active = previous,
    uploadedState = false;
  const git = (...args) => {
    calls.push({ git: args });
    if (args[0] === "rev-parse") return options.head || source;
    if (args[0] === "status")
      return options.dirty || (options.dirtyAfterUpload && uploadedState) ? " M changed.tsx" : "";
    if (
      args[0] === "merge-base" &&
      ((options.notOnMain && args[3] === "origin/main") ||
        (options.diverged && args[2] === previousSource))
    )
      throw Error("Source is not an ancestor");
    return "";
  };
  const upload = async () => {
    calls.push({ upload: true });
    uploadedState = true;
    if (options.changeArtifact)
      writeFileSync(path.join(app, ".open-next/assets/style.css"), "body{color:red}");
    if (options.changeConfig)
      writeFileSync(path.join(app, "wrangler.jsonc"), '{"env":{"prod":{"name":"other"}}}');
    if (options.concurrent) active = concurrent;
    return { id: uploaded, worker: options.wrongWorker ? "other" : "web" };
  };
  const request = async (method, suffix, body) => {
    calls.push({ method, suffix, body });
    if (suffix.endsWith("/deployments")) {
      if (method === "GET")
        return {
          deployments: [
            { created_on: "2026-10-24", versions: [{ version_id: active, percentage: 100 }] },
          ],
        };
      active = body.versions[0].version_id;
      return { id: "deployment" };
    }
    if (suffix.endsWith(previous))
      return { annotations: options.unknownSource ? {} : { "workers/commit_sha": previousSource } };
    if (suffix.endsWith(uploaded))
      return {
        annotations: {
          "workers/commit_sha": options.wrongSource ? previousSource : source,
          "workers/message": `artifact=${originalArtifact}`,
        },
      };
    throw Error("Unexpected request");
  };
  return {
    root,
    output,
    env,
    calls,
    git,
    upload,
    request,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}
async function withFixture(options, callback) {
  const f = fixture(options);
  try {
    await callback(f);
  } finally {
    f.cleanup();
  }
}
const activate = (f) => releaseFrontend({ ...f, target: "web", now: () => "2026-10-24T00:00:00Z" });
const publications = (f) => f.calls.filter((call) => call.method === "POST");

test("source-bound inactive upload is fenced and retains its exact rollback receipt", async () =>
  withFixture({}, async (f) => {
    const receipt = await activate(f);
    assert.equal(receipt.status, "verified");
    assert.equal(receipt.sourceSha, source);
    assert.equal(receipt.previousVersion, previous);
    assert.equal(receipt.previousSourceSha, previousSource);
    assert.equal(receipt.versionId, uploaded);
    assert.match(receipt.artifact.sha256, /^[a-f0-9]{64}$/);
    assert.deepEqual(JSON.parse(readFileSync(f.output, "utf8")), receipt);
    const post = f.calls.findIndex((call) => call.method === "POST");
    assert.equal(f.calls[post - 1].suffix, "web/deployments");
    assert.equal(f.calls[post - 1].method, "GET");
    assert.equal(publications(f).length, 1);
  }));
for (const [label, options, expected] of [
  ["dirty source", { dirty: true }, /dirty/],
  ["checkout SHA mismatch", { head: previousSource }, /Checked-out/],
  ["source outside main", { notOnMain: true }, /ancestor/],
  ["divergent older release", { diverged: true }, /ancestor/],
  ["unrecorded live source", { unknownSource: true }, /active version source/],
  ["concurrent release after upload", { concurrent: true }, /Concurrent/],
  ["wrong Worker upload", { wrongWorker: true }, /different frontend Worker/],
  ["wrong source upload", { wrongSource: true }, /validated source/],
  ["artifact changed after build", { changeArtifact: true }, /artifact\/config changed/],
  ["Wrangler config changed after build", { changeConfig: true }, /artifact\/config changed/],
  ["source changed after upload", { dirtyAfterUpload: true }, /dirty/],
])
  test(`${label} never activates production traffic`, async () =>
    withFixture(options, async (f) => {
      await assert.rejects(activate(f), expected);
      assert.equal(publications(f).length, 0);
    }));
test("a stale approved Worker version is rejected before upload", async () =>
  withFixture({}, async (f) => {
    f.env.FRONTEND_EXPECTED_ACTIVE_VERSION = concurrent;
    await assert.rejects(activate(f), /Stale release/);
    assert.equal(
      f.calls.some((call) => call.upload),
      false
    );
    assert.equal(publications(f).length, 0);
  }));
test("other CI, feature branches and stale workflow SHA cannot become frontend publishers", () => {
  const valid = fixture();
  try {
    for (const change of [
      { GITHUB_ACTIONS: "false" },
      { GITHUB_WORKFLOW: "Other publisher" },
      { GITHUB_EVENT_NAME: "push" },
      { GITHUB_REF: "refs/heads/work" },
      { GITHUB_REPOSITORY: "SpineInnovLabs/spineworkspace-live" },
      { FRONTEND_RELEASE_SHA: previousSource },
    ])
      assert.throws(() => assertPublisher({ ...valid.env, ...change }));
  } finally {
    valid.cleanup();
  }
});
test("ambiguous split traffic is not treated as one approved base version", () => {
  assert.throws(
    () =>
      currentVersion({
        deployments: [
          {
            created_on: "now",
            versions: [
              { version_id: previous, percentage: 50 },
              { version_id: uploaded, percentage: 50 },
            ],
          },
        ],
      }),
    /one active/
  );
});
test("rollback restores only the recorded previous version while the released version is still active", async () =>
  withFixture({}, async (f) => {
    const receipt = await activate(f);
    f.env.FRONTEND_EXPECTED_ACTIVE_VERSION = uploaded;
    const restored = await rollbackFrontend({ ...f, target: "web", receipt });
    assert.equal(restored.status, "rolled-back");
    assert.equal(publications(f).at(-1).body.versions[0].version_id, previous);
  }));
test("rollback cannot overwrite a concurrent deployment or use another Worker's receipt", async () =>
  withFixture({}, async (f) => {
    const receipt = await activate(f);
    f.env.FRONTEND_EXPECTED_ACTIVE_VERSION = uploaded;
    await assert.rejects(
      rollbackFrontend({ ...f, target: "web", receipt: { ...receipt, worker: "other" } }),
      /recorded release receipt/
    );
    f.env.FRONTEND_EXPECTED_ACTIVE_VERSION = concurrent;
    await assert.rejects(
      rollbackFrontend({ ...f, target: "web", receipt }),
      /another frontend version/
    );
    assert.equal(publications(f).length, 1);
  }));

test("read-only preflight reports the exact active source and version without publication", async () =>
  withFixture({}, async (f) => {
    const result = await inspectFrontend({ ...f, target: "web" });
    assert.equal(result.activeVersion, previous);
    assert.equal(result.activeSourceSha, previousSource);
    assert.equal(publications(f).length, 0);
    assert.equal(
      f.calls.some((call) => call.upload),
      false
    );
  }));
test("artifact hashing supports internal pnpm directory links but refuses external build dependencies", async () =>
  withFixture({}, async (f) => {
    const base = path.join(f.root, "apps/web/.open-next");
    mkdirSync(path.join(base, "modules"));
    writeFileSync(path.join(base, "modules/library.js"), "export{}");
    symlinkSync("modules", path.join(base, "alias"));
    const first = artifactHash(f.root, "web").sha256;
    writeFileSync(path.join(base, "modules/library.js"), "export const changed=true");
    assert.notEqual(artifactHash(f.root, "web").sha256, first);
    symlinkSync(f.root, path.join(base, "outside"));
    assert.throws(() => artifactHash(f.root, "web"), /outside its build directory/);
  }));
