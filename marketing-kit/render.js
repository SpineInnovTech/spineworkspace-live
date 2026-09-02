/**
 * SpineWorkspace marketing-kit renderer.
 * Renders posters (16×20 in) and the one-pager (A4) from HTML to
 * PNG (@2x) and PDF using Playwright Chromium.
 *
 * Usage: node marketing-kit/render.js
 */
const path = require("path");
const fs = require("fs");

const ROOT = __dirname;

// pnpm keeps playwright in the virtual store, not hoisted to root node_modules.
function loadChromium() {
  try {
    return require("playwright").chromium;
  } catch {}
  const store = path.join(ROOT, "..", "node_modules", ".pnpm");
  const versions = fs
    .readdirSync(store)
    .filter((d) => /^playwright@\d/.test(d))
    .sort()
    .reverse();
  for (const v of versions) {
    try {
      return require(path.join(store, v, "node_modules", "playwright")).chromium;
    } catch {}
  }
  throw new Error("playwright not found — run `pnpm install` or `npm i -g playwright`");
}
const chromium = loadChromium();

const POSTERS = [
  ["p1", "thesis"],
  ["p2", "principle"],
  ["p3", "tier0"],
  ["p4", "governance"],
  ["p5", "cta"],
];

const jobs = POSTERS.map(([id, name], i) => ({
  html: path.join(ROOT, "posters/src", `${id}.html`),
  png: path.join(ROOT, "posters", `spineworkspace-poster-${i + 1}-${name}.png`),
  pdf: path.join(ROOT, "posters", `spineworkspace-poster-${i + 1}-${name}.pdf`),
  w: 1600,
  h: 2000,
  pdfw: "16in",
  pdfh: "20in",
  scale: 0.96,
}));

jobs.push({
  html: path.join(ROOT, "one-pager/src/one-pager.html"),
  png: path.join(ROOT, "one-pager", "spineworkspace-one-pager.png"),
  pdf: path.join(ROOT, "one-pager", "spineworkspace-one-pager.pdf"),
  w: 1588,
  h: 2246,
  pdfw: "210mm",
  pdfh: "297mm",
  scale: 0.4998,
});

(async () => {
  const browser = await chromium.launch();
  for (const j of jobs) {
    const page = await browser.newPage({
      viewport: { width: j.w, height: j.h },
      deviceScaleFactor: 2,
    });
    await page.goto("file://" + j.html, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    await page.screenshot({ path: j.png, clip: { x: 0, y: 0, width: j.w, height: j.h } });
    await page.pdf({
      path: j.pdf,
      width: j.pdfw,
      height: j.pdfh,
      scale: j.scale,
      printBackground: true,
      pageRanges: "1",
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    console.log("rendered", path.basename(j.png), "+", path.basename(j.pdf));
    await page.close();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
