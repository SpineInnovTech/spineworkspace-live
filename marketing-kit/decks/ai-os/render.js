/**
 * SpineWorkspace AI OS slide renderer.
 * Renders the 30 playlist slides (1280x720 HTML) to PNG @2x (2560x1440)
 * using Playwright Chromium via the installed Microsoft Edge channel
 * (no ms-playwright browser download needed).
 *
 * Usage: NODE_PATH=<pptxgenjs+playwright paths> node render.js
 */
const path = require("path");
const fs = require("fs");

const ROOT = __dirname;
const SLIDES = path.join(ROOT, "spineworkspace-ai-os.slides", "slides");
const OUT = path.join(ROOT, "render");
fs.mkdirSync(OUT, { recursive: true });

// repo pnpm virtual store (same loader pattern as marketing-kit/render.js)
function loadChromium() {
  try {
    return require("playwright").chromium;
  } catch {}
  const store = path.join(ROOT, "..", "..", "..", "node_modules", ".pnpm");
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
  throw new Error("playwright not found");
}

(async () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(ROOT, "spineworkspace-ai-os.slides", "manifest.json"), "utf8")
  );
  const chromium = loadChromium();
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  });
  let i = 0;
  for (const file of manifest.playlist) {
    i++;
    const url = "file://" + path.join(SLIDES, file);
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch(async () => {
      await page.waitForTimeout(3000); // CDN slow — proceed after settle
    });
    await page.waitForTimeout(400);
    const out = path.join(OUT, file.replace(".html", ".png"));
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1280, height: 720 } });
    console.log(`rendered ${i}/${manifest.playlist.length}: ${file}`);
  }
  await browser.close();
  console.log("DONE", i, "slides ->", OUT);
})();
