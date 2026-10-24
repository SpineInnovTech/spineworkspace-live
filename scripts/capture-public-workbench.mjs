/** Capture actual apps/web routes with isolated fictional read models.
 * Requires its current production build. No application code or live data is changed.
 * Run: node scripts/capture-public-workbench.mjs
 */
import { createServer } from "node:http";
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { enrichProfile, enrichPayload, exampleContext, exampleEntities, TENANT } from "../tests/visual/fixtures/public-workbench.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fromWeb = createRequire(path.join(root, "apps/web/package.json"));
const { chromium } = fromWeb("playwright");
const sharp = createRequire(fromWeb.resolve("next/package.json"))("sharp");
const output = path.join(root, "apps/web/public/images/workbench/current");
const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
const sourceBuildId = fs.readFileSync(path.join(root, "apps/web/.next/BUILD_ID"), "utf8").trim();
const basePort = 8792, gatewayPort = 8791, webPort = 3002;
const children = [];
let browser;
const send = (res, body, status = 200) => { res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }); res.end(JSON.stringify(body)); };
const gateway = createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${gatewayPort}`);
  try {
    if (url.pathname === "/api/v1/auth/me") return send(res, { tenant_id: TENANT, workspace_id: "workspace-tenant-demo", tenant: { id: TENANT, name: "Example workspace" }, user: { id: "principal-demo", email: "example@example.test", name: "Example account owner", role: "member" }, needs_work_profile: false, work_profile: { role: "cs-manager", industry: "saas" }, allowed_domains: ["account-success", "technical-account-success", "sales", "salesops", "finance", "bizops", "operations", "personal", "founder", "founderops", "revops", "support", "marketing", "product", "productengineering", "product-engineering", "humanresources", "legal"], available_work_roles: [{ role: "cs-manager" }] });
    if (url.pathname === "/api/v1/integrations/host-estate") return send(res, { hosts: [{ id: "Example workspace host", kind: "custom", state: "reported", summary: {} }] });
    if (url.pathname === "/api/v1/context:fetch") return send(res, exampleContext());
    if (/(spine|pipeline)\/entities/.test(url.pathname)) { const type = url.searchParams.get("type") ?? url.searchParams.get("entity_type"); const data = (exampleEntities()[type] ?? []).map(e => ({ ...e, type: e.entity_type, metadata: { ...e.metadata, ...e } })); return send(res, { data, entities: data, count: data.length, total: data.length }); }
    if (req.method !== "GET" && req.method !== "OPTIONS") return send(res, { error: "Read-only demonstration capture" }, 405);
    const response = await fetch(`http://127.0.0.1:${basePort}${url.pathname}${url.search}`);
    const body = await response.json();
    if (body.profile) enrichProfile(body.profile);
    if (body.workbench) enrichPayload(body);
    send(res, body, response.status);
  } catch (error) { send(res, { error: String(error) }, 500); }
});
function child(command, args, cwd, env = {}) {
  const p = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  children.push(p); p.stderr.on("data", data => process.stderr.write(data)); return p;
}
async function ready(url) { for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) return; } catch { /* Retry until the loopback server is ready. */ } await new Promise(resolve => setTimeout(resolve, 500)); } throw Error(`Local capture server did not start: ${url}`); }

const targets = [
  { id: "my-work", route: "/work?projection=account-success", projection: "account-success", expected: "Prepare the account review" },
  { id: "account-success", route: "/work/domains/customer-success/dashboard", projection: "account-success", expected: "Prepare the account review" },
  { id: "technical-account-success", route: "/work/domains/customer-success/dashboard?projection=technical-account-success", projection: "technical-account-success", expected: "Northstar Example Co." },
  { id: "sales", route: "/work/domains/sales/pipeline", projection: "sales", expected: "Northstar rollout expansion" },
  { id: "finance", route: "/work/domains/finance/invoices", projection: "finance", expected: "EXAMPLE-001" },
  { id: "operations", route: "/work/domains/operations/operations-center", projection: "bizops", expected: "Northstar rollout review" },
  { id: "founderops", route: "/work/domains/executive/strategic-hub?projection=founder", projection: "founder", expected: "Prepare a confident rollout decision" },
  { id: "revops", route: "/work/domains/revops/pipeline", projection: "revops", expected: "Northstar rollout expansion", table: true },
  { id: "support", route: "/work/domains/support/tickets", projection: "support", expected: "Confirm the integration milestone" },
  { id: "marketing", route: "/work/domains/marketing/campaigns", projection: "marketing", expected: "Northstar rollout briefing" },
  { id: "product", route: "/work/domains/product/roadmap", projection: "product", expected: "Integration milestone review" },
  { id: "engineering", route: "/work/domains/engineering/sprints", projection: "productengineering", expected: "Rollout readiness sprint" },
  { id: "people", route: "/work/domains/people/employees", projection: "humanresources", expected: "Example delivery lead" },
  { id: "legal", route: "/work/domains/legal/contracts", projection: "legal", expected: "Northstar rollout agreement" },
  { id: "platform", route: "/platform", projection: "platform", expected: "Platform" },
  { id: "workbench-canvas", route: "/work/domains/sales/pipeline", projection: "sales", expected: "Northstar rollout expansion", selection: "canvas", captureState: "Authorized spatial Canvas slot with fictional opportunity records; live updates unavailable; no node actions invoked.", knownLimitations: ["Canvas SSE still requires legacy Clerk tenant context; spatial records are provided by the authorized projection."] },
  { id: "workbench-table", route: "/work/domains/finance/invoices", projection: "finance", expected: "EXAMPLE-001", captureState: "Routed Finance Invoices table with read-only fictional records; no invoice actions invoked." },
  { id: "workbench-editable", route: "/work/domains/revops/territories", projection: "revops", expected: "Northstar rollout coverage", selection: "territory-draft", captureState: "Unsaved territory draft form in the routed RevOps editable view; no local save, proposal, approval or external write submitted." },
];
try {
  fs.mkdirSync(output, { recursive: true });
  child(process.execPath, [".cursor/mock-gateway.mjs"], root, { IW_MOCK_GATEWAY_PORT: String(basePort), IW_GOVERNED_GATEWAY_URL: "", GOVERNED_PLAYWRIGHT_GATEWAY_URL: "" });
  await ready(`http://127.0.0.1:${basePort}/health`);
  await new Promise(resolve => gateway.listen(gatewayPort, "127.0.0.1", resolve));
  child(process.execPath, [fromWeb.resolve("next/dist/bin/next"), "start", "-p", String(webPort), "-H", "127.0.0.1"], path.join(root, "apps/web"), { GATEWAY_URL: `http://127.0.0.1:${gatewayPort}`, IW_GATEWAY_URL: `http://127.0.0.1:${gatewayPort}` });
  await ready(`http://127.0.0.1:${webPort}/login`);
  browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
  const provenanceFile = path.join(output, "provenance.json");
  const previous = process.env.CAPTURE_IDS && fs.existsSync(provenanceFile) ? JSON.parse(fs.readFileSync(provenanceFile,"utf8")).captures.filter(capture => !process.env.CAPTURE_IDS.split(",").includes(capture.id)) : [];
  const fixtureSha256 = createHash("sha256").update(fs.readFileSync(path.join(root, "tests/visual/fixtures/public-workbench.mjs"))).digest("hex");
  const captures = [...previous];
  const selectedTargets = process.env.CAPTURE_IDS ? targets.filter(target => process.env.CAPTURE_IDS.split(",").includes(target.id)) : targets;
  for (const target of selectedTargets) {
    for (const mobile of [false, true]) {
      const viewport = mobile ? { width: 390, height: 844 } : { width: 1600, height: 1000 };
      const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
      const errors = [], external = [];
      await context.addCookies([{ name: "iw_session", value: "public-capture-fictional-session", url: `http://127.0.0.1:${webPort}` }]);
      await context.route("**/*", route => { const url = new URL(route.request().url()); if (!["127.0.0.1", "localhost"].includes(url.hostname)) { external.push(url.origin); return route.abort(); } return route.continue(); });
      const page = await context.newPage(); page.on("pageerror", error => errors.push(String(error)));
      const response = await page.goto(`http://127.0.0.1:${webPort}${target.route}`, { waitUntil: "networkidle", timeout: 120000 });
      if (target.table) await page.getByRole("button", { name: "Table", exact: true }).click();
      try { await page.locator("main").getByText(target.expected, { exact: false }).filter({ visible: true }).first().waitFor({ state: "visible", timeout: 30000 }); }
      catch (error) { console.error((await page.locator("main").innerText()).slice(0,5000)); throw error; }
      if (target.selection === "canvas") {
        await page.getByRole("navigation", { name: "Work region slots" }).getByRole("button", { name: "Canvas", exact: true }).click();
        await page.getByTestId("canvas-node-count").filter({ hasText: "2 authorized entities" }).waitFor();
        await page.getByRole("heading", { name: "Northstar rollout expansion", exact: true }).waitFor();
        await page.getByText("Live updates unavailable", { exact: true }).waitFor();
        if (mobile) {
          await page.getByRole("button", { name: "Zoom Out", exact: true }).click();
          await page.getByRole("heading", { name: "Northstar rollout expansion", exact: true }).locator("..").scrollIntoViewIfNeeded();
        }
      }
      if (target.selection === "territory-draft") {
        await page.getByRole("button", { name: /^New Territor/ }).click();
        await page.getByPlaceholder("Enter title...").fill("Northstar rollout coverage review");
        await page.getByRole("heading", { name: "Create New Territories Draft", exact: true }).waitFor();
        await page.getByRole("button", { name: "Save Local Draft", exact: true }).waitFor();
      }
      await page.evaluate(() => document.fonts.ready);
      if (mobile && !target.selection) await page.locator("main").getByText(target.expected, { exact: false }).filter({ visible: true }).first().scrollIntoViewIfNeeded();
      if (response.status() !== 200 || external.length || errors.length) throw Error(JSON.stringify({ target, status: response.status(), external, errors }));
      const image = await page.screenshot();
      const filename = `${target.id}${mobile ? "-mobile" : ""}.webp`;
      await sharp(image).webp({ quality: 92 }).toFile(path.join(output, filename));
      captures.push({ ...target, file: `/images/workbench/current/${filename}`, ...viewport, sourceCommit, sourceBuildId, capturedAt: new Date().toISOString(), dataMode: "fictional", fixtureSha256, alt: `Actual ${target.id} product view with the fictional Northstar account scenario.`, status: response.status(), errors, external });
      fs.writeFileSync(provenanceFile, JSON.stringify({ sourceCommit, dataMode: "fictional", captures }, null, 2));
      console.log(`Captured ${filename}`);
      await context.close();
    }
  }
  fs.writeFileSync(path.join(output, "provenance.json"), JSON.stringify({ sourceCommit, dataMode: "fictional", captures }, null, 2));
  const marketingOutput = path.join(root, "apps/marketing/public/images/workbench/current");
  fs.mkdirSync(marketingOutput, { recursive: true });
  for (const file of fs.readdirSync(output)) fs.copyFileSync(path.join(output, file), path.join(marketingOutput, file));
} finally {
  await browser?.close(); gateway.close(); for (const p of children.reverse()) p.kill("SIGTERM");
}
