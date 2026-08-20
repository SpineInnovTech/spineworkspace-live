import assert from "node:assert/strict";
import test from "node:test";

import { evaluateManifest } from "./audit-workspace-standards.mjs";

test("requires an explicit private or public decision", () => {
  const result = evaluateManifest({
    relativeDirectory: "/repo/packages/example",
    manifest: {
      name: "@integratewise/example",
      version: "1.0.0",
      description: "Example package",
      scripts: { typecheck: "tsc --noEmit" },
    },
    files: ["/repo/packages/example/src/index.ts", "/repo/packages/example/tsconfig.json"],
  });

  assert(result.issues.some((item) => item.code === "missing-private-decision"));
});

test("rejects masked tests", () => {
  const result = evaluateManifest({
    relativeDirectory: "/repo/packages/example",
    manifest: {
      name: "@integratewise/example",
      version: "1.0.0",
      private: true,
      description: "Example package",
      scripts: { typecheck: "tsc --noEmit", test: "vitest run || true" },
    },
    files: [
      "/repo/packages/example/src/index.ts",
      "/repo/packages/example/src/index.test.ts",
      "/repo/packages/example/tsconfig.json",
    ],
  });

  assert(result.issues.some((item) => item.code === "non-enforcing-test"));
});

test("rejects test commands that pass when no tests exist", () => {
  const result = evaluateManifest({
    relativeDirectory: "/repo/services/example",
    manifest: {
      name: "@integratewise/example",
      version: "1.0.0",
      private: true,
      description: "Example service",
      scripts: { typecheck: "tsc --noEmit", test: "vitest run --passWithNoTests" },
    },
    files: [
      "/repo/services/example/src/index.ts",
      "/repo/services/example/src/index.test.ts",
      "/repo/services/example/tsconfig.json",
    ],
  });

  assert(result.issues.some((item) => item.code === "non-enforcing-test"));
});

test("accepts exports wildcard patterns when at least one target exists", () => {
  const result = evaluateManifest({
    relativeDirectory: "/repo/packages/example",
    manifest: {
      name: "@integratewise/example",
      version: "1.0.0",
      private: true,
      description: "Example package",
      exports: { "./*": "./src/*.ts" },
      scripts: { typecheck: "tsc --noEmit" },
    },
    files: [
      "/repo/packages/example/src/feature.ts",
      "/repo/packages/example/tsconfig.json",
    ],
  });

  assert(!result.issues.some((item) => item.code === "missing-export-target"));
});

test("requires workspace protocol for local dependencies", () => {
  const result = evaluateManifest({
    relativeDirectory: "/repo/packages/example",
    manifest: {
      name: "@integratewise/example",
      version: "1.0.0",
      private: true,
      description: "Example package",
      scripts: { typecheck: "tsc --noEmit" },
      dependencies: { "@integratewise/types": "^1.0.0" },
    },
    files: ["/repo/packages/example/src/index.ts", "/repo/packages/example/tsconfig.json"],
    localPackageNames: new Set(["@integratewise/types"]),
  });

  assert(
    result.issues.some((item) => item.code === "local-dependency-without-workspace-protocol")
  );
});
