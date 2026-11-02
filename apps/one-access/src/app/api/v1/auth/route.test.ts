import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { GET, POST } from "./route";

async function assertUnavailable(response: Response) {
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("set-cookie"), null);
  assert.deepEqual(await response.json(), {
    error: "legacy_auth_unavailable",
    message: "Use the main SpineWorkspace sign-in.",
  });
}

test("session lookup refuses spoofed identity and tenant headers", async () => {
  const request = new NextRequest("https://legacy.example/api/v1/auth", {
    headers: { "x-user-id": "spoofed-user", "x-tenant-id": "other-tenant" },
  });
  await assertUnavailable(await GET(request));
});

test("legacy sign-in and sign-up never issue credentials or sessions", async () => {
  for (const action of ["sign-in", "sign-up"]) {
    const request = new NextRequest("https://legacy.example/api/v1/auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, email: "person@example.test", password: "not-a-real-password" }),
    });
    await assertUnavailable(await POST(request));
  }
});
