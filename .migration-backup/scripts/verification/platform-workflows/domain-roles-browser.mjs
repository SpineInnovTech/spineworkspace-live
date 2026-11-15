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
    "Actual Console/BFF, Gateway domain adapter and enforcement, Tenants SQLite policy/audit. Synthetic identity; no live provider or production proof.",
  cases: [],
  errors: [],
  externalRequests: [],
};
const control = async (command) => {
  const response = await fetch(gateway + "/fixture-domain-control", {
    headers: { authorization: "Bearer local-operator", "content-type": "application/json" },
    ...(command ? { method: "POST", body: JSON.stringify(command) } : {}),
  });
  assert.equal(response.status, 200);
  return response.json();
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
  page.on("pageerror", (error) => proof.errors.push(error.message));
  await page.goto(app + "/intelligence/domains", { waitUntil: "domcontentloaded", timeout: 60000 });
  await expect(page.getByRole("combobox", { name: "Member", exact: true })).toBeVisible({
    timeout: 30000,
  });
  await page.getByRole("combobox", { name: "Member", exact: true }).selectOption("mem:domain-org:domain-member");
  const sales = page.getByRole("combobox", { name: "Access for Sales", exact: true });
  await expect(sales).toHaveValue("viewer");
  proof.cases.push("Current member domain policy renders from retained owner");
  await sales.selectOption("contributor");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.equal((await control()).audit.length, 0);
  proof.cases.push("Cancelling confirmation writes nothing");
  await sales.selectOption("contributor");
  await page.getByRole("button", { name: "Confirm domain change", exact: true }).click();
  await expect(
    page.getByText("Domain access updated. A separate read confirmed the recorded decision.", {
      exact: true,
    })
  ).toBeVisible();
  let state = await control();
  assert.equal(state.audit.length, 1);
  assert.equal(state.salesPrepareStatus, 200);
  await page.reload();
  await page.getByRole("combobox", { name: "Member", exact: true }).selectOption("mem:domain-org:domain-member");
  await expect(sales).toHaveValue("contributor");
  proof.cases.push(
    "Contributor decision commits with audit, independent readback and survives reload"
  );
  await sales.selectOption("viewer");
  await page.getByRole("button", { name: "Confirm domain change", exact: true }).click();
  await expect(sales).toHaveValue("viewer");
  state = await control();
  assert.equal(state.salesReadStatus, 200);
  assert.equal(state.salesPrepareStatus, 403);
  proof.cases.push("Downgrade leaves reads available and actual Gateway guard denies preparation");
  await sales.selectOption("revoked");
  await control({ changeReview: true });
  await page.getByRole("button", { name: "Confirm domain change", exact: true }).click();
  await expect(
    page.getByText(
      "Access changed or could not be checked. No update was sent. Refresh and review again.",
      { exact: true }
    )
  ).toBeVisible();
  assert.equal((await control()).audit.length, 2);
  await page.getByRole("button", { name: "Refresh domain access", exact: true }).click();
  await expect(sales).toHaveValue("viewer");
  proof.cases.push("Stale member review is rejected before sending an update");
  await sales.selectOption("revoked");
  await control({ armReadback: true });
  await page.getByRole("button", { name: "Confirm domain change", exact: true }).click();
  await expect(page.getByRole("button", { name: "Retry confirmation", exact: true })).toBeVisible();
  assert.equal((await control()).audit.length, 3);
  await expect(sales).toHaveCount(0);
  await page.getByRole("button", { name: "Retry confirmation", exact: true }).click();
  await expect(sales).toHaveValue("revoked");
  state = await control();
  assert.equal(state.audit.length, 3);
  assert.equal(state.salesReadStatus, 403);
  assert.equal(state.salesPrepareStatus, 403);
  proof.cases.push(
    "Lost readback stays uncertain and same request retry confirms one revocation; reads and writes are denied"
  );
  await page.screenshot({ path: output + "/platform-domain-roles.png", fullPage: true });
  await control({ revoked: true });
  await page.getByRole("button", { name: "Refresh domain access", exact: true }).click();
  await expect(page.getByText("Domain access unavailable", { exact: true })).toBeVisible();
  await expect(sales).toHaveCount(0);
  proof.cases.push(
    "Current administrator membership revocation denies reads and removes stale controls"
  );
  assert.deepEqual(proof.errors, []);
  assert.deepEqual(proof.externalRequests, []);
  assert.equal(proof.cases.length, 7);
} catch (error) {
  proof.failure = String(error);
  process.exitCode = 1;
  if (page)
    await page
      .screenshot({ path: output + "/platform-domain-roles-failure.png", fullPage: true })
      .catch(() => {});
} finally {
  writeFileSync(
    output + "/platform-domain-roles-browser.json",
    JSON.stringify(proof, null, 2) + "\n"
  );
  await browser.close();
  console.log(
    JSON.stringify({ cases: proof.cases.length, errors: proof.errors, failure: proof.failure })
  );
}
