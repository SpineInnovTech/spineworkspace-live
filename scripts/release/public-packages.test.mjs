import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  exportTargets,
  inspectPackedPackage,
  inspectServerJson,
  loadRegistry,
} from "./public-packages.mjs";

const registry = { license: "UNLICENSED", scope: "@spineworkspace" };
const entry = { name: "@spineworkspace/x", smoke: [".", "./sub"] };
const good = {
  name: "@spineworkspace/x",
  version: "1.0.0",
  license: "UNLICENSED",
  repository: { url: "git+https://github.com/SpineInnovTech/spineworkspace-live.git" },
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
  const server = JSON.parse(
    readFileSync(new URL("../../packages/spine-network/server.json", import.meta.url), "utf8")
  );
  const network = JSON.parse(
    readFileSync(new URL("../../packages/spine-network/package.json", import.meta.url), "utf8")
  );
  assert.deepEqual(inspectServerJson(network, server), []);
});
