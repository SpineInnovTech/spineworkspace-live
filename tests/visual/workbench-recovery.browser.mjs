/**
 * Actual built-frontend journey against the isolated local capture Gateway.
 * Run: CAPTURE_JOURNEY_ONLY=1 node scripts/capture-public-workbench.mjs
 * This proves routed rendering and local drafts; it does not prove production identity,
 * Team authorization, provider writes, model execution, or live stream availability.
 */
import fs from "node:fs";

const MODES = [
  ["workbench", "Workbench"], ["table", "Table"], ["canvas", "Canvas"],
  ["documents", "Documents"], ["graph", "Graph"], ["analytics", "Analytics"],
  ["automations", "Automations"], ["twin", "Twin"],
];
const ROOT = "/work/domains/customer-success/dashboard";
const WORK = "example-work-1";
const initialQuery = new URLSearchParams({ scope: "personal", entity: "example-account", workId: WORK });
initialQuery.append("filter", "open"); initialQuery.append("filter", "needs-review");
const expectContext = (url, entity = "example-account") => {
  if (url.pathname !== ROOT || url.searchParams.get("scope") !== "personal" || url.searchParams.get("workId") !== WORK || url.searchParams.get("entity") !== entity || url.searchParams.getAll("filter").join(",") !== "open,needs-review") throw Error(`Workbench context lost: ${url.pathname}${url.search}`);
};

export async function runWorkbenchRecoveryJourney({ browser, expect, baseURL, reportPath }) {
  const report = { mode: "Built frontend; loopback-only fictional Gateway; no production identity or business writes", checks: [], modes: [], errors: [], external: [], mutations: [] };
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });
  await context.addCookies([{ name: "iw_session", value: "public-capture-fictional-session", url: baseURL }]);
  await context.route("**/*", route => {
    const request = route.request(), url = new URL(request.url());
    if (!["127.0.0.1", "localhost"].includes(url.hostname)) { report.external.push(url.origin); return route.abort(); }
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method()) && !url.pathname.endsWith("context:fetch")) report.mutations.push({ method: request.method(), path: url.pathname });
    return route.continue();
  });
  const page = await context.newPage();
  page.on("pageerror", error => report.errors.push(String(error)));
  const modePanel = () => page.locator('[data-testid="work-region-slots"] > [role="tabpanel"]');
  async function mode(id, label, entity = "example-account") {
    await page.getByTestId(`mode-tab-${id}`).click();
    await expect.poll(() => new URL(page.url()).searchParams.get("mode")).toBe(id);
    expectContext(new URL(page.url()), entity);
    await expect(modePanel()).toHaveAttribute("data-workbench-mode", id);
    await expect(page.getByTestId(`mode-tab-${id}`)).toHaveAttribute("aria-selected", "true");
    const url = page.url();
    await page.reload({ waitUntil: "networkidle" });
    expectContext(new URL(page.url()), entity);
    await expect(modePanel()).toHaveAttribute("data-workbench-mode", id);
    await expect(page.getByTestId(`mode-tab-${id}`)).toHaveAttribute("aria-selected", "true");
    report.modes.push({ id, url, refresh: true });
  }
  try {
    const response = await page.goto(`${baseURL}${ROOT}?${initialQuery}`, { waitUntil: "networkidle" });
    expect(response.status()).toBe(200);
    await expect(page.getByTestId("account-success-dashboard")).toBeVisible();
    const dashboard = page.getByTestId("account-success-dashboard");
    for (const heading of ["Health Distribution", "Portfolio Breakdown"]) await expect(dashboard.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    for (const label of ["Avg. Health Score", "Total ARR", "Tasks Due", "Risk Alerts"]) await expect(dashboard.getByText(label, { exact: false }).first()).toBeVisible();
    await expect(dashboard.getByRole("button", { name: "View Reports", exact: true })).toBeVisible();
    await expect(page.getByRole("tablist", { name: "Workbench modes" }).getByRole("tab")).toHaveCount(8);
    await expect(page.getByText("Work region slots", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("complementary", { name: "Business context rail" }).getByText(WORK, { exact: true })).toBeVisible();
    report.checks.push("Customer Success dashboard retains operational summary, KPIs, quick actions, health distribution and portfolio at the canonical route.");

    for (const [id, label] of MODES) {
      await mode(id, label);
      if (id === "workbench") await expect(page.getByTestId("account-success-dashboard")).toBeVisible();
      if (id === "table") {
        await expect(page.getByPlaceholder("Search database records...")).toBeVisible();
        await expect(modePanel().getByRole("row").filter({ hasText: "Northstar Example Co." })).toHaveCount(1);
      }
      if (id === "canvas") await expect(page.getByTestId("canvas-node-count")).toContainText("authorized entities");
      if (id === "documents") await expect(page.getByRole("textbox", { name: "Document title", exact: true })).toBeVisible();
      if (id === "graph") await expect(page.getByText("Spatial Context Graph Projection", { exact: true })).toBeVisible();
      if (id === "analytics") {
        await expect(page.getByRole("heading", { name: "Dashboard Analytics", exact: true })).toBeVisible();
        await expect(modePanel().getByText("Average account health", { exact: true })).toBeVisible();
      }
      if (id === "automations") await expect(page.getByRole("heading", { name: "Automations unavailable", exact: true })).toBeVisible();
      if (id === "twin") await expect(page.getByTestId("twin-projection-surface")).toBeVisible();
    }
    report.checks.push("All eight modes render their registered surface or explicit unavailable state, with direct refresh and unchanged entity, Work, personal scope and repeated filter context.");

    await mode("table", "Table");
    const taskRow = modePanel().locator("tbody tr").filter({ hasText: "task_item" }).first();
    await taskRow.getByRole("button", { name: "Inspect", exact: true }).click();
    await expect.poll(() => new URL(page.url()).searchParams.get("entity")).toBe("example-task");
    expectContext(new URL(page.url()), "example-task");
    await mode("documents", "Documents", "example-task");
    await expect(page.getByRole("textbox", { name: "Document title", exact: true })).toHaveValue("Confirm the integration milestone");
    report.checks.push("Selecting a disclosed table record changes the authoritative entity context and survives a mode change and reload.");

    await page.goto(`${baseURL}${ROOT}?${initialQuery}&mode=documents`, { waitUntil: "networkidle" });
    const draftTitle = "Northstar rollout review · Local journey draft";
    const draftText = "Confirm milestone evidence before making the new customer commitment.";
    await page.getByRole("textbox", { name: "Document title", exact: true }).fill(draftTitle);
    await modePanel().getByRole("button", { name: "+ Text", exact: true }).click();
    await modePanel().getByRole("button", { name: "Edit Layout", exact: true }).click();
    const paragraph = modePanel().getByRole("textbox", { name: /^Edit paragraph/ }).last();
    await paragraph.fill(draftText); await paragraph.blur();
    await expect.poll(() => page.evaluate(() => Object.entries(localStorage).filter(([key]) => key.startsWith("spineworkspace:canvas-draft:v1:")).some(([, value]) => value.includes("Local journey draft") && value.includes("Confirm milestone evidence")))).toBe(true);
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("textbox", { name: "Document title", exact: true })).toHaveValue(draftTitle);
    await expect(modePanel().getByText(draftText, { exact: true })).toBeVisible();
    await expect(page.getByText("Local draft · Saved on this device", { exact: true })).toBeVisible();
    const other = new URL(page.url()); other.searchParams.set("entity", "example-task");
    await page.goto(other.toString(), { waitUntil: "networkidle" });
    await expect(page.getByRole("textbox", { name: "Document title", exact: true })).toHaveValue("Confirm the integration milestone");
    await page.goto(`${baseURL}${ROOT}?${initialQuery}&mode=documents`, { waitUntil: "networkidle" });
    await expect(page.getByRole("textbox", { name: "Document title", exact: true })).toHaveValue(draftTitle);
    report.checks.push("Local document title and paragraph survive refresh, remain separate by selected entity and are explicitly labelled local device drafts.");

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByRole("tablist", { name: "Workbench modes" })).toBeVisible();
    const bounds = await page.getByTestId("blueprint-mode-bar").boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0); expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);
    for (const [id, label] of MODES) {
      await page.getByTestId(`mode-tab-${id}`).click();
      await expect(modePanel()).toHaveAttribute("data-workbench-mode", id);
      await expect.poll(() => new URL(page.url()).searchParams.get("mode")).toBe(id);
      expectContext(new URL(page.url()));
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    report.checks.push("All eight mode controls remain reachable at390px without document horizontal overflow, preserving the same work context.");

    await page.goto(`${baseURL}/work/domains/customer-success/cs-today?scope=personal&entity=example-account&workId=${WORK}`, { waitUntil: "networkidle" });
    for (const heading of ["Customer Success Today", "Insights for Today", "Action Queue", "Account Health Overview", "Priority Actions"]) await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    const review = page.getByRole("link", { name: "Review in Twin", exact: true }).first();
    const reviewUrl = new URL(await review.getAttribute("href"), baseURL);
    expect(reviewUrl.pathname).toBe("/work/domains/customer-success/cs-today");
    expect(reviewUrl.searchParams.get("entity")).toBe("example-account"); expect(reviewUrl.searchParams.get("workId")).toBe(WORK); expect(reviewUrl.searchParams.get("mode")).toBe("twin");
    report.checks.push("Recovered CS Today regions and governed-review links retain canonical entity and Work context on mobile.");

    for (const scope of ["team", "organization"]) {
      await page.goto(`${baseURL}${ROOT}?scope=${scope}&team=unverified-team&entity=example-account`, { waitUntil: "networkidle" });
      await expect(page.getByText("Scoped work is unavailable. Retry when the workspace canvas is available.", { exact: true })).toBeVisible();
      await expect(page.getByTestId("account-success-dashboard")).toHaveCount(0);
    }
    await page.goto(`${baseURL}${ROOT}?entity=outside-authorized-slice`, { waitUntil: "networkidle" });
    await expect(page.getByText("The selected entity is not in the authorized projection.", { exact: true })).toBeVisible();
    await expect(page.getByTestId("account-success-dashboard")).toHaveCount(0);
    report.checks.push("Unverified Team/Organization scope and an entity outside the authorized slice fail closed in the REST-only fixture.");
    expect(report.errors).toEqual([]); expect(report.external).toEqual([]); expect(report.mutations).toEqual([]);
    report.passed = true;
    return report;
  } catch (error) {
    report.passed = false; report.failure = String(error); throw error;
  } finally {
    if (reportPath) fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    await context.close();
  }
}
