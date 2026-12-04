/** Local browser regression for real entry components with intercepted service fixtures.
 * This never creates a real account, verifies a real email, connects a host or claims live data.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { verifyAuthLayout } from "../circleci/frontend-auth-layout.mjs";
const origin = process.env.ENTRY_DESIGN_ORIGIN || "http://127.0.0.1:5131";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "Fixtures are local only");
const output = process.env.ENTRY_DESIGN_OUTPUT || "/tmp/spine-entry-design";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  extraHTTPHeaders: { "x-workbench-qa": "true" },
});
const page = await context.newPage(),
  errors = [],
  proofs = [];
page.on("pageerror", (error) => errors.push(error.message));
const next = "/workspace/work/account-success/dashboard?owner=me";
const user = {
  id: "fixture-user",
  name: "Design Review",
  email: "review@example.test",
  emailVerified: false,
  createdAt: "2026-11-01T00:00:00Z",
  updatedAt: "2026-11-01T00:00:00Z",
};
let signupAttempts = 0,
  saveAttempts = 0,
  savedProfile = null,
  connected = false,
  records = 0;
const calls = [];
await context.route("**/neondb/auth/**", async (route) => {
  const url = new URL(route.request().url());
  if (url.pathname.endsWith("/sign-up/email")) {
    signupAttempts++;
    return signupAttempts === 1
      ? route.fulfill({ status: 422, json: { message: "Fixture signup failure" } })
      : route.fulfill({ json: { token: null, user } });
  }
  if (url.pathname.endsWith("/email-otp/verify-email"))
    return route.fulfill({ json: { status: true } });
  if (url.pathname.endsWith("/token"))
    return route.fulfill({ json: { token: "fixture.payload.signature" } });
  if (url.pathname.endsWith("/get-session")) return route.fulfill({ json: null });
  return route.fulfill({ status: 400, json: { message: "Fixture only" } });
});
await context.route("**/api/**", async (route) => {
  const request = route.request(),
    url = new URL(request.url());
  calls.push({ path: url.pathname, method: request.method() });
  if (url.pathname === "/api/memory-promotion/pending") return route.fulfill({ json: { data: [{
    id: "host-observation:fixture", topic: "Fixture source record", category: "host_observation",
    content: JSON.stringify({ body: "This is a browser fixture, not live ingestion.", observation: { state: "closed", title: "Fixture source record" } }),
    confidence: null, created_at: "2026-11-01T12:00:00Z", requested_by: "Fixture member",
    metadata: JSON.stringify({ source_type: "host_observation", provider: "github", source_id: "example/repo#7",
      reported_host: "chatgpt", observed_at: "2026-11-01T12:00:00Z", evidence_refs: ["https://github.com/example/repo/pull/7"] }),
  }] } });
  if (url.pathname === "/api/auth/session") {
    assert.equal(request.postDataJSON().returnTo, next);
    return route.fulfill({
      json: { returnTo: "/workspace/setup?" + new URLSearchParams({ next }) },
    });
  }
  if (url.pathname === "/api/spine/organization/profile")
    return route.fulfill({ json: { profile: savedProfile } });
  if (url.pathname === "/api/onboarding/start-workspace" && request.method() === "POST") {
    saveAttempts++;
    if (saveAttempts === 1)
      return route.fulfill({ status: 503, json: { error: "fixture_save_failure" } });
    const body = request.postDataJSON();
    assert.equal(body.role, "cs-manager");
    assert.equal(body.entryDomain, "account-success");
    assert.equal(body.organization, "Northstar");
    assert.equal(body.operatingProfile.primary_category, "product");
    assert.equal(body.tenantId, undefined);
    savedProfile = {
      profile_id: "fixture-profile",
      primary_category: "product",
      industry: body.industry,
    };
    return route.fulfill({
      json: {
        workProfile: {
          role: body.role,
          projectionId: body.entryDomain,
          organization: body.organization,
          industry: body.industry,
        },
      },
    });
  }
  if (url.pathname === "/api/workbench/connected-ecosystem")
    return route.fulfill({
      json: {
        version: "connected-ecosystem-evidence.v1",
        generatedAt: "2026-11-01T12:00:00Z",
        activation: { source: "bootstrap", configVersion: "0", routeCount: 0 },
        routes: [],
        integrations: [],
        activeWorkContext: { state: "none" },
        estate: {
          bindings: connected ? [{ status: "verified", hosts: ["chatgpt"] }] : [],
          providers: [],
          authoritySet: [],
        },
      },
    });
  if (url.pathname === "/api/onboarding/hydrate") {
    assert.ok([next, "/workspace/approvals"].includes(url.searchParams.get("next")));
    return route.fulfill({
      json: {
        providers: connected
          ? [{ state: "healthy", provider: "fixture", lastFullSyncAt: "2026-11-01T12:00:00Z" }]
          : [],
        projection: { status: "ready", records },
      },
    });
  }
  if (url.pathname === "/api/auth/me")
    return route.fulfill({
      json: {
        user: {
          ...user,
          userId: user.id,
          tenantId: "tenant-acme",
          tenantName: "Northstar",
          roles: ["admin"],
          accessibleDomains: ["account-success"],
          workProfile: { role: "cs-manager", projectionId: "account-success" },
        },
      },
    });
  return route.fulfill({ status: 503, json: { error: "unrelated_fixture_unavailable" } });
});
async function audit(name, selector) {
  const scan = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
  if (selector) scan.include(selector);
  const result = await scan.analyze();
  const violations = result.violations.map((v) => ({
    id: v.id,
    help: v.help,
    nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
  }));
  assert.deepEqual(violations, [], name + " accessibility");
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
    name + " overflow"
  );
  proofs.push(name);
}
async function capture(name) {
  await page.screenshot({ path: output + "/" + name + ".png", animations: "disabled" });
}
try {
  await page.goto(origin + "/signup?" + new URLSearchParams({ next }), {
    waitUntil: "domcontentloaded",
  });
  await verifyAuthLayout(page);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await audit("signup-" + width);
    await capture("signup-" + width);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await audit("signup-dark-390");
  await capture("signup-dark-390");
  await page.emulateMedia({ colorScheme: "light" });
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await page.getByLabel("Name", { exact: true }).fill(user.name);
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("local-fixture-password");
  await page.getByRole("button", { name: "Show password" }).click();
  assert.equal(await page.getByLabel("Password", { exact: true }).getAttribute("type"), "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByRole("alert").filter({ hasText: "Could not create your account" }).waitFor();
  assert.equal(await page.getByLabel("Email", { exact: true }).inputValue(), user.email);
  assert.equal(
    await page
      .getByRole("alert")
      .filter({ hasText: "Could not create your account" })
      .evaluate((e) => e === document.activeElement),
    true
  );
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByRole("heading", { name: "Check your email", exact: true }).waitFor();
  await audit("verification-390");
  await capture("verification-390");
  assert.equal(
    await page.getByLabel("Verification code").evaluate((e) => e === document.activeElement),
    true
  );
  await page.getByLabel("Verification code").evaluate((input) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "123 456");
    input.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true })
    );
  });
  assert.equal(await page.getByLabel("Verification code").inputValue(), "123456");
  await page.getByRole("button", { name: "Verify email and continue" }).click();
  await page.waitForURL((url) => url.pathname === "/workspace/setup");
  await page.getByRole("heading", { name: "Bring your workspace to life" }).waitFor();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await audit("onboarding-profile-" + width, '[data-testid="workspace-setup"]');
    await capture("onboarding-profile-" + width);
  }
  await page.getByLabel("Organization name").fill("Northstar");
  await page.getByRole("radio", { name: "Product or software" }).check();
  await page.getByRole("button", { name: "Save business profile" }).click();
  await page.getByText(/couldn't confirm that your profile was saved/).waitFor();
  assert.equal(await page.getByLabel("Organization name").inputValue(), "Northstar");
  await page.getByRole("button", { name: "Save business profile" }).click();
  await page.getByText("Business profile saved and checked. Next, connect a source.").waitFor();
  await page.getByRole("button", { name: "Continue to connections" }).click();
  await audit("onboarding-connection-390", '[data-testid="workspace-setup"]');
  await capture("onboarding-connection-390");
  await page.getByRole("button", { name: "Connect a host", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await page.getByRole("button", { name: "Claude", exact: true }).click();
  assert.match(
    await page.getByRole("link", { name: "Open Claude" }).getAttribute("href"),
    /^https:\/\/claude.ai/
  );
  await page.keyboard.press("Escape");
  connected = true;
  await page.getByRole("button", { name: "Check connection", exact: true }).click();
  await page.getByText(/A connection is verified/).waitFor();
  await page.getByRole("button", { name: "Check first data", exact: true }).click();
  await page.getByText("No records in this view yet").waitFor();
  assert.equal(
    await page.getByRole("link", { name: "Open your workbench", exact: true }).count(),
    0
  );
  await audit("onboarding-empty-data-390", '[data-testid="workspace-setup"]');
  await capture("onboarding-empty-data-390");
  records = 3;
  await page.getByRole("button", { name: "Check again", exact: true }).click();
  await page.getByRole("link", { name: "Open your workbench", exact: true }).waitFor();
  assert.equal(
    await page.getByRole("link", { name: "Open your workbench", exact: true }).getAttribute("href"),
    next
  );
  await capture("onboarding-first-data-390");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Business profile", exact: true }).click();
  await page.getByText("Step 1 · Saved").waitFor();
  assert.equal(saveAttempts, 2);
  await page.goto(origin + "/login?" + new URLSearchParams({ next }), {
    waitUntil: "domcontentloaded",
  });
  await verifyAuthLayout(page);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await audit("login-" + width);
    await capture("login-" + width);
  }
  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await audit("login-dark-390");
  await capture("login-dark-390");
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByLabel("Email", { exact: true }).fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill("invalid-fixture-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByText("Fixture only", { exact: true }).waitFor();
  assert.equal(await page.getByLabel("Password", { exact: true }).inputValue(), "");
  assert.equal(new URL(page.url()).pathname, "/login");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await page.waitForURL((url) => url.pathname === "/auth/forgot-password");
  assert.equal(new URL(page.url()).searchParams.get("next"), next);
  await page.goto(origin + "/workspace/approvals", { waitUntil: "domcontentloaded" });
  await page.getByText("Received source record · Pending review").waitFor();
  await page.getByText("Record fields", { exact: true }).click();
  assert.equal(await page.getByRole("link", { name: "https://github.com/example/repo/pull/7" }).getAttribute("href"), "https://github.com/example/repo/pull/7");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
    await audit("received-record-" + width, '[aria-label="Received source record"]');
    await capture("received-record-" + width);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText("Received source record · Pending review").waitFor();
  assert.deepEqual(errors, [], "Browser exceptions");
  await writeFile(
    output + "/proof.json",
    JSON.stringify(
      { fixtureOnly: true, proofs, calls, signupAttempts, saveAttempts, browserErrors: errors },
      null,
      2
    )
  );
  console.log(
    JSON.stringify({
      fixtureOnly: true,
      proofs,
      signupAttempts,
      saveAttempts,
      browserErrors: errors,
    })
  );
} finally {
  await browser.close();
}
