#!/usr/bin/env node
/**
 * Capture live SpineWorkspace marketing site: screenshots + scroll video.
 */
import { chromium } from "/Users/nirmal/Github/spineworkspace-live/apps/web/node_modules/playwright/index.mjs";
import { mkdirSync } from "fs";

const OUT = "/tmp/iw-site/shots";
const VIDEO_DIR = "/tmp/iw-site/video";
mkdirSync(OUT, { recursive: true });
mkdirSync(VIDEO_DIR, { recursive: true });

const PAGES = [
  ["01-home", "https://spineworkspace.com/"],
  ["02-workspace", "https://spineworkspace.com/product/the-adaptive-workspace"],
  ["03-spine", "https://spineworkspace.com/platform/the-adaptive-spine"],
  ["04-cognitive-layer", "https://spineworkspace.com/product/how-it-works"],
  ["05-twin", "https://spineworkspace.com/ai"],
  ["06-approval-gate", "https://spineworkspace.com/product/approval-gate-twin"],
  ["07-account-success", "https://spineworkspace.com/account-success"],
  ["08-business-ops", "https://spineworkspace.com/business-ops"],
  ["09-personal-ops", "https://spineworkspace.com/personal-ops"],
  ["10-how-it-works", "https://spineworkspace.com/platform/how-it-works"],
  ["11-integrations", "https://spineworkspace.com/platform/integrations"],
  ["12-pricing", "https://spineworkspace.com/pricing"],
];

(async () => {
  const browser = await chromium.launch();

  // ---- SCREENSHOTS ----
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900, deviceScaleFactor: 2 },
  });
  const page = await ctx.newPage();

  for (const [name, url] of PAGES) {
    process.stdout.write(`→ ${name}  ${url}\n`);
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
      // Trigger lazy chunks: scroll quickly then back to top
      await page.evaluate(async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y <= h; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(2500); // settle animations
      // Hero (viewport)
      await page.screenshot({ path: `${OUT}/${name}-hero.png`, fullPage: false });
      // Full page
      await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
      process.stdout.write(`  ✓ saved\n`);
    } catch (e) {
      process.stdout.write(`  ✗ ${e.message}\n`);
    }
  }
  await ctx.close();

  // ---- VIDEO: home page scroll ----
  process.stdout.write(`→ Recording home-scroll.webm\n`);
  const vctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1440, height: 900 } },
  });
  const vpage = await vctx.newPage();
  try {
    await vpage.goto("https://spineworkspace.com/", { waitUntil: "networkidle", timeout: 45000 });
    await vpage.waitForTimeout(4000); // hero anim
    await vpage.evaluate(async () => {
      const h = document.body.scrollHeight;
      const duration = 20000;
      const steps = 200;
      const stepMs = duration / steps;
      const stepPx = h / steps;
      for (let i = 0; i <= steps; i++) {
        window.scrollTo({ top: i * stepPx, behavior: "auto" });
        await new Promise((r) => setTimeout(r, stepMs));
      }
    });
    await vpage.waitForTimeout(1500);
  } catch (e) {
    process.stdout.write(`  ✗ video: ${e.message}\n`);
  }
  await vctx.close();
  // Playwright writes video to disk on context close
  await browser.close();
  process.stdout.write(`✓ done\n`);
})();
