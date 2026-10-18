import { chromium } from "@playwright/test";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const MARKETING_IMG_DIR = process.env.MARKETING_IMG_DIR || (process.env.HOME ? path.join(process.env.HOME, "Github/spinemarketing-workbench-screenshots/public/images/workbench") : "/tmp/workbench/ops");
const TARGET_DIR = path.join(MARKETING_IMG_DIR, "ops");
fs.mkdirSync(TARGET_DIR, { recursive: true });

const views = [
  { id: "dashboard", route: "/workspace/work/ops/dashboard", title: "Ops Dashboard" },
  { id: "systems", route: "/workspace/work/ops/systems", title: "Systems Inventory" },
  { id: "incidents", route: "/workspace/work/ops/incidents", title: "Incidents Tracker" },
];

async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    extraHTTPHeaders: {
      "x-workbench-qa": "true",
      "x-projection-hint": "ops",
    },
  });

  for (const view of views) {
    const page = await context.newPage();
    const url = `http://localhost:3000${view.route}`;
    console.log(`Navigating to ${url}...`);

    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2500);

    const tmpPng = `/tmp/wb-ops-${view.id}.png`;
    await page.screenshot({ path: tmpPng, fullPage: false });

    const destWebp = path.join(TARGET_DIR, `${view.id}.webp`);
    execSync(`python3 -c "from PIL import Image; img = Image.open('${tmpPng}'); img.save('${destWebp}', 'WEBP', quality=90)"`);
    fs.unlinkSync(tmpPng);

    const stats = fs.statSync(destWebp);
    console.log(`✓ Saved ${destWebp} (${Math.round(stats.size / 1024)} KB)`);
    await page.close();
  }

  await browser.close();
  console.log("Ops capture complete!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
