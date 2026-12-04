import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  exportTargets,
  inspectPackedPackage,
  inspectPrivatePackages,
  inspectServerJson,
  inspectUnlistedPackages,
  loadRegistry,
} from "./public-packages.mjs";

const registry = { license: "Apache-2.0", scope: "@spineworkspace" };
const entry = { name: "@spineworkspace/x", smoke: [".", "./sub"] };
const good = {
  name: "@spineworkspace/x",
  version: "1.0.0",
  license: "Apache-2.0",
  repository: { url: "git+https://bitbucket.org/iworg/spineworkspace-live.git" },
  publishConfig: { access: "public" },
  main: "./dist/index.cjs",
  types: "./dist/index.d.ts",
  files: ["dist", "README.md"],
  exports: {
    ".": { types: "./dist/index.d.ts", import: "./dist/index.js" },
    "./sub": "./dist/sub.js",
    "./c/*": "./dist/c/*.js",
  },
  dependencies: { zod: "^4.6.7" },
};
const files = [
  "package.json",
  "README.md",
  "LICENSE",
  "dist/index.cjs",
  "dist/index.js",
  "dist/index.d.ts",
  "dist/sub.js",
  "dist/c/a.js",
];
const inspect = (manifest, list = files) =>
  inspectPackedPackage(entry, manifest, list, {
    registry,
    publicNames: new Set(["@spineworkspace/x"]),
  });

test("a complete packed package has no problems", () => {
  assert.deepEqual(inspect(good), []);
});

test("export targets are collected through conditions, including wildcards", () => {
  assert.deepEqual(
    exportTargets(good.exports).map((t) => t.subpath),
    [".", ".", "./sub", "./c/*"]
  );
});

test("a declared entry point missing from the tarball is reported", () => {
  const problems = inspect(
    good,
    files.filter((f) => f !== "dist/sub.js")
  );
  assert.ok(problems.some((p) => p.includes("./sub -> ./dist/sub.js")));
});

test("workspace ranges and internal packages cannot ship", () => {
  const problems = inspect({
    ...good,
    dependencies: { "@spineworkspace/internal": "workspace:*" },
  });
  assert.ok(problems.some((p) => p.includes("unpublishable range workspace:*")));
  assert.ok(problems.some((p) => p.includes("internal package that is not published")));
});

test("a scoped package without public access, a private flag or a missing license is refused", () => {
  const problems = inspect({ ...good, private: true, license: undefined, publishConfig: {} });
  assert.ok(problems.includes("package is private"));
  assert.ok(problems.some((p) => p.startsWith("license is missing")));
  assert.ok(problems.some((p) => p.includes("publish as restricted")));
});

test("a public package without a LICENSE file is refused", () => {
  const problems = inspect(
    good,
    files.filter((f) => f !== "LICENSE")
  );
  assert.ok(problems.includes("no LICENSE file"));
  assert.deepEqual(inspect(good, [...files.filter((f) => f !== "LICENSE"), "LICENSE.md"]), []);
});

test("a package with another license than the registry's is refused", () => {
  const problems = inspect({ ...good, license: "UNLICENSED" });
  assert.ok(problems.some((p) => p === "license is UNLICENSED, expected Apache-2.0"));
});

test("a private package must carry private: true and cannot also be listed for publication", () => {
  const reg = {
    packages: [{ name: "@spineworkspace/x" }],
    private: [
      { name: "@spineworkspace/x", path: "packages/x" },
      { name: "@spineworkspace/ds", path: "packages/ds" },
    ],
  };
  const manifests = {
    "packages/x": { name: "@spineworkspace/x", private: true },
    "packages/ds": { name: "@spineworkspace/ds" },
  };
  const problems = inspectPrivatePackages(reg, (path) => manifests[path]);
  assert.ok(problems.some((p) => p.includes("listed both for publication and as private")));
  assert.ok(problems.some((p) => p.includes("@spineworkspace/ds is private in the registry")));
  assert.equal(problems.length, 2);
});

test("secrets, tests and source next to dist are refused", () => {
  const problems = inspect(good, [
    ...files,
    ".env.local",
    "dist/key.pem",
    "dist/a.test.js",
    "src/index.ts",
  ]);
  for (const label of ["environment file", "key material", "test file", "source next to dist"])
    assert.ok(
      problems.some((p) => p.includes(label)),
      label
    );
});

test("server.json must name the same MCP server, package and version as package.json", () => {
  const manifest = {
    name: "iw-spine-network",
    version: "1.1.0",
    mcpName: "com.spineworkspace/spine-network",
  };
  const server = {
    name: "com.spineworkspace/spine-network",
    version: "1.1.0",
    packages: [{ registryType: "npm", identifier: "iw-spine-network", version: "1.1.0" }],
    remotes: [{ url: "https://mcp.spineworkspace.com/mcp" }],
  };
  assert.deepEqual(inspectServerJson(manifest, server), []);
  assert.equal(inspectServerJson({ ...manifest, version: "1.2.0" }, server).length, 2);
  assert.equal(inspectServerJson({ ...manifest, mcpName: "io.github.x/y" }, server).length, 1);
});

test("the registry is consistent with the repository", () => {
  const live = loadRegistry();
  const manifest = JSON.parse(
    readFileSync(
      new URL("../../contracts/sync/canonical-sync-manifest.v1.json", import.meta.url),
      "utf8"
    )
  );
  const syncIds = new Set(manifest.packages.map((p) => p.id));
  const names = new Set();
  for (const pkg of live.packages) {
    const json = JSON.parse(
      readFileSync(new URL(`../../${pkg.path}/package.json`, import.meta.url), "utf8")
    );
    assert.equal(json.name, pkg.name, `${pkg.path} is ${json.name}`);
    assert.ok(!json.private, `${pkg.name} is private`);
    assert.ok(!names.has(pkg.name), `${pkg.name} listed twice`);
    names.add(pkg.name);
    for (const id of pkg.syncIds)
      assert.ok(syncIds.has(id), `${pkg.name} names unknown sync package ${id}`);
  }
  assert.equal(live.license, "Apache-2.0");
  assert.deepEqual(
    inspectPrivatePackages(live, (path) =>
      JSON.parse(readFileSync(new URL(`../../${path}/package.json`, import.meta.url), "utf8"))
    ),
    []
  );
  // Proprietary packages, each recorded with its ADR in the registry: design-system and spine-schema
  // (ADR-2026-11-26-03), app-shell and the six experience packages (ADR-2026-12-02-03, added 2026-12-02).
  assert.deepEqual((live.private ?? []).map((p) => p.name).sort(), [
    "@spineworkspace/agentic-home-ui",
    "@spineworkspace/app-shell",
    "@spineworkspace/design-system",
    "@spineworkspace/governance-ui",
    "@spineworkspace/marketplace-ui",
    "@spineworkspace/platform-ui",
    "@spineworkspace/spine-fabric-ui",
    "@spineworkspace/spine-schema",
    "@spineworkspace/workbench-ui",
  ]);
  for (const pkg of live.packages) {
    const json = JSON.parse(
      readFileSync(new URL(`../../${pkg.path}/package.json`, import.meta.url), "utf8")
    );
    assert.equal(json.license, live.license, `${pkg.name} license`);
    assert.ok(
      readFileSync(new URL(`../../${pkg.path}/LICENSE`, import.meta.url), "utf8").includes(
        "Apache License"
      ),
      `${pkg.name} has no Apache LICENSE file`
    );
  }
  const held = live.packages.filter((p) => p.hold).map((p) => p.name);
  assert.deepEqual(held, ["@spineworkspace/projection-contracts"]);
  const server = JSON.parse(
    readFileSync(new URL("../../packages/spine-network/server.json", import.meta.url), "utf8")
  );
  const network = JSON.parse(
    readFileSync(new URL("../../packages/spine-network/package.json", import.meta.url), "utf8")
  );
  assert.deepEqual(inspectServerJson(network, server), []);
});

test("a workspace package off the public list must be private", () => {
  const listed = { packages: [{ name: "@spineworkspace/sdk" }] };
  const manifests = [
    { path: "packages/sdk", manifest: { name: "@spineworkspace/sdk" } },
    { path: "packages/kernel", manifest: { name: "@spineworkspace/kernel" } },
    { path: "packages/db", manifest: { name: "@spineworkspace/db", private: true } },
  ];
  assert.deepEqual(inspectUnlistedPackages(listed, manifests), [
    '@spineworkspace/kernel (packages/kernel) is not on the public list but its package.json lacks "private": true',
  ]);
});

test("every workspace package in this repository is either public-listed or private", async () => {
  const { readdirSync, existsSync } = await import("node:fs");
  const registryFile = loadRegistry();
  const manifests = readdirSync("packages")
    .filter((name) => existsSync(`packages/${name}/package.json`))
    .map((name) => ({ path: `packages/${name}`, manifest: JSON.parse(readFileSync(`packages/${name}/package.json`, "utf8")) }));
  assert.deepEqual(inspectUnlistedPackages(registryFile, manifests), []);
});
