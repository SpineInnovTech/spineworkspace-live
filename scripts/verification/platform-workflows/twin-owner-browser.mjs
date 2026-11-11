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
    "Actual Console/BFF, Gateway role gate/adapter and Intelligence SQLite proposal owner. Identity, model transport and canonical admission responses are synthetic. No production/provider proof.",
  cases: [],
  errors: [],
  externalRequests: [],
};
const control = async (command) => {
  const response = await fetch(gateway + "/fixture-twin-control", {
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
  await page.goto(app + "/intelligence/twin?workId=original-work&planId=xpl_original", {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });
  const objective = page.getByRole("textbox", { name: "Your objective for Twin", exact: true }),
    records = page.getByRole("combobox", { name: "Business context", exact: true });
  await expect(records.locator("option", { hasText: "Admitted fixture company" })).toHaveCount(1, {
    timeout: 30000,
  });
  await expect(
    page.getByText("1 admitted records in this bounded window.", { exact: false })
  ).toBeVisible();
  assert.equal((await control()).models.answers, 0);
  proof.cases.push(
    "Canonical admission observations render with no inference or invented run history"
  );
  const authority = page.locator("details").filter({ hasText: "Inspect authority and domain access" });
  await authority.locator("summary").click();
  await expect(authority.getByText("Your access: Fixture Administrator.", { exact: false })).toBeVisible();
  await expect(authority.getByRole("row").filter({ hasText: "Sales" }).getByRole("cell", { name: "Contributor", exact: true })).toBeVisible();
  await expect(authority.getByText("Domain access unavailable", { exact: true })).toHaveCount(0);
  await expect(authority.getByRole("combobox")).toHaveCount(0);
  proof.cases.push(
    "Twin authority panel independently reads current-member domain rights through Gateway and Tenants SQLite; no grant controls are exposed"
  );
  await authority.locator("summary").click();
  await records.selectOption("account-fixture");
  await objective.fill("Explain the admitted fixture company");
  await page.getByRole("button", { name: "Ask Twin", exact: true }).click();
  await expect(
    page.getByText("Fixture answer grounded in the selected admitted record.", { exact: true })
  ).toBeVisible();
  assert.equal((await control()).models.answers, 1);
  proof.cases.push(
    "Ask passes scoped entity re-read and actual owner stream completion; answer is not saved Work"
  );
  await control({ admissionRemoved: true });
  await page.getByRole("button", { name: "Ask Twin", exact: true }).click();
  await expect(
    page.getByText("No completed result was confirmed.", { exact: false })
  ).toBeVisible();
  await expect(
    page.getByText("Fixture answer grounded in the selected admitted record.", { exact: true })
  ).toHaveCount(0);
  assert.equal((await control()).models.answers, 1);
  proof.cases.push(
    "Removed canonical admission fails before model transport and hides prior answer"
  );
  await control({ admissionRemoved: false });
  await page.getByRole("button", { name: "Prepare saved proposal", exact: true }).click();
  await expect(
    page.getByText("Proposal saved and independently verified. It has no execution authority.", {
      exact: true,
    })
  ).toBeVisible();
  let state = await control();
  assert.equal(state.models.proposals, 1);
  assert.equal(state.plans.length, 1);
  assert.equal(state.plans[0].status, "complete");
  const first = new URL(page.url());
  assert.equal(first.searchParams.get("workId"), "original-work");
  assert.equal(first.searchParams.get("planId"), "xpl_original");
  assert.equal(first.searchParams.get("twinProposalId"), state.plans[0].id);
  await page.reload();
  await expect(
    page.getByText("Saved proposal independently read. No action has been executed.", {
      exact: true,
    })
  ).toBeVisible();
  assert.equal((await control()).models.proposals, 1);
  proof.cases.push(
    "Durable proposal independent read and reload preserve original Work reference without inference replay"
  );
  await page.screenshot({ path: output + "/platform-twin-owner-ready.png", fullPage: true });
  await objective.fill("Prepare a separate fixture review");
  await control({ armReadback: true });
  await page.getByRole("button", { name: "Prepare saved proposal", exact: true }).click();
  await expect(
    page.getByText("No completed result was confirmed.", { exact: false })
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Saved proposal", exact: true })).toHaveCount(0);
  state = await control();
  assert.equal(state.models.proposals, 2);
  assert.equal(state.plans.length, 2);
  await page.getByRole("button", { name: "Check or retry same proposal", exact: true }).click();
  await expect(
    page.getByText("Proposal saved and independently verified. It has no execution authority.", {
      exact: true,
    })
  ).toBeVisible();
  state = await control();
  assert.equal(state.models.proposals, 2);
  assert.equal(state.plans.length, 2);
  proof.cases.push(
    "Lost readback remains uncertain; same-request recovery reads the existing claim without another generation"
  );
  await control({ partial: true });
  await objective.fill("Check partial response handling");
  await page.getByRole("button", { name: "Ask Twin", exact: true }).click();
  await expect(
    page.getByText("No completed result was confirmed.", { exact: false })
  ).toBeVisible();
  await expect(
    page.getByText("Fixture answer grounded in the selected admitted record.", { exact: true })
  ).toHaveCount(0);
  proof.cases.push("Partial model output never becomes a successful answer");
  await control({ restricted: true, domain: "finance", partial: false });
  await page.goto(
    app + "/intelligence/twin?twinProposalId=" + first.searchParams.get("twinProposalId")
  );
  await expect(
    page.getByText("This proposal is not complete or is unavailable to you in this workspace.", {
      exact: true,
    })
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Saved proposal", exact: true })).toHaveCount(0);
  const selector = encodeURIComponent(
    JSON.stringify(["domain-org", "domain-workspace", "domain-admin"])
  );
  const blocked = await page.evaluate(async (scope) => {
    const response = await fetch("/api/v1/workspace-twin/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-platform-board-scope": scope },
      body: JSON.stringify({ query: "Read the old Sales context", entity_id: "account-fixture" }),
    });
    return response.status;
  }, selector);
  assert.equal(blocked, 409);
  const beforeRestricted = await control();
  await objective.fill("Prepare a text-only Finance review");
  await page.getByRole("button", { name: "Prepare saved proposal", exact: true }).click();
  await expect(
    page.getByText("Proposal saved and independently verified. It has no execution authority.", {
      exact: true,
    })
  ).toBeVisible();
  assert.equal((await control()).models.proposals, beforeRestricted.models.proposals + 1);
  const financeLink = page.url();
  await page.screenshot({
    path: output + "/platform-twin-domain-restricted-ready.png",
    fullPage: true,
  });
  await control({ domain: "personal" });
  await page.reload();
  await expect(
    page.getByText("This proposal is not complete or is unavailable to you in this workspace.", {
      exact: true,
    })
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Saved proposal", exact: true })).toHaveCount(0);
  const personalBlocked = await page.evaluate(async (scope) => {
    const response = await fetch("/api/v1/workspace-twin/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-platform-board-scope": scope },
      body: JSON.stringify({ query: "Read old Sales context through Personal", entity_id: "account-fixture" }),
    });
    return response.status;
  }, selector);
  assert.equal(personalBlocked, 409);
  await control({ domain: "finance" });
  await page.goto(financeLink);
  await expect(
    page.getByText(
      "Saved proposal independently read. Business evidence is currently unavailable; no action has been executed.",
      { exact: true }
    )
  ).toBeVisible();
  proof.cases.push(
    "Revoked Sales evidence and old proposals cannot be read through Finance or Personal; text-only proposals stay usable and bound to their exact context"
  );
  await control({ revoked: true, domain: "sales" });
  await page.getByRole("button", { name: "Refresh evidence", exact: true }).click();
  await expect(
    page.getByText("Your current access does not permit this request.", { exact: false })
  ).toBeVisible();
  await expect(records.locator("option", { hasText: "Admitted fixture company" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Ask Twin", exact: true })).toBeDisabled();
  proof.cases.push("Current domain revocation denies owner access and clears previous evidence");
  await page.screenshot({ path: output + "/platform-twin-owner.png", fullPage: true });
  assert.deepEqual(proof.errors, []);
  assert.deepEqual(proof.externalRequests, []);
} catch (error) {
  proof.failure = error.message;
  if (page)
    await page.screenshot({ path: output + "/platform-twin-owner-failure.png", fullPage: true });
  throw error;
} finally {
  writeFileSync(output + "/platform-twin-owner-browser.json", JSON.stringify(proof, null, 2));
  await browser.close();
}
