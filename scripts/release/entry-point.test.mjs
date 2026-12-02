import test from "node:test";
import assert from "node:assert/strict";

import { isOpenNextEntry, readEntryPoint } from "./entry-point.mjs";

test("reads a TOML entry point", () => {
  assert.equal(readEntryPoint('name = "x"\nmain = "src/index.ts"\n'), "src/index.ts");
});

test("reads a JSONC entry point with comments and trailing commas", () => {
  const jsonc = '{\n  // comment\n  "name": "spineworkspace-platform-local",\n  "main": ".open-next/worker.js",\n}';
  assert.equal(readEntryPoint(jsonc), ".open-next/worker.js");
});

test("returns null when an entry point is absent", () => {
  assert.equal(readEntryPoint('name = "x"\n'), null);
  assert.equal(readEntryPoint('{ "name": "x" }'), null);
});

test("recognises generated OpenNext entries", () => {
  assert.equal(isOpenNextEntry(".open-next/worker.js"), true);
  assert.equal(isOpenNextEntry("src/index.ts"), false);
  assert.equal(isOpenNextEntry(null), false);
});
