import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { BOARD_SCOPE_HEADER } from "../../../apps/platform/lib/board-scope";
import { openConsoleFixtureSession } from "./helpers/platform-console-session";

const routes = [
  ["/context", "Living Context & Memory"],
  ["/context/continuity", "Continuity & Checkpoints"],
  ["/context/bundles", "Context Bundles & Projections"],
  ["/context/files", "Files, Documents & Media"],
  ["/fabric", "Spine Fabric Store Overview"],
  ["/developers/playground", "API Playground"],
  ["/agentic/playground", "Playground & Evaluations"],
  ["/agentic/prompts", "Prompts & Tools"],
  ["/organization/application-registry", "Application Registry"],
  ["/govern/evidence", "Compliance & Evidence Centre"],
] as const;

test("approved routes render at desktop and mobile without losing their subviews", async ({
  page,
  baseURL,
}, testInfo) => {
  await openConsoleFixtureSession(page, { baseURL });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [route, title] of routes) {
      const response = await page.goto(route);
      expect(response?.ok(), route).toBe(true);
      await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
      if (route === "/fabric") {
        await expect(page).toHaveURL(/\/context\/fabric$/);
        await expect(
          page.getByRole("link", { name: "Records, relationships & lineage" })
        ).toHaveAttribute("href", "/context/graph");
      }
      if (route === "/agentic/prompts") {
        const bindings = page.getByRole("link", { name: "Open Capability Fabric & MCP Pool" });
        await bindings.focus();
        await expect(bindings).toBeFocused();
        await expect(bindings).toHaveAttribute("href", "/capabilities/mcp-pool");
      }
      if (route === "/organization/application-registry") {
        await expect(page.getByRole("heading", { name: "Application Details" })).toBeVisible();
      }
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      await page.screenshot({
        path: testInfo.outputPath(`${width}-${route.slice(1).replaceAll("/", "-")}.png`),
      });
    }
  }
});

for (const width of [1440, 390]) {
  test(`capture axe evidence for authenticated routes at ${width}px`, async ({
    page,
    baseURL,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await openConsoleFixtureSession(page, { baseURL });
    const evidence = [];
    for (const [route, title] of routes) {
      await page.goto(route);
      await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
      const result = await new AxeBuilder({ page: page as never })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      evidence.push({
        route,
        violations: result.violations.map(({ id, impact, nodes }) => ({
          id,
          impact,
          elements: nodes.map(({ target }) => target),
        })),
      });
    }
    const json = JSON.stringify(evidence, null, 2);
    await testInfo.attach("axe-results.json", { body: json, contentType: "application/json" });
    const failures = evidence.filter(({ violations }) => violations.length > 0);
    expect(failures, `Axe violations on authenticated surfaces at ${width}px`).toEqual([]);
  });
}

test("coverage retry and checkpoint selection are keyboard reachable", async ({
  page,
  baseURL,
}) => {
  await openConsoleFixtureSession(page, { baseURL });
  let coverageReads = 0;
  await page.route("**/api/v1/console/context", async (route) => {
    coverageReads++;
    await route.fulfill({ status: 503, json: { error: "owner_unavailable" } });
  });
  await page.goto("/context");
  const retry = page.getByRole("button", { name: "Retry coverage read" });
  await expect(retry).toBeEnabled();
  await retry.focus();
  const initialReads = coverageReads;
  await retry.press("Enter");
  await expect.poll(() => coverageReads).toBeGreaterThan(initialReads);
  await expect(page.getByRole("link", { name: "Open published memory" })).toHaveAttribute(
    "href",
    "/memory"
  );
  await expect(page.getByText("Current domains", { exact: true })).toHaveCount(0);

  const observedAt = "2026-12-08T12:00:00Z";
  await page.route("**/api/v1/continuity-console", async (route) => {
    const scope = route.request().headers()[BOARD_SCOPE_HEADER];
    const [tenantId, workspaceId, principalId] = JSON.parse(decodeURIComponent(scope));
    await route.fulfill({
      json: {
        scope,
        data: {
          version: "continuity-console.v1",
          scope: { tenantId, workspaceId, principalId },
          observedAt,
          truncated: false,
          runs: [
            {
              runId: "run-fixture",
              workId: "work-fixture",
              workTitle: "Fixture run for browser proof",
              currentStage: "reconciliation",
              status: "in_progress",
              capabilityId: null,
              planId: null,
              executionId: null,
              receiptId: null,
              verificationState: "pending_verification",
              reconciliationState: null,
              startedAt: observedAt,
              updatedAt: observedAt,
              completedAt: null,
              verifiedAt: null,
              reconciledAt: null,
              canonicalRefreshAt: null,
              stages: [{ stage: "outcome", enteredAt: observedAt, outcome: "recorded" }],
              stagesTruncated: false,
            },
          ],
        },
      },
    });
  });
  await page.goto("/context/continuity");
  const run = page.getByRole("button", { name: /Fixture run for browser proof/ });
  await run.focus();
  await run.press("Enter");
  await expect(run).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Persisted stage timeline" })).toBeVisible();
  await expect(page.getByRole("button", { name: /resume/i })).toHaveCount(0);
  await page.getByRole("searchbox", { name: "Filter your records" }).fill("not a matching run");
  await expect(page.getByText("No shown records match this filter.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Persisted stage timeline" })).toHaveCount(0);
});

test("service detail is reachable from the registry and separates declarations from live evidence", async ({ page, baseURL }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await openConsoleFixtureSession(page, { baseURL });
  await page.goto("/operations/services");
  const service = page.getByRole("link", { name: "spineworkspace-gateway", exact: true });
  await service.focus();
  await service.press("Enter");
  await expect(page).toHaveURL(/\/operations\/services\?service=gateway$/);
  await expect(page.getByRole("heading", { name: "Service Management: Detail", level: 1 })).toBeVisible();
  await expect(page.getByText("services/gateway/wrangler.toml", { exact: true })).toBeVisible();
  await expect(page.getByText("Not observed", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const axe = await new AxeBuilder({ page: page as never })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(axe.violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("390-service-detail.png") });
  await page.getByRole("link", { name: "Back to service registry" }).click();
  await expect(service).toBeVisible();
});

test("signed-out users retain the requested Console destination", async ({ page }) => {
  await page.goto("/context/continuity");
  await expect(page).toHaveURL(/\/login\?next=%2Fcontext%2Fcontinuity$/);
  await expect(page.getByRole("heading", { name: "Continuity & Checkpoints" })).toHaveCount(0);
});

test("blocked reads offer the right recovery action without retrying or displaying evidence", async ({
  page,
  baseURL,
}) => {
  await openConsoleFixtureSession(page, { baseURL });
  const endpoints = [
    { path: "/context", api: "**/api/v1/console/context", evidence: "Current domains" },
    { path: "/context/continuity", api: "**/api/v1/continuity-console", evidence: "Showing" },
  ];
  for (const { path, api, evidence } of endpoints) {
    const actions = [
      [401, "Sign in again", `/login?${new URLSearchParams({ next: path })}`],
      [403, "Review your access", "/account"],
      [409, "Reload workspace view", path],
    ] as const;
    for (const [status, action, href] of actions) {
      await page.route(api, (route) => route.fulfill({ status, json: {} }));
      await page.goto(path);
      const recovery = page.getByRole("link", { name: action, exact: true });
      await expect(recovery).toHaveAttribute("href", href);
      await recovery.focus();
      await expect(recovery).toBeFocused();
      await expect(
        page.getByRole("button", { name: /retry (coverage read|run evidence)/i })
      ).toHaveCount(0);
      await expect(page.getByText(evidence)).toHaveCount(0);
      await page.unroute(api);
    }
  }
});
