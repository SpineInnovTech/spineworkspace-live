import assert from "node:assert/strict";
import test from "node:test";
import { traceabilityStatusProblems } from "../lib/evidence-contract.mjs";

test("validates Status wherever the header places it", () => {
  const valid =
    "| ID | Status | Acceptance |\n| --- | --- | --- |\n| G-1 | In progress | Not yet live |";
  assert.deepEqual(traceabilityStatusProblems(valid), []);
  assert.match(
    traceabilityStatusProblems(valid.replace("In progress", "Done"))[0],
    /disallowed status "Done"/
  );
});
test("checks a final Status column and rejects empty status", () => {
  const table =
    "| ID | Evidence | Status |\n| --- | --- | --- |\n| G-1 | | Proven locally |\n| G-2 | test | |";
  assert.equal(traceabilityStatusProblems(table).length, 1);
  assert.match(traceabilityStatusProblems(table)[0], /row: G-2/);
});
test("validates the vocabulary table with emphasized values", () => {
  assert.deepEqual(
    traceabilityStatusProblems(
      "| Status | Meaning |\n| --- | --- |\n| **Historical** | Old evidence |"
    ),
    []
  );
});
test("does not treat certification phases as a Status column", () => {
  assert.deepEqual(
    traceabilityStatusProblems(
      "| Certification | DEFINED | WIRED | PRODUCTION PROVEN |\n| --- | --- | --- | --- |\n| C11 | PASS | PASS | — |"
    ),
    []
  );
});
test("resets column position between independent tables", () => {
  const table =
    "| ID | Status |\n| --- | --- |\n| A | Pending |\n\n| Kind | Value |\n| --- | --- |\n| Count | 3 |\n\n| ID | Acceptance | Status |\n| --- | --- | --- |\n| B | Ready | Done |";
  assert.equal(traceabilityStatusProblems(table).length, 1);
  assert.match(traceabilityStatusProblems(table)[0], /row: B/);
});
test("escaped pipes and empty cells do not shift the Status column", () => {
  assert.deepEqual(
    traceabilityStatusProblems(
      "| ID | Detail | Blank | Status |\n| --- | --- | --- | --- |\n| A | ready \\| sent | | Blocked |"
    ),
    []
  );
});
test("fails closed for a short status-bearing row", () => {
  assert.match(
    traceabilityStatusProblems(
      "| ID | Evidence | Status |\n| --- | --- | --- |\n| A | proof | "
    )[0],
    /disallowed status ""/
  );
});
test("horizontal rules in content do not suppress status validation", () => {
  assert.match(
    traceabilityStatusProblems(
      "| ID | Evidence | Status |\n| --- | --- | --- |\n| A | before --- after | Done |"
    )[0],
    /disallowed status "Done"/
  );
});
