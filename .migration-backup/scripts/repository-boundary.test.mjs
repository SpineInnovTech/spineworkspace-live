import assert from "node:assert/strict";
import test from "node:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  BOUNDARY_LEDGER,
  BOUNDARY_MANIFEST,
  boundaryViolations,
  compareWithLedger,
  formatLedger,
  ledgerLine,
  loadBoundaryManifest,
  scanRepositoryBoundary,
  specifiersOf,
  summarizeBoundary,
} from "./lib/repository-boundary.mjs";

const REPOSITORY = fileURLToPath(new URL("../", import.meta.url));

/**
 * The fixture's product app is `apps/shop`, never a real product app path:
 * this file is itself scanned as platform-side code, so import-shaped fixture
 * text must not resolve into the real repository's product apps.
 */
function fixture(files) {
  const root = mkdtempSync(join(tmpdir(), "spine-boundary-"));
  const write = (path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof content === "string" ? content : JSON.stringify(content));
  };
  write(BOUNDARY_MANIFEST, {
    schema: "spineworkspace/repository-boundary/v1",
    platform: "Spine Intelligence Platform",
    productApps: { "apps/shop": { product: "Workbench", destination: "product repository", status: "extracting" } },
    publishedSurface: ["@fixture/sdk", "@fixture/contracts"],
    platformScanRoots: ["apps", "services", "packages", "scripts"],
  });
  write("apps/shop/package.json", { name: "@fixture/shop", dependencies: { "@fixture/sdk": "workspace:*", react: "19" } });
  write("apps/platform/package.json", { name: "@fixture/platform" });
  write("packages/sdk/package.json", { name: "@fixture/sdk" });
  write("packages/contracts/package.json", { name: "@fixture/contracts" });
  write("packages/capability/package.json", { name: "@fixture/capability" });
  write("services/gateway/package.json", { name: "@fixture/gateway" });
  for (const [path, content] of Object.entries(files)) write(path, content);
  return { root, write, scan: () => scanRepositoryBoundary(root).entries.map(ledgerLine) };
}

function withFixture(files, run) {
  const repository = fixture(files);
  try {
    return run(repository);
  } finally {
    rmSync(repository.root, { recursive: true, force: true });
  }
}

test("a product app that uses only the published surface and its own files has no exceptions", () => {
  withFixture({
    "apps/shop/lib/client.ts": `import { client } from "@fixture/sdk/browser";\nimport type { Thing } from "@fixture/contracts";\nimport { local } from "./local";\nimport { shared } from "../components/shared";\nimport React from "react";`,
    "apps/platform/lib/console.ts": `import { client } from "@fixture/sdk";\nimport { fabric } from "@fixture/capability";`,
    "services/gateway/src/index.ts": `import { fabric } from "@fixture/capability";`,
  }, ({ scan }) => assert.deepEqual(scan(), []));
});

test("records each kind of product-side exception once per file and target", () => {
  withFixture({
    "apps/shop/package.json": { name: "@fixture/shop", dependencies: { "@fixture/capability": "workspace:*", "@fixture/sdk": "workspace:*" } },
    "apps/shop/app/api/prepare/route.ts": `import { fabric } from "@fixture/capability";\nimport type { Plan } from "@fixture/capability/plan";\nconst lazy = () => import("@fixture/capability");`,
    "apps/shop/app/api/prepare/route.test.ts": `import gateway from "../../../../../services/gateway/src/index";\nconst other = require("../../../../platform/lib/entry");`,
  }, ({ scan }) => assert.deepEqual(scan(), [
    "declares\tapps/shop/package.json\t@fixture/capability",
    "escapes\tapps/shop/app/api/prepare/route.test.ts\tapps/platform/lib/entry",
    "escapes\tapps/shop/app/api/prepare/route.test.ts\tservices/gateway/src/index",
    "imports\tapps/shop/app/api/prepare/route.ts\t@fixture/capability",
  ]));
});

test("records platform-side imports of a product app by path and by package name", () => {
  withFixture({
    "scripts/verify-journey.mjs": `const route = await import("../apps/shop/app/api/prepare/route.ts");`,
    "services/gateway/src/web.test.ts": `import config from "../../../apps/shop/next.config.mjs";\nimport { page } from "@fixture/shop/lib/page";`,
    "apps/shop/lib/own.ts": `import { other } from "./other";`,
  }, ({ scan }) => assert.deepEqual(scan(), [
    "inbound\tscripts/verify-journey.mjs\tapps/shop/app/api/prepare/route.ts",
    "inbound\tservices/gateway/src/web.test.ts\t@fixture/shop",
    "inbound\tservices/gateway/src/web.test.ts\tapps/shop/next.config.mjs",
  ]));
});

test("a published-surface package must be public and closed under its workspace dependencies", () => {
  withFixture({
    "packages/sdk/package.json": { name: "@fixture/sdk", private: true },
    "packages/contracts/package.json": { name: "@fixture/contracts", dependencies: { "@fixture/capability": "workspace:*", "@fixture/sdk": "workspace:*", zod: "4" } },
  }, ({ scan }) => assert.deepEqual(scan(), [
    "surface\tpackages/contracts/package.json\t@fixture/capability",
    "surface\tpackages/sdk/package.json\tprivate",
  ]));
});

test("ignores build output, dependencies and import-shaped text inside strings", () => {
  withFixture({
    "apps/shop/.next/server/chunk.js": `import x from "@fixture/capability";`,
    "apps/shop/node_modules/pkg/index.js": `require("@fixture/capability");`,
    "scripts/check.mjs": `if (line.includes('from "@fixture/shop"')) fail();`,
  }, ({ scan }) => assert.deepEqual(scan(), []));
  assert.deepEqual(specifiersOf(`export * from "a";\nimport "b";\nimport {\n  c,\n} from 'c';\nconst d = await import(\n  "d"\n);`), ["a", "b", "c", "d"]);
});

test("the ledger must match exactly: new coupling and already-removed coupling both fail", () => {
  withFixture({
    "apps/shop/lib/a.ts": `import { fabric } from "@fixture/capability";`,
  }, ({ root, write }) => {
    assert.deepEqual(boundaryViolations(root), [`${BOUNDARY_LEDGER}: missing ledger`]);
    const { entries } = scanRepositoryBoundary(root);
    write(BOUNDARY_LEDGER, formatLedger(entries));
    assert.deepEqual(boundaryViolations(root), []);

    write("apps/shop/lib/b.ts", `import { fabric } from "@fixture/capability";`);
    assert.equal(boundaryViolations(root).length, 1);
    assert.match(boundaryViolations(root)[0], /^new coupling across the platform\/product boundary: apps\/shop\/lib\/b\.ts → @fixture\/capability/);

    write("apps/shop/lib/a.ts", `export const a = 1;`);
    write("apps/shop/lib/b.ts", `export const b = 1;`);
    assert.equal(boundaryViolations(root).length, 1);
    assert.match(boundaryViolations(root)[0], /^coupling already removed; delete its ledger line: apps\/shop\/lib\/a\.ts → @fixture\/capability/);
    assert.deepEqual(compareWithLedger([], formatLedger(entries)), { added: [], stale: entries.map(ledgerLine) });
  });
});

test("rejects a manifest that names no product app or an unsafe path", () => {
  withFixture({}, ({ root, write }) => {
    write(BOUNDARY_MANIFEST, { schema: "spineworkspace/repository-boundary/v1", productApps: {}, publishedSurface: [], platformScanRoots: [] });
    assert.throws(() => loadBoundaryManifest(root), /not a valid repository-boundary manifest/);
    write(BOUNDARY_MANIFEST, { schema: "spineworkspace/repository-boundary/v1", productApps: { "../outside": {} }, publishedSurface: [], platformScanRoots: [] });
    assert.throws(() => loadBoundaryManifest(root), /invalid product app path/);
  });
});

test("this repository matches its boundary ledger, and the ledger is sorted and unique", () => {
  assert.deepEqual(boundaryViolations(REPOSITORY), []);
  const manifest = loadBoundaryManifest(REPOSITORY);
  const { entries } = scanRepositoryBoundary(REPOSITORY, manifest);
  assert.equal(readFileSync(join(REPOSITORY, BOUNDARY_LEDGER), "utf8"), formatLedger(entries));
  const summary = summarizeBoundary(entries, manifest);
  assert.equal(summary.total, entries.length);
  assert.ok(manifest.productAppPaths.includes(["apps", "web"].join("/")));
  assert.ok(manifest.publishedSurface.includes("@spineworkspace/sdk"));
});
