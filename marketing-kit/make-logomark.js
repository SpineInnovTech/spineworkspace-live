/** Rasterize the official woven logomark SVG to a transparent PNG for the deck. */
const path = require("path");
const fs = require("fs");

const ROOT = path.join(__dirname, "..");

function loadChromium() {
  try {
    return require("playwright").chromium;
  } catch {}
  const store = path.join(ROOT, "node_modules", ".pnpm");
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
  const chromium = loadChromium();
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 512, height: 512 },
    deviceScaleFactor: 1,
  });
  await page.goto(
    "file:///Users/nirmal/Github/spineworkspace-live/apps/web/public/spineworkspace-logomark-woven.svg"
  );
  await page.screenshot({
    path: path.join(__dirname, "deck", "assets", "logomark.png"),
    omitBackground: true,
    clip: { x: 0, y: 0, width: 512, height: 512 },
  });
  await browser.close();
  console.log("logomark.png OK");
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
