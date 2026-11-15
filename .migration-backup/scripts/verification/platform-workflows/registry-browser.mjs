import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../package.json", import.meta.url));
const { chromium, expect } = require("@playwright/test");
const app = process.env.FIXTURE_APP_ORIGIN,
  gateway = process.env.FIXTURE_GATEWAY_ORIGIN,
  output = process.env.FIXTURE_OUTPUT_DIRECTORY;
for (const value of [app, gateway]) {
  const url = new URL(value);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.protocol, "http:");
}
const proof = {
  fixture: true,
  scope:
    "Actual Console/BFF, Gateway registry adapter and Tenants SQLite audit. Synthetic identity and Integration Management read records. No provider/live proof.",
  cases: [],
  errors: [],
  externalRequests: [],
};
const control = async (command) => {
  const r = await fetch(gateway + "/fixture-registry-control", {
    headers: { authorization: "Bearer local-operator", "content-type": "application/json" },
    ...(command ? { method: "POST", body: JSON.stringify(command) } : {}),
  });
  assert.equal(r.status, 200);
  return r.json();
};
const browser = await chromium.launch({ channel: "chrome", headless: true });
let page;
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
  await context.route("**/*", (route) => {
    const origin = new URL(route.request().url()).origin;
    if ([app, gateway].includes(origin)) return route.continue();
    proof.externalRequests.push(origin);
    return route.abort();
  });
  await context.addCookies([
    { name: "iw_session", value: "local-operator", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  page = await context.newPage();
  page.on("pageerror", (e) => proof.errors.push(e.message));
  await page.goto(app + "/control/registries", { waitUntil: "domcontentloaded", timeout: 60000 });
  await expect(page.getByText("fixture-agent", { exact: true })).toBeVisible({ timeout: 30000 });
  await expect(page.getByText("fixture-tool", { exact: true })).toBeVisible();
  proof.cases.push("Actual registry owners render separate definition and runtime metadata");
  const review = async (note) => {
    await page.getByRole("button", { name: "Review snapshot", exact: true }).click();
    await page.getByRole("textbox", { name: "Review note", exact: true }).fill(note);
  };
  await review("Cancelled inspection");
  await page.getByRole("button", { name: "Cancel review", exact: true }).click();
  assert.equal((await control()).reviews.length, 0);
  proof.cases.push("Cancelling review performs no durable write");
  await review("Inspected exact fixture owner records");
  await page.getByRole("button", { name: "Confirm inspection review", exact: true }).click();
  await expect(page.getByText("Review confirmed", { exact: true })).toBeVisible();
  assert.equal((await control()).reviews.length, 1);
  await page.reload();
  await expect(
    page.getByText("Inspected exact fixture owner records", { exact: true })
  ).toBeVisible();
  proof.cases.push(
    "Exact snapshot review commits to SQLite, is independently read and survives reload"
  );
  await review("Stale snapshot review");
  await control({ changed: true });
  await page.getByRole("button", { name: "Confirm inspection review", exact: true }).click();
  await expect(page.getByText("Registry snapshot changed", { exact: true })).toBeVisible();
  assert.equal((await control()).reviews.length, 1);
  proof.cases.push("Owner metadata change rejects stale review without an audit record");
  await page.reload();
  await expect(page.getByText("fixture-agent", { exact: true })).toBeVisible();
  await review("Lost readback inspection");
  // Fail only the independent GET after the real mutation acknowledgement.
  await control({ failAfterWrite: true });
  await page.getByRole("button", { name: "Confirm inspection review", exact: true }).click();
  await expect(page.getByText("Review unconfirmed", { exact: true })).toBeVisible();
  assert.equal((await control()).reviews.length, 2);
  await expect(page.getByText("fixture-agent", { exact: true })).toHaveCount(0);
  await control({ failReceipt: false });
  await page.getByRole("button", { name: "Retry review confirmation", exact: true }).click();
  await expect(page.getByText("Review confirmed", { exact: true })).toBeVisible();
  assert.equal((await control()).reviews.length, 2);
  proof.cases.push(
    "Lost readback stays unconfirmed and retries original receipt without duplicate review"
  );
  await page.reload();
  await expect(page.getByText("fixture-agent", { exact: true })).toBeVisible();
  await page.screenshot({ path: output + "/platform-registry-reviewed.png", fullPage: true });
  await control({ revoked: true });
  await page.getByRole("button", { name: "Refresh registries", exact: true }).click();
  await expect(page.getByText("Operator access denied", { exact: true })).toBeVisible();
  await expect(page.getByText("fixture-agent", { exact: true })).toHaveCount(0);
  proof.cases.push("Current operator revocation denies reads and hides previous registry state");
  assert.deepEqual(proof.errors, []);
  assert.deepEqual(proof.externalRequests, []);
  assert.equal(proof.cases.length, 6);
} catch (error) {
  proof.failure = String(error);
  process.exitCode = 1;
  if (page)
    await page
      .screenshot({ path: output + "/platform-registry-failure.png", fullPage: true })
      .catch(() => {});
} finally {
  writeFileSync(output + "/platform-registry-browser.json", JSON.stringify(proof, null, 2) + "\n");
  await browser.close();
  console.log(
    JSON.stringify({ cases: proof.cases.length, errors: proof.errors, failure: proof.failure })
  );
}
