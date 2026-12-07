/**
 * Platform Console local browser proofs — any authorized admin on loopback (fixture JWT + mock gateway).
 */
import { test, expect } from "@playwright/test";

import { openConsoleFixtureSession } from "./helpers/platform-console-session";

test.describe("Platform Console (local fixture session)", () => {
  test.beforeEach(async ({ page }) => {
    await openConsoleFixtureSession(page);
  });

  test("Platform Home shows live KPI strip from Board overview", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Pending approvals/i).first()).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/Awaiting your approval/i)).toBeVisible({ timeout: 25_000 });
  });

  test("Govern approval queue loads mock fixtures", async ({ page }) => {
    await page.goto("/govern/approvals", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Screen S232/i)).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/crm\.account\.update|email\.send/i).first()).toBeVisible({
      timeout: 25_000,
    });
  });

  test("Govern approval review detail uses two-column layout", async ({ page }) => {
    await page.goto("/govern/approvals/xpl_mock_console_1", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /crm\.account\.update/i })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText(/Screen S233/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByLabel("Approval at a glance")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Risk tier").first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Plan summary")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Authority chain")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Declared effects")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/hubspot\.crm\.account\.update/i)).toBeVisible({ timeout: 15_000 });
  });

  test("Integration Manager connection detail rail reads mock gateway", async ({ page }) => {
    await page.goto("/integrate?view=connections&connection=cnn_mock_hubspot", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByText(/HubSpot \(mock\)/i).first()).toBeVisible({ timeout: 25_000 });
    await expect(page.getByLabel("Connection detail")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Provider")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("healthy", { exact: true })).toBeVisible({ timeout: 25_000 });
  });

  test("Govern traces panel loads mock governance-console evidence", async ({ page }) => {
    await page.goto("/govern/traces", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Recorded correlation chains")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("cell", { name: "crm.account.update" })).toBeVisible({
      timeout: 15_000,
    });
    await page.getByText("crm.account.update · Awaiting review").click();
    await expect(page.getByText("corr_mock_console_1")).toBeVisible({ timeout: 15_000 });
  });

  test("Govern audit panel loads mock governance-console evidence", async ({ page }) => {
    await page.goto("/govern/audit", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Decision and execution audit")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("cell", { name: "email.send" })).toBeVisible({ timeout: 15_000 });
  });

  test("Govern executions panel loads mock governance-console evidence", async ({ page }) => {
    await page.goto("/govern/executions", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Execution receipts" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByRole("cell", { name: "crm.account.update" })).toBeVisible({
      timeout: 15_000,
    });
  });

  test("Govern observability panel loads mock outcome counts", async ({ page }) => {
    await page.goto("/govern/observability", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Recorded workflow outcomes" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Awaiting review").first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Inspect recorded outcomes" })).toBeVisible({
      timeout: 15_000,
    });
  });

  test("Activity panel loads mock governance-console activity view", async ({ page }) => {
    await page.goto("/activity", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Your activity" })).toBeVisible({ timeout: 25_000 });
    await expect(page.getByRole("cell", { name: "crm.account.update" })).toBeVisible({ timeout: 15_000 });
  });

  test("Context knowledge search returns mock authorized hits", async ({ page }) => {
    await page.goto("/context/knowledge", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Search knowledge" })).toBeVisible({
      timeout: 25_000,
    });
    await page.getByLabel("Search text").fill("renewal");
    await page.getByRole("button", { name: "Search knowledge" }).click();
    await expect(page.getByText("Northwind renewal brief (mock)")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/renewal timeline/i)).toBeVisible({ timeout: 15_000 });
  });

  test("Context continuity lists mock workspace run", async ({ page }) => {
    await page.goto("/context/continuity", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Northwind renewal save")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("running", { exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test("Usage shows the labeled zero meter", async ({ page }) => {
    await page.goto("/usage", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("console.reads (mock)")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Labeled fixture. This meter is not a live charge.")).toBeVisible();
  });

  test("Model routing shows the disabled default policy", async ({ page }) => {
    await page.goto("/intelligence/routing", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/default policy: routing, contributors and memory disabled/i)).toBeVisible({
      timeout: 25_000,
    });
    await expect(
      page.getByText("No server-admitted model routes are currently available.")
    ).toBeVisible();
    await expect(page.getByText(/does not create connections or prove provider availability/i)).toBeVisible();
  });

  test("Entity graph lists the labeled admitted account", async ({ page }) => {
    await page.goto("/context/graph", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("button", { name: /Northwind \(mock\)/ })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("2 admitted nodes · 1 relationships")).toBeVisible();
    await expect(page.getByText(/does not infer missing links/i)).toBeVisible();
  });

  test("Fabric Store reads the scoped mock graph and opens its relationship view", async ({ page }) => {
    await page.goto("/fabric", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Spine Fabric Store Overview" })).toBeVisible();
    const stores = page.getByRole("region", { name: "Storage modules" });
    await expect(stores.locator('[title^="Canonical entities total: observed"]')).toHaveText("2");
    await expect(stores.locator('[title^="Relationships total: observed"]')).toHaveText("1");
    await page.getByRole("button", { name: "Refresh", exact: true }).click();
    await expect(stores.locator('[title^="Canonical entities total: observed"]')).toHaveText("2");
    await stores.getByRole("link", { name: /Relationships/ }).click();
    await expect(page).toHaveURL(/\/fabric\/relationship-store$/);
    await page.getByRole("link", { name: "Entity Graph", exact: true }).last().click();
    await expect(page).toHaveURL(/\/context\/graph$/);
  });

  test("Release Manager keeps publication separate from release readiness", async ({ page }) => {
    await page.goto("/capabilities/releases", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Release Manager", exact: true }).first()).toBeVisible();
    await expect(page.getByText(/not release or deployment evidence/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Published Marketplace listings" }))
      .toHaveAttribute("href", "/integrate/marketplace?tab=published");
  });

  test("Pipelines shows the labeled observation", async ({ page }) => {
    await page.goto("/pipelines", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("hubspot (mock)")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("1 recorded runs")).toBeVisible();
    await expect(page.getByText(/do not prove canonical acceptance/i)).toBeVisible();
  });

  test("Knowledge board lists the labeled document", async ({ page }) => {
    await page.goto("/knowledge", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Northwind renewal brief (mock)")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("account", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByText("Labeled fixture. This is not a published knowledge document.")
    ).toBeVisible();
  });

  test("Memory board lists the labeled approved note", async ({ page }) => {
    await page.goto("/memory", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Northwind renewal note (mock)")).toBeVisible({ timeout: 25_000 });
    await expect(
      page.getByText("Labeled fixture. This is not a published organizational memory.")
    ).toBeVisible();
  });

  test("Twin Home shows admitted workspace evidence without inference", async ({ page }) => {
    await page.goto("/intelligence/twin", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("1 admitted records in this bounded window.")).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText(/This read performs no inference/)).toBeVisible();
  });

  test("Developer usage shows the mock empty check period", async ({ page }) => {
    await page.goto("/developers/usage", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Observed check usage" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("No Console API checks were recorded in this period.")).toBeVisible();
  });

  test("MCP pool lists the mock discovered server", async ({ page }) => {
    await page.goto("/capabilities/mcp-pool", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Northwind MCP (mock)" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("labeled fixture sample")).toBeVisible();
    await expect(page.getByText("Discovery runtime not configured")).toBeVisible();
  });

  test("Configure schemas shows the mock validated workspace schema", async ({ page }) => {
    await page.goto("/configure/schemas", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Current workspace schema" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText("Version 1")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("mock-gateway — validated workspace schema sample")).toBeVisible();
    await expect(page.getByText("crm.account.update")).toBeVisible();
  });

  test("Configure discovery loads mock workspace findings", async ({ page }) => {
    await page.goto("/configure/discovery", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Discovery findings published by the Gateway/i)).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByRole("cell", { name: "Integration Manager" })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("cell", { name: "crm.account.update" })).toBeVisible({ timeout: 15_000 });
  });

  test("Screen catalog honors q= deep link from Govern chrome", async ({ page }) => {
    await page.goto("/screens?q=S233", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Screen catalog" })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText(/S233\s+Approval Detail/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("link", { name: "Open owning route" })).toHaveAttribute(
      "href",
      "/govern/approvals"
    );
    await expect(page.getByText(/The approval queue/i)).toBeVisible();
  });

  test("Connected hosts panel reads mock access grants ledger", async ({ page }) => {
    await page.goto("/integrate/hosts", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Tenant host inventory", exact: true })).toBeVisible({
      timeout: 25_000,
    });
    const inventory = page.locator("section").filter({
      has: page.getByRole("heading", { name: "Tenant host inventory", exact: true }),
    });
    await expect(inventory.getByRole("cell", { name: "claude-desktop" })).toBeVisible({ timeout: 25_000 });
    await expect(inventory.getByRole("cell", { name: "cursor-agent" })).toBeVisible({ timeout: 15_000 });
    await expect(inventory.getByRole("cell", { name: "active", exact: true }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("Configuration board reads mock configuration-lifecycle versions", async ({ page }) => {
    await page.goto("/configuration", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: "Workspace lifecycle", exact: true })).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByRole("heading", { name: "Version history", exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("link", { name: /v1/i }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("link", { name: /v2/i }).first()).toBeVisible({ timeout: 15_000 });
  });

  test("Activation hub lists mock workspace run", async ({ page }) => {
    await page.goto("/integrate/activate", { waitUntil: "domcontentloaded" });
    const runsPanel = page.locator("section").filter({
      has: page.getByRole("heading", { name: "Workspace runs", exact: true }),
    });
    await expect(runsPanel.getByText("cnn_mock_hubspot")).toBeVisible({ timeout: 25_000 });
  });

  test("Activation run detail shows mock step pipeline", async ({ page }) => {
    const runId = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    await page.goto(`/integrate/activate?run=${runId}`, { waitUntil: "domcontentloaded" });
    const runsPanel = page.locator("section").filter({
      has: page.getByRole("heading", { name: "Workspace runs", exact: true }),
    });
    await expect(runsPanel.getByText("cnn_mock_hubspot")).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText("Discovery", { exact: true })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Hydration", { exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test("Integration Manager connections show KPI strip and registry", async ({ page }) => {
    await page.goto("/integrate?view=connections", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/My connections|Connection registry/i).first()).toBeVisible({
      timeout: 25_000,
    });
    await expect(page.getByText(/Screen S058/i)).toBeVisible({ timeout: 25_000 });
    await expect(page.getByText(/need attention|authorized|reported/i).first()).toBeVisible({
      timeout: 25_000,
    });
  });
});
