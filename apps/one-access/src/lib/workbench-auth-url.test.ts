import assert from "node:assert/strict";
import test from "node:test";
import { workbenchAuthUrl } from "./workbench-auth-url";

test("legacy entry routes to the matching workbench authentication page", () => {
  assert.equal(workbenchAuthUrl("login", {}), "https://app.spineworkspace.com/login");
  assert.equal(workbenchAuthUrl("signup", {}), "https://app.spineworkspace.com/signup");
});

test("entry preserves bounded workspace intent without forwarding identity or credentials", () => {
  const target = new URL(workbenchAuthUrl("signup", {
    next: "/workspace/work/sales/dashboard?filter=mine#today",
    entry_domain: "sales",
    tenant_id: "forged-tenant",
    token: "not-a-token",
  }));
  assert.equal(target.origin, "https://app.spineworkspace.com");
  assert.equal(target.searchParams.get("next"), "/workspace/work/sales/dashboard?filter=mine#today");
  assert.equal(target.searchParams.get("entry_domain"), "sales");
  assert.equal(target.searchParams.has("tenant_id"), false);
  assert.equal(target.searchParams.has("token"), false);
});

test("external, escaped, and non-workspace destinations are discarded", () => {
  for (const next of [
    "//evil.invalid/workspace",
    "https://evil.invalid/workspace",
    "/\\evil.invalid/workspace",
    "/workspace/../admin",
    "/workspace/%2f%2fevil.invalid",
    "/admin",
  ]) {
    const target = new URL(workbenchAuthUrl("login", { next }));
    assert.equal(target.origin, "https://app.spineworkspace.com");
    assert.equal(target.searchParams.has("next"), false, next);
  }
});

test("a safe fallback return and solution hint survive invalid earlier values", () => {
  const target = new URL(workbenchAuthUrl("login", {
    return: "https://evil.invalid/",
    next: "https://app.spineworkspace.com/workspace/my-work",
    solution: "account-success",
  }));
  assert.equal(target.searchParams.get("next"), "/workspace/my-work");
  assert.equal(target.searchParams.get("entry_domain"), "account-success");
});
