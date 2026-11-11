import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../package.json", import.meta.url));
const { chromium, expect } = require("@playwright/test");
const app = process.env.FIXTURE_APP_ORIGIN,
  gateway = process.env.FIXTURE_GATEWAY_ORIGIN;
for (const origin of [app, gateway]) {
  const url = new URL(origin);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.protocol, "http:");
}
const headers = {
  authorization: "Bearer local-operator",
  "x-tenant-id": "fixture-operator-org",
  "content-type": "application/json",
};
async function owner(command) {
  const response = await fetch(gateway + "/fixture-provider-control", {
    headers,
    ...(command ? { method: "POST", body: JSON.stringify(command) } : {}),
  });
  assert.equal(response.status, 200);
  return response.json();
}
async function consent(command) {
  const response = await fetch(gateway + "/fixture-consent-control", {
    headers,
    ...(command ? { method: "POST", body: JSON.stringify(command) } : {}),
  });
  assert.equal(response.status, 200);
  return response.json();
}
const proof = {
  fixture: true,
  scope:
    "Actual Console and BFF. Synthetic owner and browser Connect UI events. No Nango/provider calls or live OAuth proof.",
  cases: [],
  errors: [],
  externalRequestsBlocked: [],
};
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
  await context.route("**/*", (route) => {
    const origin = new URL(route.request().url()).origin;
    if ([app, gateway].includes(origin)) return route.continue();
    proof.externalRequestsBlocked.push(origin);
    return route.abort();
  });
  await context.addCookies([
    { name: "iw_session", value: "local-operator", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  const page = await context.newPage();
  page.on("pageerror", (error) => proof.errors.push(error.message));
  async function open() {
    await page.goto(app + "/integrate?provider=github", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await expect(page.getByRole("button", { name: /^(Connect|Reconnect) GitHub$/ })).toBeEnabled({
      timeout: 60000,
    });
    await page.getByRole("button", { name: /^(Connect|Reconnect) GitHub$/ }).click();
    await expect(
      page.getByRole("dialog", { name: "Fixture provider authorization" })
    ).toBeVisible();
  }
  await owner({ state: "reset" });
  await open();
  await expect(page.getByRole("button", { name: "Complete sign-in…", exact: true })).toBeDisabled();
  assert.equal((await owner()).account, null);
  proof.cases.push("Open authorization stays pending; no access is inferred");
  await page.getByRole("button", { name: "Fixture close window", exact: true }).click();
  await expect(page.getByText(/Sign-in has not been confirmed\./)).toBeVisible();
  await expect(page.getByRole("button", { name: "Connect GitHub", exact: true })).toBeEnabled();
  assert.equal((await owner()).account, null);
  proof.cases.push("Closed window performs fresh read and returns to usable disconnected state");
  await open();
  const beforeCancel = (await owner()).calls.length;
  await page.getByRole("button", { name: "Back to all tools", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Fixture provider authorization" })).toHaveCount(0);
  await page.evaluate(() => window.__spineNangoFixture.emit("connect"));
  assert.equal((await owner()).calls.length, beforeCancel);
  await expect(page.getByText(/Sign-in confirmed\./)).toHaveCount(0);
  proof.cases.push("Leaving provider cancels the dialog and ignores late callbacks");
  await open();
  await page.getByRole("button", { name: "Fixture finish sign-in", exact: true }).click();
  await expect(page.getByText(/Sign-in has not been confirmed\./)).toBeVisible();
  assert.equal((await owner()).account, null);
  proof.cases.push("Success callback alone cannot authorize an account");
  await open();
  const beforeRetryEvent = (await owner()).calls.filter(call => call.method === "POST" && call.path.endsWith("/authorize")).length;
  await page.getByRole("button", { name: "Fixture report error", exact: true }).click();
  await expect(page.getByText(/Sign-in has not been confirmed\./)).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Fixture provider authorization" })).toBeVisible();
  await owner({ state: "authorized" });
  await page.getByRole("button", { name: "Fixture finish sign-in", exact: true }).click();
  await expect(page.getByText(/Sign-in confirmed\. Review your permissions/)).toBeVisible();
  assert.equal((await owner()).calls.filter(call => call.method === "POST" && call.path.endsWith("/authorize")).length, beforeRetryEvent);
  proof.cases.push("A recoverable dialog error allows later connect readback in the same authorization session");
  await owner({ state: "reset" });
  await open();
  await owner({ state: "authorized" });
  const beforeVerified = (await owner()).calls.length;
  await page.getByRole("button", { name: "Fixture finish sign-in", exact: true }).click();
  await expect(page.getByText(/Sign-in confirmed\. Review your permissions/)).toBeVisible();
  assert.ok(
    (await owner()).calls
      .slice(beforeVerified)
      .some((call) => call.method === "GET" && call.path.endsWith("/providers"))
  );
  await page.getByRole("button", { name: "My connections", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your GitHub account", exact: true })
  ).toBeVisible();
  await expect(page.getByText("Provider authorization confirmed", { exact: true })).toBeVisible();
  proof.cases.push(
    "Current owner authorization is independently read before showing confirmed account"
  );
  await page.getByRole("button", { name: "Remove Spine access", exact: true }).click();
  await page.getByRole("button", { name: "Cancel removal", exact: true }).click();
  assert.equal((await owner()).account.enabled, true);
  assert.equal((await owner()).calls.filter((call) => call.path.endsWith("/disable")).length, 0);
  proof.cases.push("Cancelling removal does not submit a mutation");
  await page.getByRole("button", { name: "Remove Spine access", exact: true }).click();
  const beforeRemoval = (await owner()).calls.length;
  await page.getByRole("button", { name: "Confirm removal", exact: true }).click();
  await expect(
    page.getByText(
      "Spine access was removed and independently confirmed. Your provider account remains in Nango.",
      { exact: true }
    )
  ).toBeVisible();
  const afterRemoval = await owner(),
    removalCalls = afterRemoval.calls.slice(beforeRemoval);
  assert.equal(afterRemoval.account.enabled, false);
  assert.equal(afterRemoval.account.version, 2);
  assert.ok(
    removalCalls.findIndex((call) => call.method === "GET" && call.path.endsWith("/providers")) >
      removalCalls.findIndex((call) => call.method === "POST" && call.path.endsWith("/disable"))
  );
  await page.reload();
  await page.getByRole("button", { name: "My connections", exact: true }).click();
  await expect(page.getByText("Spine access removed", { exact: true })).toBeVisible();
  proof.cases.push("Removal requires exact independent readback and persists through reload");
  await owner({ state: "authorized" });
  await open();
  await owner({ readStatus: 503 });
  await page.getByRole("button", { name: "Fixture finish sign-in", exact: true }).click();
  await expect(page.getByText(/Sign-in could not be verified\./)).toBeVisible();
  await expect(page.getByText(/Sign-in confirmed\./)).toHaveCount(0);
  await page.getByRole("button", { name: "My connections", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your GitHub account", exact: true })).toHaveCount(
    0
  );
  proof.cases.push("Failed post-callback read hides cached authorization instead of confirming it");
  await page.screenshot({
    path: process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-integration-unverified.png",
    fullPage: true,
  });
  await consent({ state: "reset" });
  await page.goto(app + "/account?returnTo=%2Fintelligence%2Ftwin#host-consent", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  await expect(page.getByText("Active continuity access", { exact: true })).toBeVisible();
  await page
    .getByRole("button", {
      name: "Revoke continuity access for Fixture continuity host",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.equal((await consent()).calls.filter((call) => call.method === "POST").length, 0);
  await page
    .getByRole("button", {
      name: "Revoke continuity access for Fixture continuity host",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Confirm continuity revocation", exact: true }).click();
  await expect(page.getByText("Revocation confirmed", { exact: true })).toBeVisible();
  const revoked = await consent(),
    operations = revoked.calls.map((call) => `${call.method} ${call.path}`);
  assert.equal(revoked.row.effective, false);
  const revokeIndex = operations.indexOf("POST /api/v1/access/grants/con_fixture/revoke");
  assert.ok(revokeIndex >= 0);
  assert.deepEqual(operations.slice(revokeIndex, revokeIndex + 3), [
    "POST /api/v1/access/grants/con_fixture/revoke",
    "GET /api/v1/access/grants/con_fixture",
    "GET /api/v1/access/grants",
  ]);
  await page.reload();
  await expect(page.getByText("revoked continuity access", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Revoke continuity access for Fixture continuity host",
      exact: true,
    })
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Return to your Work", exact: true })
  ).toHaveAttribute("href", "/intelligence/twin");
  await page.screenshot({
    path: process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-account-consent-revoked.png",
    fullPage: true,
  });
  proof.cases.push(
    "Account continuity revocation requires exact detail and latest-list reads, persists after reload, and retains bounded Work return"
  );
  await consent({ state: "reset" });
  await page.reload();
  await expect(page.getByText("Active continuity access", { exact: true })).toBeVisible();
  await consent({ afterRevokeReadStatus: 503 });
  await page
    .getByRole("button", {
      name: "Revoke continuity access for Fixture continuity host",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Confirm continuity revocation", exact: true }).click();
  await expect(page.getByText("Revocation unconfirmed", { exact: true })).toBeVisible();
  await expect(page.getByText("Revocation confirmed", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Active continuity access", { exact: true })).toHaveCount(0);
  const lostReadback = await consent();
  assert.equal(lostReadback.row.effective, false);
  await consent({ readStatus: 200 });
  await page.getByRole("button", { name: "Retry revocation confirmation", exact: true }).click();
  await expect(page.getByText("Revocation confirmed", { exact: true })).toBeVisible();
  const recovered = await consent();
  assert.equal(recovered.requestKey, lostReadback.requestKey);
  assert.equal(recovered.calls.filter((call) => call.method === "POST").length, 2);
  assert.equal(recovered.row.currentDecisionId, lostReadback.row.currentDecisionId);
  proof.cases.push(
    "Failed consent readback stays unconfirmed and retries the same request key before displaying success"
  );
  const detailResponse = page.waitForResponse(response =>
    new URL(response.url()).pathname === "/api/v1/board/connections/cnn_fixture" &&
    response.request().method() === "GET", { timeout: 60000 });
  await page.goto(app + "/integrate/connections/cnn_fixture", {
    waitUntil: "domcontentloaded", timeout: 60000,
  });
  const detail = await detailResponse;
  assert.equal(detail.status(), 200);
  const detailBody = await detail.json();
  assert.equal(detailBody.data.connection.id, "cnn_fixture");
  assert.equal(detailBody.data.connection.authorizationStatus, "revoked");
  assert.equal(detailBody.data.connection.facts.executable.state, "no");
  assert.equal(detailBody.data.connection.facts.persistent.state, "unknown");
  await expect(page.getByRole("heading", { name: "Fixture revoked connection", exact: true })).toBeVisible();
  await expect(page.getByText("The governed reference was revoked. Remote provider revocation is unverified.", { exact: true })).toBeVisible();
  await expect(page.getByText("Connection could not be read", { exact: true })).toHaveCount(0);
  assert.ok((await owner()).calls.some(call => call.method === "GET" &&
    call.path === "/api/v1/marketplace/connections/cnn_fixture"));
  await page.screenshot({
    path: process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-connection-detail.png", fullPage: true,
  });
  proof.cases.push("Direct connection detail preserves verified Board scope and displays independently reported revoked reference without inferred execution or persistence");
  assert.deepEqual(proof.errors, []);
  assert.equal(proof.cases.length, 12);
} catch (error) {
  proof.failure = String(error);
  process.exitCode = 1;
} finally {
  writeFileSync(
    process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-integration-readiness-browser.json",
    JSON.stringify(proof, null, 2) + "\n"
  );
  await browser.close();
  console.log(
    JSON.stringify({ cases: proof.cases.length, errors: proof.errors, failure: proof.failure })
  );
}
