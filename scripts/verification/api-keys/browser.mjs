import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../package.json", import.meta.url)),
  { chromium, expect } = require("@playwright/test");
const app = process.env.FIXTURE_APP_ORIGIN,
  gateway = process.env.FIXTURE_GATEWAY_ORIGIN,
  output = process.env.FIXTURE_OUTPUT_DIRECTORY;
for (const origin of [app, gateway]) assert.equal(new URL(origin).hostname, "127.0.0.1");
const proof = {
  fixture: true,
  scope:
    "Actual Console/BFF, Gateway key adapters and Tenants SQLite owner. Synthetic human session; no live identity/provider/provisioning.",
  cases: [],
  errors: [],
};
async function control(body) {
  const response = await fetch(gateway + "/fixture-control", {
    method: "POST",
    headers: { authorization: "Bearer local-key-human", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 200);
  return response.json();
}
async function use(secret, workspace = "key-fixture-workspace") {
  return fetch(gateway + "/api/v1/key-access/workspace", {
    headers: {
      authorization: `Bearer ${secret}`,
      "x-tenant-id": "key-fixture-tenant",
      "x-expected-workspace-id": workspace,
    },
  });
}
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1360, height: 1000 } });
  await context.route("**/*", (route) =>
    [app, gateway].includes(new URL(route.request().url()).origin)
      ? route.continue()
      : route.abort()
  );
  await context.addCookies([
    { name: "iw_session", value: "local-key-human", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  const page = await context.newPage();
  page.on("pageerror", (error) => proof.errors.push(error.message));
  await page.goto(app + "/developers/keys", { waitUntil: "domcontentloaded", timeout: 60000 });
  await expect(page.getByText("No API keys have been issued for this workspace.")).toBeVisible({
    timeout: 60000,
  });
  await page.getByLabel("Key name", { exact: true }).fill("Browser fixture reader");
  await page.getByRole("button", { name: "Issue API key", exact: true }).click();
  const once = page.getByRole("region", { name: "New API key" });
  await expect(once).toBeVisible();
  const secret = await once.locator("code").textContent();
  assert.match(secret, /^spk_[a-f0-9]{64}\.[a-f0-9]{64}$/);
  await expect(page.getByRole("status")).toContainText("independently verified");
  assert.equal((await control({})).keys, 1);
  assert.equal(
    await page.evaluate(
      () => Object.keys(localStorage).length + Object.keys(sessionStorage).length
    ),
    0
  );
  proof.cases.push(
    "Issue exact read permission through real owner; independent detail readback precedes one-time display; no browser storage"
  );
  assert.equal((await use(secret)).status, 200);
  assert.equal((await use(secret, "wrong-workspace")).status, 401);
  await page.getByRole("button", { name: "I saved the key" }).click();
  await page.reload();
  await expect(page.getByText("Browser fixture reader", { exact: true })).toBeVisible();
  assert.equal(
    await page
      .getByRole("main")
      .textContent()
      .then((text) => text.includes(secret)),
    false
  );
  await control({ action: "reopen" });
  assert.equal((await use(secret)).status, 200);
  proof.cases.push(
    "Real machine workspace read survives database reopen; wrong workspace denied; reload cannot recover plaintext"
  );
  await page.getByRole("button", { name: "Revoke Browser fixture reader", exact: true }).click();
  await expect(page.getByRole("region", { name: "Review key revocation" })).toBeVisible();
  await page.getByRole("button", { name: "Refresh key status", exact: true }).click();
  await expect(page.getByRole("region", { name: "Review key revocation" })).toBeHidden();
  await page.getByRole("button", { name: "Revoke Browser fixture reader", exact: true }).click();
  await control({ action: "lose-revoke-response" });
  await page.getByRole("button", { name: "Confirm revocation", exact: true }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Key name", { exact: true })).toBeHidden();
  await expect(page.getByRole("region", { name: "Review key revocation" })).toBeHidden();
  await page.getByRole("button", { name: "Refresh key status", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Revocation independently verified");
  assert.equal((await use(secret)).status, 401);
  await page.reload();
  await expect(page.getByText("revoked", { exact: true })).toBeVisible();
  proof.cases.push(
    "Refresh discards stale review; lost committed DELETE hides stale controls; exact refresh readback confirms revocation, denied use and reload persistence"
  );
  await page.getByLabel("Key name", { exact: true }).fill("Role-bound fixture");
  await page.getByRole("button", { name: "Issue API key", exact: true }).click();
  await expect(once).toBeVisible();
  const second = await once.locator("code").textContent();
  await page.getByRole("button", { name: "I saved the key" }).click();
  await control({ action: "role", role: "admin" });
  assert.equal((await use(second)).status, 401);
  await page.getByRole("button", { name: "Refresh key status" }).click();
  await expect(page.getByText("issuer inactive", { exact: true })).toBeVisible();
  proof.cases.push(
    "A change from issuer’s original owner role disables the retained key without session impersonation"
  );
  await control({ action: "unavailable", value: true });
  await page.getByRole("button", { name: "Refresh key status" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Key name", { exact: true })).toHaveCount(0);
  proof.cases.push("Owner outage hides actionable stale inventory and shows recovery");
  await control({ action: "unavailable", value: false });
  await page.getByRole("button", { name: "Refresh key status" }).click();
  await expect(page.getByText("issuer inactive", { exact: true })).toBeVisible();
  await page.screenshot({ path: output + "/api-keys-revoked.png", fullPage: true });
  assert.deepEqual(proof.errors, []);
  proof.database = await control({});
} finally {
  await browser.close();
  writeFileSync(output + "/api-keys-browser.json", JSON.stringify(proof, null, 2));
}
