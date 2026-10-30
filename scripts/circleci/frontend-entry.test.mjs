import assert from "node:assert/strict";
import test from "node:test";
import { publicEntryFailure } from "./frontend-entry.mjs";

const login = "https://app.spineworkspace.com/login";

test("a same-origin HTTP 200 login document passes", () => {
  assert.equal(publicEntryFailure(login, 200, login), null);
});

test("a Worker exception status fails without dropping the assertion", () => {
  const failure = publicEntryFailure(login, 500, login);
  assert.match(failure, /^Unexpected frontend response or environment redirect /);
  assert.match(failure, /HTTP 500/);
  assert.match(failure, new RegExp(login.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
});

test("a cross-origin redirect fails", () => {
  const failure = publicEntryFailure(login, 200, "https://auth.spineworkspace.com/login");
  assert.match(failure, /auth\.spineworkspace\.com/);
  assert.match(failure, /HTTP 200/);
});

test("a missing navigation response fails", () => {
  assert.match(publicEntryFailure(login, null, login), /HTTP none/);
});
