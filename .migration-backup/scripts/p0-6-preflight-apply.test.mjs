#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-preflight-apply.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("preflight apply refuses without confirm-one-access flag", () => {
  let code = 0;
  try {
    execFileSync(
      "node",
      [
        "scripts/p0-6-preflight-apply.mjs",
        "--from",
        "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
      ],
      { cwd: root, stdio: "pipe" }
    );
  } catch (e) {
    code = e.status ?? 1;
  }
  assert.equal(code, 2);
});

test("ecosystem freeze candidates emits operator template", () => {
  const out = execFileSync("node", ["scripts/p0-6-ecosystem-freeze-candidates.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const template = JSON.parse(out);
  assert.equal(template.confirmed_by_one_access, false);
  assert.ok(template.fields["crm.provider"]);
  assert.ok(Array.isArray(template.fields["crm.provider"].registry_candidates));
});

test("preflight apply writes confirmed fields to isolated freeze copy", () => {
  const dir = mkdtempSync(join(tmpdir(), "p0-6-apply-"));
  const payload = {
    confirmed_by_one_access: true,
    fields: {
      workspace: { value: "iw-customer-zero" },
      user: { value: "U-test-principal" },
      role: { value: "customer_zero_admin" },
      "crm.provider": { value: "apollo" },
      "crm.connection_id": { value: "ab_746051b3b6ff" },
    },
  };
  const jsonPath = join(dir, "confirmed.json");
  writeFileSync(jsonPath, JSON.stringify(payload, null, 2));

  const freezeSrc = readFileSync(
    join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml"),
    "utf8"
  );
  const freezeCopy = join(dir, "P0-6-PREFLIGHT-FREEZE.yaml");
  writeFileSync(freezeCopy, freezeSrc, "utf8");

  const out = execFileSync(
    "node",
    [
      "scripts/p0-6-preflight-apply.mjs",
      "--from",
      jsonPath,
      "--freeze",
      freezeCopy,
      "--confirm-one-access",
    ],
    { cwd: root, encoding: "utf8" }
  );

  // workspace may already match populated freeze → unchanged; other fields apply
  assert.match(out, /(?:applied workspace: iw-customer-zero|unchanged \(already set\):.*workspace)/);
  assert.match(out, /Wrote/);

  const after = readFileSync(freezeCopy, "utf8");
  assert.match(after, /^workspace: iw-customer-zero$/m);
  assert.match(after, /^user: U-test-principal$/m);
  assert.match(after, /provider: apollo/m);
  assert.match(after, /connection_id: ab_746051b3b6ff/m);
});

test("preflight apply dry-run logs applied fields without writing", () => {
  const dir = mkdtempSync(join(tmpdir(), "p0-6-apply-"));
  const payload = {
    confirmed_by_one_access: true,
    fields: {
      workspace: { value: "iw-dry-run-only" },
    },
  };
  const jsonPath = join(dir, "confirmed.json");
  writeFileSync(jsonPath, JSON.stringify(payload, null, 2));

  const freezeSrc = readFileSync(
    join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml"),
    "utf8"
  );
  const freezeCopy = join(dir, "P0-6-PREFLIGHT-FREEZE.yaml");
  writeFileSync(freezeCopy, freezeSrc, "utf8");
  const before = readFileSync(freezeCopy, "utf8");

  const out = execFileSync(
    "node",
    [
      "scripts/p0-6-preflight-apply.mjs",
      "--from",
      jsonPath,
      "--freeze",
      freezeCopy,
      "--confirm-one-access",
      "--dry-run",
    ],
    { cwd: root, encoding: "utf8" }
  );

  assert.match(out, /applied workspace: iw-dry-run-only/);
  assert.match(out, /Dry-run: no write/);
  const afterDry = readFileSync(freezeCopy, "utf8");
  assert.equal(afterDry, before);
});
