import { test } from "node:test";
import assert from "node:assert/strict";
const calls = [];
globalThis.fetch = async (input, init) => {
  calls.push({ input, init });
  return new Response("fixture");
};
await import("./loopback-only.mjs");
test("rejects external fallback URLs before any transport runs", async () => {
  for (const url of [
    "https://api.spineworkspace.com/api/v1/auth/me",
    "https://example.test",
    "https://127.0.0.1.example.test",
    "https://user:password@127.0.0.1",
  ])
    await assert.rejects(fetch(url), /non-loopback/);
  assert.equal(calls.length, 0);
});
test("admits explicit loopback and prevents redirects from escaping", async () => {
  assert.equal(
    await (await fetch(new Request("https://127.0.0.1:443/auth"), { redirect: "follow" })).text(),
    "fixture"
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].init.redirect, "error");
});
