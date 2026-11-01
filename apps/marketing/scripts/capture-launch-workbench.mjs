/** Real local app screenshots with explicit sample data. Never a live-data proof. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const origin = process.env.WORKBENCH_CAPTURE_ORIGIN || "http://127.0.0.1:5131";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(origin).hostname), "Sample data is local only");
const output = process.env.WORKBENCH_CAPTURE_OUTPUT || "/tmp/spine-launch-workbench-captures";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 }, colorScheme: "light",
  extraHTTPHeaders: { "x-workbench-qa": "true" },
});
let profile = null;
const user = {
  id: "fixture-user", userId: "fixture-user", name: "Sample member",
  email: "review@example.test", tenantId: "tenant-acme", tenantName: "Sample workspace",
  roles: ["admin"], accessibleDomains: ["account-success"],
  workProfile: { role: "cs-manager", projectionId: "account-success" },
};
await context.route("**/*", route => {
  const url = new URL(route.request().url());
  if (url.origin === origin) return route.continue();
  return route.fulfill({ status: 503, json: { error: "local_sample_only" } });
});
await context.route("**/api/**", route => {
  const url = new URL(route.request().url());
  if (url.pathname === "/api/auth/me") return route.fulfill({ json: { user } });
  if (url.pathname === "/api/spine/organization/profile") return route.fulfill({ json: { profile } });
  if (url.pathname === "/api/onboarding/hydrate") return route.fulfill({ json: {
    providers: [], projection: { status: "ready", records: 0 },
  } });
  if (url.pathname === "/api/workbench/connected-ecosystem") return route.fulfill({ json: {
    version: "connected-ecosystem-evidence.v1", generatedAt: "2026-11-01T12:00:00Z",
    activation: { source: "bootstrap", configVersion: "0", routeCount: 0 },
    routes: [], integrations: [], activeWorkContext: { state: "none" },
    estate: { bindings: [], providers: [], authoritySet: [] },
  } });
  if (url.pathname === "/api/memory-promotion/pending") return route.fulfill({ json: { data: [{
    id: "host-observation:sample", topic: "Example release update", category: "host_observation",
    content: JSON.stringify({ body: "An example update received for review. No connected customer data is shown.", observation: { state: "closed", title: "Example release update" } }),
    confidence: null, created_at: "2026-11-01T12:00:00Z", requested_by: "Sample member",
    metadata: JSON.stringify({ source_type: "host_observation", provider: "github", source_id: "example/repo#7",
      reported_host: "chatgpt", observed_at: "2026-11-01T12:00:00Z", evidence_refs: ["https://github.com/example/repo/pull/7"] }),
  }] } });
  return route.fulfill({ status: 503, json: { error: "unrelated_sample_unavailable" } });
});
const page = await context.newPage(), errors = [], captures = [];
page.on("pageerror", error => errors.push(error.message));
async function capture(name) {
  for (const [width, height] of [[1440, 1000], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => {
      for (const element of document.querySelectorAll("*")) if (element.scrollTop) element.scrollTop = 0;
      window.scrollTo(0, 0);
    });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const filename = `${name}${width === 390 ? "-mobile" : ""}.png`;
    await page.screenshot({ path: resolve(output, filename), animations: "disabled", style: "nextjs-portal { display:none !important; }" });
    captures.push({ filename, width, height, route: new URL(page.url()).pathname });
  }
}
try {
  await page.goto(`${origin}/workspace/setup?next=%2Fworkspace%2Fwork%2Faccount-success%2Fdashboard`, { waitUntil: "domcontentloaded" });
  await page.getByLabel("Organization name", { exact: true }).waitFor();
  await page.getByText("Step 1 · Not set up", { exact: true }).waitFor();
  await capture("workspace-setup");
  profile = { profile_id: "fixture-profile", primary_category: "product", industry: "saas" };
  await page.goto(`${origin}/workspace/approvals`, { waitUntil: "domcontentloaded" });
  await page.getByText("Received source record · Pending review", { exact: true }).waitFor();
  await page.getByText("Record fields", { exact: true }).click();
  await capture("source-review");
  assert.deepEqual(errors, []);
  const paths = ["apps/web/app/workspace/setup/page.tsx", "apps/web/components/workbenches/approvals-workbench.tsx"];
  const sourceHashes = Object.fromEntries(await Promise.all(paths.map(async path => [path, createHash("sha256").update(await readFile(resolve(root, path))).digest("hex")])));
  await writeFile(resolve(output, "provenance.json"), JSON.stringify({ capturedAt: new Date().toISOString(), fixtureOnly: true, sourceHashes, captures, errors }, null, 2));
  console.log(JSON.stringify({ fixtureOnly: true, captures, errors }));
} finally { await browser.close(); }
