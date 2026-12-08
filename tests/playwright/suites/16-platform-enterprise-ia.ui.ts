import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { openConsoleFixtureSession } from "./helpers/platform-console-session";

const routes = [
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

test("capture axe evidence for the authenticated route tranche", async ({
  page,
  baseURL,
}, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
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
  expect(failures, "Axe violations on authenticated desktop surfaces").toEqual([]);
});
