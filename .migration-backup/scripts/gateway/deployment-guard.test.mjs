import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

import {
  decideDeployment,
  hashBindingManifest,
  hashGatewaySurface,
  listGatewayInputFiles,
  buildDeploymentRecord,
} from "./deployment-guard.mjs";

test("skips when the recorded hash matches and deploys when it does not", () => {
  assert.equal(decideDeployment("abc", "").action, "deploy");
  assert.equal(decideDeployment("abc", "abc").action, "skip");
  assert.match(decideDeployment("abc", "abc").reason, /SKIP|matches/i);
  assert.equal(decideDeployment("abc", "def").action, "deploy");
});

test("hashes gateway source and direct packages, not apps, docs, or the lockfile", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "gw-guard-"));
  await writeTree(root, {
    "services/gateway/src/index.ts": "export const gateway = 1;\n",
    "services/gateway/wrangler.toml": 'name = "spineworkspace-gateway"\n[[services]]\nbinding = "SPINE"\nservice = "spine"\n',
    "services/admin/src/index.ts": "export const admin = 1;\n",
    "packages/types/src/index.ts": "export type Id = string;\n",
    "packages/unrelated/src/index.ts": "export const no = 1;\n",
    "apps/web/app/page.tsx": "export default function Page() { return null }\n",
    "apps/marketing/app/page.tsx": "export default function Page() { return null }\n",
    "pnpm-lock.yaml": "lockfileVersion: 9\n",
    "docs/CHANGELOG.md": "# changelog\n",
    "sql-migrations/099_gateway_contract.sql": "-- gateway\n",
    "sql-migrations/010_other.sql": "-- other\n",
  });

  const files = await listGatewayInputFiles(root);
  assert.ok(files.includes("services/gateway/src/index.ts"));
  assert.ok(files.includes("services/admin/src/index.ts"));
  assert.ok(files.includes("packages/types/src/index.ts"));
  assert.ok(files.includes("sql-migrations/099_gateway_contract.sql"));
  assert.equal(files.some((file) => file.startsWith("apps/")), false);
  assert.equal(files.includes("pnpm-lock.yaml"), false);
  assert.equal(files.includes("docs/CHANGELOG.md"), false);
  assert.equal(files.includes("sql-migrations/010_other.sql"), false);
  assert.equal(files.includes("packages/unrelated/src/index.ts"), false);

  const first = await hashGatewaySurface(root);
  const second = await hashGatewaySurface(root);
  assert.equal(first.hash, second.hash);

  await writeFile(path.join(root, "apps/web/app/page.tsx"), "export default function Page() { return 'changed' }\n");
  const afterAppChange = await hashGatewaySurface(root);
  assert.equal(afterAppChange.hash, first.hash);

  await writeFile(path.join(root, "services/gateway/src/index.ts"), "export const gateway = 2;\n");
  const afterGatewayChange = await hashGatewaySurface(root);
  assert.notEqual(afterGatewayChange.hash, first.hash);
});

test("binding manifest hash follows binding declarations", () => {
  const before = hashBindingManifest(`
name = "spineworkspace-gateway"
[[services]]
binding = "SPINE"
service = "spine"
`);
  const renamed = hashBindingManifest(`
name = "spineworkspace-gateway"
[[services]]
binding = "SPINE"
service = "spine-v2"
`);
  const commentOnly = hashBindingManifest(`
# comment
name = "spineworkspace-gateway"
[[services]]
binding = "SPINE"
service = "spine"
`);
  assert.notEqual(before, renamed);
  assert.equal(before, commentOnly);
});

test("deployment record keeps the previous environment when one environment is promoted", () => {
  const record = buildDeploymentRecord({
    existing: {
      environments: {
        test: { sourceConfigHash: "test-hash", productionRoute: "gateway.test.spineworkspace.com" },
      },
    },
    environment: "prod",
    sourceSha: "abc123",
    sourceConfigHash: "prod-hash",
    bindingManifestHash: "bind",
    artifactVersionId: "gateway-prod-hash",
    deployedAt: "2026-10-01T00:00:00.000Z",
  });
  assert.equal(record.environments.test.sourceConfigHash, "test-hash");
  assert.equal(record.environments.prod.sourceSha, "abc123");
  assert.equal(record.environments.prod.productionRoute, "gateway.spineworkspace.com");
  assert.equal(record.environments.prod.artifactVersionId, "gateway-prod-hash");
});

async function writeTree(root, files) {
  for (const [relative, contents] of Object.entries(files)) {
    const absolute = path.join(root, relative);
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, contents);
  }
}
