/**
 * One continuous recording of the local workbench.
 * The cursor moves, the person clicks, the page scrolls. No still-frame edits.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.join(ROOT, "build", "take");
const BASE = "http://127.0.0.1:3000";
mkdirSync(VIDEO_DIR, { recursive: true });

const ENTITIES = {
  account: [
    { id: "acc-1", name: "Acme Corporation", tier: "Enterprise", mrr: 28000, health_score: 88, owner: "Sarah Chen", status: "Active" },
    { id: "acc-2", name: "Stripe", tier: "Strategic", mrr: 28000, health_score: 88, owner: "Alex Rivera", status: "Active" },
    { id: "acc-3", name: "Figma", tier: "Enterprise", mrr: 26000, health_score: 74, owner: "Marcus Vance", status: "At-Risk" },
    { id: "acc-4", name: "Datadog", tier: "Strategic", mrr: 12000, health_score: 95, owner: "Sarah Chen", status: "Active" },
  ],
  contact: [
    { id: "cnt-1", name: "Elena Rostova", title: "VP Product", accountName: "Acme Corporation" },
    { id: "cnt-2", name: "David Kim", title: "Chief Architect", accountName: "Stripe" },
    { id: "cnt-3", name: "Rachel Adams", title: "Head of Operations", accountName: "Figma" },
  ],
  opportunity: [
    { id: "opp-1", name: "Enterprise Expansion", amount: 180000, stage: "Proposal", probability: 75, close_date: "2026-11-15", owner: "Sarah Chen", status: "open" },
    { id: "opp-2", name: "Global Cloud Migration", amount: 350000, stage: "Negotiation", probability: 90, close_date: "2026-10-30", owner: "Alex Rivera", status: "open" },
    { id: "opp-3", name: "AI Analytics License", amount: 95000, stage: "Discovery", probability: 40, close_date: "2026-12-01", owner: "Marcus Vance", status: "open" },
  ],
  task: [
    { id: "task-1", title: "Review Board Governance Deck", priority: "High", status: "In Progress", due_date: "2026-10-15", owner: "Nirmal Prince" },
    { id: "task-2", title: "Approve SOC 2 Type II Evidence Package", priority: "Urgent", status: "Pending Approval", due_date: "2026-10-14", owner: "Compliance Team" },
  ],
  campaign: [
    { id: "camp-1", name: "Q4 Enterprise Executive Summit", status: "active", budget: 45000 },
  ],
  workflow: [
    { id: "wf-1", name: "Contract Approval Chain", status: "running", steps: 5, completed: 3 },
  ],
  project: [
    { id: "proj-1", name: "SOC 2 Type II Certification", status: "active", progress: 85 },
  ],
};

async function glide(page, x, y) {
  await page.mouse.move(x, y, { steps: 28 });
  await page.waitForTimeout(180);
}

async function clickLink(page, name) {
  const link = page.getByRole("link", { name, exact: false }).first();
  await link.waitFor({ state: "visible", timeout: 20000 });
  const box = await link.boundingBox();
  if (!box) throw new Error(`no box for ${name}`);
  const x = box.x + Math.min(box.width / 2, 80);
  const y = box.y + box.height / 2;
  await glide(page, x, y);
  await page.mouse.click(x, y);
  await page.waitForTimeout(1600);
}

async function scrollMain(page, pixels) {
  const steps = 18;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, pixels / steps);
    await page.waitForTimeout(90);
  }
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: VIDEO_DIR, size: { width: 1440, height: 900 } },
});
await context.setExtraHTTPHeaders({
  "x-workbench-qa": "true",
  "x-projection-hint": "founderops",
});
await context.addCookies([{ name: "iw_qa", value: "true", url: BASE }]);
await context.addInitScript((entities) => {
  window.__WORKBENCH_QA_MODE__ = true;
  window.__WORKBENCH_PROJECTION__ = { workspace: { department: "founderops", projectionId: "founderops" } };
  window.__WORKBENCH_ENTITIES__ = entities;
  const cursor = document.createElement("div");
  cursor.id = "demo-cursor";
  cursor.style.cssText = [
    "position:fixed",
    "z-index:2147483647",
    "width:18px",
    "height:18px",
    "margin-left:-2px",
    "margin-top:-2px",
    "border-radius:50%",
    "background:#0176d3",
    "border:2px solid #fff",
    "box-shadow:0 1px 4px rgba(0,0,0,.35)",
    "pointer-events:none",
    "left:80px",
    "top:120px",
  ].join(";");
  const mount = () => {
    if (document.body && !document.getElementById("demo-cursor")) document.body.appendChild(cursor);
  };
  mount();
  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("mousemove", (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });
}, ENTITIES);

const page = await context.newPage();
page.setDefaultTimeout(90000);

await page.goto(`${BASE}/workspace/work/founderops/founder-ops`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
await glide(page, 720, 280);
await scrollMain(page, 520);
await page.waitForTimeout(700);
await scrollMain(page, -360);
await page.waitForTimeout(600);

const hops = [
  ["Deals", "/workspace/work/salesops/deals"],
  ["Pipeline", "/workspace/work/salesops/pipeline"],
  ["Approvals", "/workspace/approvals"],
  ["Home", "/workspace/home"],
];

for (const [label, href] of hops) {
  const link = page.locator(`a[href="${href}"]`).first();
  const count = await link.count();
  if (count > 0 && (await link.isVisible().catch(() => false))) {
    const box = await link.boundingBox();
    if (box) {
      const x = box.x + Math.min(box.width / 2, 90);
      const y = box.y + box.height / 2;
      await glide(page, x, y);
      await page.mouse.click(x, y);
      await page.waitForTimeout(1800);
      await scrollMain(page, 280);
      await page.waitForTimeout(500);
      continue;
    }
  }
  await clickLink(page, label).catch(async () => {
    await glide(page, 240, 400);
    await page.goto(`${BASE}${href}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1800);
  });
  await scrollMain(page, 240);
  await page.waitForTimeout(500);
}

await glide(page, 640, 420);
await page.waitForTimeout(900);
const video = page.video();
await context.close();
await browser.close();
const saved = video ? await video.path() : "";
process.stdout.write(`saved ${saved}\n`);
