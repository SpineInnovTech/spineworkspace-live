import assert from "node:assert/strict";
import { test } from "node:test";

import { collectR13ViolationsForFile } from "../lib/architecture-r13-scan.mjs";

const FORBIDDEN_LINE = "INSERT INTO spine_entities (id) VALUES ('x')";

test("R13 — services/**/src/test/** ignores fixture SQL literals", () => {
  const rel = "services/gateway/src/test/r13-fixture-synthetic.ts";
  const violations = collectR13ViolationsForFile(rel, `export const sql = \`${FORBIDDEN_LINE}\`;`);
  assert.equal(violations.length, 0);
});

test("R13 — services/**/src runtime paths still flag the same literal", () => {
  const rel = "services/gateway/src/r13-fixture-synthetic.ts";
  const violations = collectR13ViolationsForFile(rel, `const q = \`${FORBIDDEN_LINE}\`;`);
  assert.equal(violations.length, 1);
  assert.match(violations[0], /canonical Spine SQL write/);
});

test("R13 — runtime path allows EDGE_PROJECTION_WRITE in the local window", () => {
  const rel = "services/gateway/src/r13-fixture-synthetic.ts";
  const content = `/* ${"EDGE_PROJECTION_WRITE"} */ ${FORBIDDEN_LINE}`;
  const violations = collectR13ViolationsForFile(rel, content);
  assert.equal(violations.length, 0);
});
