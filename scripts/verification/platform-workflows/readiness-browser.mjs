import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { readinessMatrix, recoveryCases } from "./readiness-matrix.mjs";

const require = createRequire(new URL("../../../package.json", import.meta.url));
const { chromium, expect } = require("@playwright/test");
const app = process.env.FIXTURE_APP_ORIGIN,
  gateway = process.env.FIXTURE_GATEWAY_ORIGIN;
for (const origin of [app, gateway]) {
  const url = new URL(origin);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.protocol, "http:");
}
const proof = {
  fixture: true,
  scope:
    "Actual Console/BFF, synthetic loopback identity/owners. Rendered is not live, connected, or workflow-complete.",
  matrix: [],
  signedOut: [],
  recovery: [],
  errors: [],
  externalRequestsBlocked: [],
  mutations: [],
  blockedDevelopmentDiagnostics: [],
};
const destinations = process.env.FIXTURE_READINESS_PATH
  ? readinessMatrix.filter((row) => row.path === process.env.FIXTURE_READINESS_PATH)
  : readinessMatrix;
assert.ok(destinations.length > 0);
proof.focused = Boolean(process.env.FIXTURE_READINESS_PATH);
let currentPage;
const browser = await chromium.launch({ channel: "chrome", headless: true });
async function context(token) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
  await context.route("**/*", (route) => {
    const request = route.request(),
      url = new URL(request.url());
    if (![app, gateway].includes(url.origin)) {
      proof.externalRequestsBlocked.push(url.origin);
      return route.abort();
    }
    if (request.method() !== "GET" && request.method() !== "HEAD") {
      if (url.pathname === "/__nextjs_original-stack-frames") {
        proof.blockedDevelopmentDiagnostics.push(url.pathname);
        return route.abort();
      }
      proof.mutations.push({ path: url.pathname, method: request.method() });
      return route.abort();
    }
    return route.continue();
  });
  if (token)
    await context.addCookies([
      { name: "iw_session", value: token, url: app, httpOnly: true, sameSite: "Lax" },
    ]);
  const page = await context.newPage();
  currentPage = page;
  page.fixturePendingReads = new Set();
  page.fixtureReadResults = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (path.startsWith("/api/")) page.fixtureReadResults.push({ path, status: response.status() });
  });
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) page.fixturePendingReads.add(request);
  });
  const completed = (request) => page.fixturePendingReads.delete(request);
  page.on("requestfinished", completed);
  page.on("requestfailed", completed);
  page.on("pageerror", (error) =>
    proof.errors.push({ path: new URL(page.url()).pathname, message: error.message })
  );
  return { context, page };
}
async function settle(page, path) {
  page.fixtureReadResults = [];
  const response = await page.goto(app + path, { waitUntil: "domcontentloaded", timeout: 60000 });
  assert.equal(response.status(), 200, path);
  const main = page.locator("main");
  await expect(main.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 60000 });
  await page.waitForLoadState("load", { timeout: 20000 });
  await expect.poll(() => page.fixturePendingReads.size, { timeout: 20000 }).toBe(0);
  await expect(main.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 45000 });
  const reading = main
    .getByRole("status")
    .filter({ hasText: /^(Reading|Loading|Refreshing|Checking).*[.…]$/i });
  await expect(reading).toHaveCount(0, { timeout: 45000 });
  const text = await main.innerText();
  assert.ok(text.trim().length > 60, `Empty main panel: ${path}`);
  assert.ok(!/Application error:|client-side exception|Something went wrong/.test(text), path);
  return { main, text, status: response.status() };
}
try {
  const signedIn = await context("local-operator");
  for (const row of destinations) {
    const { main, text, status } = await settle(signedIn.page, row.path);
    const signals = await main.locator('[role="alert"]').allTextContents();
    assert.ok(
      !signedIn.page.fixtureReadResults.some((read) => read.status === 409),
      `Stable fixture scope rejected on ${row.path}`
    );
    proof.matrix.push({
      ...row,
      status,
      mainHeading: await main.getByRole("heading", { level: 1 }).first().innerText(),
      mainCharacters: text.length,
      observedState: row.limitation
        ? "explicitly_unavailable"
        : /unavailable|could not|not configured|not yet bound|not yet resolved|needs a contract/i.test(
              text
            )
          ? "rendered_with_unavailable_evidence"
          : "rendered",
      alerts: signals,
      dataReads: signedIn.page.fixtureReadResults,
    });
    if (["/account", "/integrate", "/intelligence/models"].includes(row.path)) {
      await signedIn.page.screenshot({
        path:
          process.env.FIXTURE_OUTPUT_DIRECTORY +
          `/platform-readiness-${row.path.slice(1).replaceAll("/", "-")}.png`,
        fullPage: true,
      });
    }
  }
  await signedIn.context.close();
  const signedOut = await context();
  for (const row of destinations) {
    const response = await signedOut.page.goto(app + row.path, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    if (row.boundary === "operator") {
      assert.ok([200, 404].includes(response.status()), row.path);
      await expect(signedOut.page.getByRole("heading", { name: "404", exact: true })).toBeVisible();
      proof.signedOut.push({ path: row.path, state: "operator_not_found" });
    } else {
      assert.equal(response.status(), 200, row.path);
      await expect(
        signedOut.page.getByRole("heading", { name: "Sign in required", exact: true })
      ).toBeVisible();
      const href = await signedOut.page
        .getByRole("link", { name: "Continue with One Access", exact: true })
        .getAttribute("href");
      assert.equal(new URL(href).origin, gateway);
      assert.equal(new URL(href).pathname, "/login");
      proof.signedOut.push({ path: row.path, state: "sign_in_required" });
    }
  }
  await signedOut.context.close();
  for (const state of proof.focused ? [] : ["unavailable", "denied"]) {
    const denied = await context("local-owner-" + state);
    for (const row of recoveryCases) {
      const { main } = await settle(denied.page, row.path);
      await expect(main.getByText(row[state]).first()).toBeVisible();
      proof.recovery.push({ path: row.path, state, visible: true });
    }
    await denied.context.close();
  }
  const member = await context("local-member");
  await member.page.goto(app + "/control/tenants");
  await expect(member.page.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  proof.recovery.push({ path: "/control/tenants", state: "member_not_operator", visible: true });
  await member.context.close();
  const expired = await context("local-operator");
  await settle(expired.page, "/capabilities");
  await expired.context.addCookies([
    { name: "iw_session", value: "expired", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  await expired.page.getByRole("link", { name: "Continue with Twin", exact: true }).click();
  const main = expired.page.locator("main");
  await expect(
    main.getByRole("heading", { name: "We couldn’t verify your session", exact: true })
  ).toBeVisible();
  await expect(main.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
  await expired.page.evaluate(() =>
    window.history.replaceState(null, "", window.location.pathname + "?from=readiness")
  );
  await expired.context.addCookies([
    { name: "iw_session", value: "local-operator", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  const reloaded = expired.page.waitForEvent("request", {
    predicate: (request) => request.isNavigationRequest() && request.resourceType() === "document",
  });
  await main.getByRole("link", { name: "Try again", exact: true }).click();
  assert.equal(new URL((await reloaded).url()).searchParams.get("from"), "readiness");
  await expect(
    expired.page.locator("main").getByRole("heading", { name: "Twin Home", exact: true })
  ).toBeVisible();
  proof.recovery.push({
    path: "/intelligence/twin",
    state: "expired_client_navigation_then_full_reload",
    visible: true,
    queryPreserved: true,
  });
  await expired.context.close();
  assert.equal(proof.matrix.length, destinations.length);
  assert.equal(proof.signedOut.length, destinations.length);
  assert.deepEqual(proof.errors, []);
  assert.deepEqual(proof.mutations, []);
} catch (error) {
  proof.failure = String(error);
  if (currentPage && !currentPage.isClosed()) {
    proof.failurePage = {
      path: new URL(currentPage.url()).pathname,
      statusTexts: await currentPage.getByRole("status").allTextContents(),
      main: await currentPage
        .locator("main")
        .innerText()
        .catch(() => ""),
      pendingReads: [...currentPage.fixturePendingReads].map(
        (request) => new URL(request.url()).pathname
      ),
    };
    await currentPage
      .screenshot({
        path: process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-readiness-failure.png",
        fullPage: true,
      })
      .catch(() => {});
  }
  process.exitCode = 1;
} finally {
  writeFileSync(
    process.env.FIXTURE_OUTPUT_DIRECTORY + "/platform-readiness-browser.json",
    JSON.stringify(proof, null, 2) + "\n"
  );
  await browser.close();
  console.log(
    JSON.stringify({
      panels: proof.matrix.length,
      signedOut: proof.signedOut.length,
      recovery: proof.recovery.length,
      errors: proof.errors,
      failure: proof.failure,
    })
  );
}
