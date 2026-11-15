import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { personalFixtureIds } from "./personal-intake-fixture.mjs";
const require = createRequire(new URL("../../../package.json", import.meta.url));
const { chromium, expect } = require("@playwright/test");
const browser = await chromium.launch({ channel: "chrome", headless: true }),
  app = process.env.FIXTURE_APP_ORIGIN,
  output = process.env.FIXTURE_OUTPUT_DIRECTORY;
for (const origin of [app, process.env.FIXTURE_GATEWAY_ORIGIN]) {
  const url = new URL(origin);
  assert.equal(url.hostname, "127.0.0.1");
  assert.equal(url.protocol, "http:");
}
const proof = {
  fixture: true,
  ownerTransport:
    "Loopback synthetic Gateway. Actual Console/BFF. Separate SQLite/PostgreSQL owner proofs; no live provider or production mutation.",
  panels: [],
  additionalPanels: [],
  workflows: [],
  errors: [],
};
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 } });
  await context.route("**/*", (route) =>
    [app, process.env.FIXTURE_GATEWAY_ORIGIN].includes(new URL(route.request().url()).origin)
      ? route.continue()
      : route.abort()
  );
  await context.addCookies([
    { name: "iw_session", value: "local-operator", url: app, httpOnly: true, sameSite: "Lax" },
  ]);
  const page = await context.newPage();
  page.on("pageerror", (error) => proof.errors.push(error.message));
  const panels = [
    ["/pipelines", "Observed normalization stages"],
    ["/pipelines/runs", "Recorded runs"],
    ["/pipelines/workflows", "Event-driven normalization"],
    ["/context/graph", "Workspace entities"],
    ["/activity", "Your activity"],
    ["/govern/policies", "Current policy"],
    ["/govern/executions", "Execution receipts"],
    ["/govern/audit", "Decision and execution audit"],
    ["/govern/traces", "Recorded correlation chains"],
    ["/govern/observability", "Recorded workflow outcomes"],
    ["/control/tenants", "Tenant directory"],
    ["/control/releases", "Release ledger"],
    ["/control/incidents", "Drift and incidents"],
    ["/control/access", "Your current operator authority"],
    ["/intelligence/routing", "Workspace model route policy"],
    ["/intelligence/playground", "Prompt and context preflight"],
    ["/intelligence/twin/agents", "Twin contributor enrollment"],
    ["/context/memory-providers", "Workspace memory provider"],
    ["/developers/playground", "Check a Platform API"],
    ["/developers/webhooks", "Register an event receiver"],
    ["/developers/logs", "Saved API checks"],
    ["/developers/usage", "Observed check usage"],
  ];
  for (const [path, title] of panels) {
    const response = await page.goto(app + path, { waitUntil: "domcontentloaded", timeout: 60000 });
    assert.equal(response.status(), 200, path);
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible({
      timeout: 60000,
    });
    const text = await page.locator("main").innerText();
    assert.ok(!text.includes("This module is not yet bound"), path);
    proof.panels.push({ path, title, verified: true });
  }
  await page.goto(app + "/pipelines/workflows");
  await page.getByRole("button", { name: "Pause new intake", exact: true }).click();
  await expect(page.getByText("Intake paused", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Intake paused", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Resume intake", exact: true }).click();
  await expect(page.getByText("Intake enabled", { exact: true })).toBeVisible();
  proof.workflows.push("Pipeline pause/resume independently read back and survives reload");
  await page.goto(app + "/context/graph");
  await page.getByRole("button", { name: /Fixture Company/ }).click();
  await expect(
    page.getByRole("img", { name: "Recorded neighbors of Fixture Company" })
  ).toBeVisible();
  await page.screenshot({ path: output + "/platform-entity-graph.png", fullPage: true });
  proof.workflows.push(
    "Graph selection renders the fixture admission, relationship and provenance contract"
  );
  await page.goto(app + "/govern/policies");
  await page.getByLabel("Decision validity in seconds").fill("300");
  await page.getByLabel("Reason").fill("Fixture review of policy duration");
  await page.getByRole("button", { name: "Save policy and verify", exact: true }).click();
  await expect(page.getByText("Fixture review of policy duration", { exact: true })).toBeVisible();
  proof.workflows.push("Tenant policy save produces an independently read immutable change");
  await page.goto(app + "/control/tenants");
  await page.getByRole("button", { name: "Rename", exact: true }).click();
  await page.getByLabel("Display name").fill("Reviewed fixture organization");
  await page.getByLabel("Audit note").fill("Fixture operator review");
  await page.getByRole("button", { name: "Confirm and save", exact: true }).click();
  await expect(page.getByText("Reviewed fixture organization", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Reviewed fixture organization", { exact: true })).toBeVisible();
  proof.workflows.push(
    "Operator tenant rename requires review and audit readback, survives reload"
  );
  await page.goto(app + "/control/incidents");
  await page.getByRole("button", { name: "Record incident", exact: true }).click();
  await page.getByLabel("Affected tenant ID").fill("fixture-operator-org");
  await page.getByLabel("Incident title").fill("Fixture pipeline investigation");
  await page.getByLabel("Audit note").fill("Fixture incident opening");
  await page.getByRole("button", { name: "Confirm and save", exact: true }).click();
  await expect(page.getByText("Fixture pipeline investigation", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Acknowledge", exact: true }).click();
  await page.getByLabel("Audit note").fill("Fixture incident acknowledged");
  await page.getByRole("button", { name: "Confirm and save", exact: true }).click();
  await page.getByRole("button", { name: "Resolve", exact: true }).click();
  await page.getByLabel("Audit note").fill("Fixture incident reviewed");
  await page.getByRole("button", { name: "Confirm and save", exact: true }).click();
  await expect(page.getByText("resolved", { exact: true })).toBeVisible();
  proof.workflows.push("Incident create, acknowledge and resolve with separate owner reads");
  await page.goto(app + "/control/releases");
  await page.getByRole("button", { name: "Review record", exact: true }).click();
  await page.getByLabel("Review decision").selectOption("needs_attention");
  await page.getByLabel("Audit note").fill("Fixture artifact needs attention");
  await page.getByRole("button", { name: "Confirm and save", exact: true }).click();
  await expect(page.getByText("needs attention", { exact: true })).toBeVisible();
  proof.workflows.push("Exact release record review does not publish or change deployment state");
  await page.goto(app + "/intelligence/routing");
  await page
    .getByRole("checkbox", { name: "Allow admitted model routes in this workspace", exact: true })
    .check();
  await page.getByRole("button", { name: "Save workspace settings", exact: true }).click();
  await expect(
    page.getByText("Workspace settings were independently verified.", { exact: true })
  ).toBeVisible();
  await page.goto(app + "/intelligence/twin/agents");
  await page.getByRole("checkbox", { name: /Analyst/i }).check();
  await page.getByRole("button", { name: "Save workspace settings", exact: true }).click();
  await expect(
    page.getByText("Workspace settings were independently verified.", { exact: true })
  ).toBeVisible();
  await page.goto(app + "/context/memory-providers");
  await page.getByLabel("Memory access").selectOption("read_only");
  await page.getByRole("button", { name: "Save workspace settings", exact: true }).click();
  await expect(
    page.getByText("Workspace settings were independently verified.", { exact: true })
  ).toBeVisible();
  proof.workflows.push(
    "Routing, contributor enrollment and memory policy persist through exact revision/readback"
  );
  await page.goto(app + "/intelligence/playground");
  await page.getByLabel("Prompt", { exact: true }).fill("Inspect fixture company context");
  await page.getByLabel("Supplied context").fill("Synthetic company evidence");
  await page.getByRole("button", { name: /Run preflight/ }).click();
  await expect(
    page.getByText("The preflight was independently verified. No model call was made.", {
      exact: true,
    })
  ).toBeVisible();
  proof.workflows.push("Intelligence preflight persists a route decision without paid inference");
  await page.goto(app + "/developers/webhooks");
  await page.getByLabel("Name", { exact: true }).fill("Fixture receiver");
  await page.getByLabel("HTTPS receiver URL").fill("https://receiver.fixture.example/events");
  await page.getByLabel("Receiver signing secret").fill("synthetic-fixture-signing-material-0001");
  await page.getByRole("button", { name: "Save paused endpoint", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Fixture receiver", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Activate", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await page.goto(app + "/developers/playground");
  await page.getByRole("button", { name: "Run read check", exact: true }).click();
  await expect(page.getByLabel("API check result")).toContainText("local-operator");
  await page.goto(app + "/developers/webhooks");
  await expect(page.getByText("Receiver acknowledgement verified", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByRole("button", { name: "Activate", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Revoke", exact: true }).click();
  await expect(page.getByText(/revoked · revision/)).toBeVisible();
  proof.workflows.push(
    "Register paused receiver, activate, run approved read, inspect delivery acknowledgement, pause and revoke; no external fixture request"
  );
  await page.goto(app + "/configuration");
  await expect(page.getByRole("heading", { name: "Workspace configuration", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Create a workspace draft", exact: true })).toBeVisible();
  proof.additionalPanels.push({ path: "/configuration", title: "Workspace configuration", verified: true });
  await page.getByLabel("Workspace name", { exact: true }).fill("Reviewed fixture workspace");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Configuration v2", exact: true })).toBeVisible();
  proof.additionalPanels.push({ path: "/configuration/versions/config-fixture-2", title: "Configuration version", verified: true });
  await expect(page.getByRole("button", { name: "Apply workspace name", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Validate", exact: true }).click();
  await expect(page.getByText("The draft passed structural validation.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply workspace name", exact: true })).toBeEnabled();
  await expect(page.getByText("Original fixture workspace", { exact: true })).toBeVisible();
  await expect(page.getByText("Reviewed fixture workspace", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Apply workspace name", exact: true }).click();
  await expect(page.getByText("Workspace name applied. Independent readback is still required.", { exact: true })).toBeVisible();
  await expect(page.getByText("This version has not been read back from the runtime, so its effect is unverified.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Read back from runtime", exact: true }).click();
  await expect(page.getByText("configuration.observed", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Workspace name independently read back from the synthetic owner.", { exact: true })).toBeVisible();
  await page.screenshot({ path: output + "/platform-configuration-observed.png", fullPage: true });
  await page.goto(app + "/configuration/versions/config-fixture-1");
  await page.getByRole("button", { name: "Create rollback draft", exact: true }).click();
  await expect(page.getByText("Created draft v3 from v1. Validate and activate it to complete the rollback.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Open the new draft", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Configuration v3", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply workspace name", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Validate", exact: true })).toBeEnabled();
  const configuration = await fetch(process.env.FIXTURE_GATEWAY_ORIGIN + "/api/v1/configuration-lifecycle/fixture-proof", {
    headers: { authorization: "Bearer local-operator", "x-tenant-id": "fixture-operator-org", "x-expected-workspace-id": "local-test-workspace" },
  }).then(response => { assert.equal(response.status, 200); return response.json(); });
  assert.equal(configuration.fixture, true);
  assert.equal(configuration.name, "Reviewed fixture workspace");
  assert.equal(configuration.activeVersionId, "config-fixture-2");
  assert.equal(configuration.versions[0].status, "draft");
  assert.equal(configuration.versions[0].rollbackOf, "config-fixture-1");
  assert.equal(configuration.versions[0].payload.workspace.name, "Original fixture workspace");
  const calls = configuration.calls.map(call => `${call.method} ${call.path}`);
  const applied = calls.indexOf("POST /versions/config-fixture-2/apply");
  const observed = calls.indexOf("POST /observe");
  assert.ok(applied > calls.indexOf("POST /versions/config-fixture-2/validate"));
  assert.ok(calls.slice(0, applied).includes("GET /versions/config-fixture-2/impact"));
  assert.ok(observed > applied);
  assert.ok(calls.slice(observed + 1).includes("GET /versions/config-fixture-2"));
  assert.ok(calls.indexOf("POST /versions/config-fixture-1/rollback") > observed);
  proof.configuration = { scope: "name-only", calls, activeVersionId: configuration.activeVersionId,
    rollbackDraft: configuration.versions[0].id, actualConsole: true, syntheticOwner: true };
  proof.workflows.push("Configuration name-only draft, validate, exact impact apply, separate readback/reload and unapplied rollback draft");
  const personalPrefix = process.env.FIXTURE_GATEWAY_ORIGIN + "/api/v1/activation/personal/hubspot";
  const personalHeaders = { authorization: "Bearer local-operator", "x-tenant-id": "fixture-operator-org", "x-expected-workspace-id": "local-test-workspace" };
  const readPersonalProof = async () => {
    const response = await fetch(personalPrefix + "/fixture-proof", { headers: personalHeaders });
    assert.equal(response.status, 200); return response.json();
  };
  await page.goto(app + "/integrate/activate");
  await expect(page.getByRole("heading", { name: "Activate a personal company connection", exact: true })).toBeVisible();
  proof.additionalPanels.push({ path: "/integrate/activate", title: "Activate a personal company connection", verified: true });
  await page.getByRole("combobox", { name: /Your company grant/ }).selectOption(personalFixtureIds.grantId);
  await page.getByLabel("Existing Work reference", { exact: true }).fill(personalFixtureIds.workId);
  await page.getByRole("button", { name: "Start or resume personal intake", exact: true }).click();
  await expect(page.getByText("Intake pending. Canonical persistence is not yet verified.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Import or retry this company", exact: true }).click();
  await expect(page.getByText("Intake queued. Canonical persistence is not yet verified.", { exact: true })).toBeVisible();
  await expect(page.getByText("Canonical receipt verified. The same Work can resume.", { exact: true })).toHaveCount(0);
  const admitted = await fetch(personalPrefix + "/fixture-commit", { method: "POST", headers: personalHeaders });
  assert.equal(admitted.status, 200);
  await page.getByRole("button", { name: "Inspect intake", exact: true }).click();
  await expect(page.getByText("Canonical receipt verified. The same Work can resume.", { exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Inspect intake", exact: true }).click();
  await expect(page.getByText("Canonical receipt verified. The same Work can resume.", { exact: true })).toBeVisible();
  const beforeReturn = await readPersonalProof(), returnRequests = [];
  const trackReturn = request => returnRequests.push({ method: request.method(), path: new URL(request.url()).pathname });
  page.on("request", trackReturn);
  await page.getByRole("link", { name: "Resume this Work in Twin", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Resume personal company Work", exact: true })).toBeVisible();
  await expect(page.getByText("Work " + personalFixtureIds.workId, { exact: true })).toBeVisible();
  await expect(page.getByText("Canonical receipt verified. Continuing the same Work.", { exact: true })).toBeVisible();
  await expect(page.getByText("Work link is incomplete", { exact: true })).toHaveCount(0);
  assert.equal(new URL(page.url()).searchParams.get("workId"), personalFixtureIds.workId);
  assert.equal(new URL(page.url()).searchParams.get("personalActivationId"), personalFixtureIds.activationId);
  const afterReturn = await readPersonalProof();
  page.off("request", trackReturn);
  assert.ok(returnRequests.every(request => request.method === "GET"), JSON.stringify(returnRequests));
  assert.equal(afterReturn.fixture, true);
  assert.equal(afterReturn.activation.workId, personalFixtureIds.workId);
  assert.equal(afterReturn.activation.id, personalFixtureIds.activationId);
  assert.equal(afterReturn.calls.filter(call => call.method === "POST").length, 2);
  assert.ok(afterReturn.calls.length > beforeReturn.calls.length);
  assert.ok(afterReturn.calls.slice(beforeReturn.calls.length).every(call => call.method === "GET" && call.path === "/" + personalFixtureIds.activationId));
  const personalCalls = afterReturn.calls.map(call => `${call.method} ${call.path}`);
  const intakeCall = personalCalls.indexOf(`POST /${personalFixtureIds.activationId}/intake`);
  assert.ok(personalCalls.slice(intakeCall + 1).includes(`GET /${personalFixtureIds.activationId}`));
  proof.personalIntake = { fixture: true, actualConsole: true, syntheticOwner: true, ...personalFixtureIds, calls: personalCalls, returnRequests, retainedWork: true, noReturnMutation: true };
  await page.screenshot({ path: output + "/platform-personal-work-resumed.png", fullPage: true });
  proof.workflows.push("Personal grant and existing Work intake: queued remains unverified, independent receipt/reload, exact same Work returns to Twin with only reads");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(app + "/control/incidents");
  await expect(
    page.getByRole("heading", { name: "Drift and incidents", exact: true })
  ).toBeVisible();
  const widths = await page.evaluate(() => ({
    screen: window.innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  assert.ok(widths.content <= widths.screen + 1, JSON.stringify(widths));
  proof.workflows.push("Incident workflow main panel fits mobile width");
  assert.equal(proof.errors.length, 0);
  assert.equal(proof.panels.length, 22);
  assert.equal(proof.additionalPanels.length, 3);
  assert.equal(proof.workflows.length, 12);
} catch (error) {
  proof.failure = String(error);
  process.exitCode = 1;
} finally {
  writeFileSync(
    output + "/platform-workflow-panels-browser.json",
    JSON.stringify(proof, null, 2) + "\n"
  );
  await browser.close();
  console.log(
    JSON.stringify({
      panels: proof.panels.length,
      additionalPanels: proof.additionalPanels.length,
      workflows: proof.workflows.length,
      errors: proof.errors,
      failure: proof.failure,
    })
  );
}
