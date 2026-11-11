import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { readinessIdentity, readinessMatrix, recoveryCases } from "./readiness-matrix.mjs";

test("readiness census covers every current navigation destination exactly once", () => {
  assert.equal(readinessMatrix.length, 59);
  assert.equal(new Set(readinessMatrix.map((row) => row.path)).size, 59);
  for (const row of readinessMatrix) {
    assert.ok(existsSync(new URL("../../../" + row.sourcePage, import.meta.url)), row.sourcePage);
  }
  assert.equal(readinessMatrix.filter((row) => row.boundary === "operator").length, 7);
  for (const path of ["/developers/keys", "/intelligence/domains", "/control/registries"]) {
    const row = readinessMatrix.find((item) => item.path === path);
    assert.equal(row.sourceBinding, "bound");
    assert.equal(row.limitation, null);
  }
});

test("owner failure fixture keeps verified actor separate from owner read failure", () => {
  for (const [token, status] of [
    ["local-owner-unavailable", 503],
    ["local-owner-denied", 403],
  ]) {
    const scope = readinessIdentity("Bearer " + token);
    assert.equal(scope.user, "local-operator");
    assert.equal(scope.role, "admin");
    assert.equal(scope.ownerStatus, status);
  }
  assert.equal(readinessIdentity("Bearer expired"), null);
  assert.equal(readinessIdentity(undefined), null);
  assert.equal(readinessIdentity("Bearer local-member").role, "member");
});

test("representative recovery checks refer to actual navigation destinations", () => {
  for (const row of recoveryCases) {
    assert.ok(readinessMatrix.some((destination) => destination.path === row.path));
    assert.ok(row.denied instanceof RegExp);
    assert.ok(row.unavailable instanceof RegExp);
  }
});
