import assert from "node:assert/strict";
import test from "node:test";
import { checkBackendFrontendSync } from "./check-backend-frontend-sync.mjs";

test("backend and frontend runtime sync contracts match across spineworkspace-live and SpinePlatform-Figma-Wire", () => {
  const result = checkBackendFrontendSync();
  assert.equal(result.ok, true, result.problems.join("\n"));
  assert.equal(result.contractVersion, "2026-11-28.platform-runtime.v1");
});
