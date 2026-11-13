/** Capture the real dashboard component in an isolated local fixture harness.
 * No app route, session bypass, production request, or generated image is used.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";
import { accountSuccessDemo } from "../tests/visual/fixtures/account-success-demo.ts";

const root = new URL("../", import.meta.url).pathname;
const web = path.join(root, "apps/web");
const require = createRequire(path.join(web, "package.json"));
const { build } = createRequire(require.resolve("wrangler/package.json"))("esbuild");
const postcss = require("postcss"), tailwind = require("@tailwindcss/postcss");
const directory = await mkdtemp(path.join(tmpdir(), "spine-account-capture-"));
// The public marketing image path left with the site. Keep the default outside
// the temporary build directory, which the finally block removes.
const output = process.argv[2] || path.join(root, ".tmp/account-success-capture");
await mkdir(output, { recursive: true });
const css = await postcss([tailwind({ base: web })]).process(await readFile(path.join(web, "app/globals.css"), "utf8"), { from: path.join(web, "app/globals.css") });
await writeFile(path.join(directory, "style.css"), css.css);
await build({
  stdin: { contents: `import React from 'react'; import {createRoot} from 'react-dom/client'; import {AccountSuccessDashboard} from '@/components/domain-views/account-success/dashboard'; createRoot(document.getElementById('root')).render(<div className="h-screen bg-background"><AccountSuccessDashboard /></div>);`, resolveDir: web, loader: "tsx" },
  outfile: path.join(directory, "app.js"), bundle: true, platform: "browser", format: "esm", jsx: "automatic", tsconfig: path.join(web, "tsconfig.json"),
  define: { "process.env.NODE_ENV": '"development"' },
  plugins: [{ name: "local-fixtures", setup(builder) {
    builder.onResolve({ filter: /^(next\/(navigation|link)|@\/lib\/hooks\/use-hydrate-projection)$/ }, args => ({ path: args.path, namespace: "fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "fixture" }, args => ({ loader: "js", contents: args.path.endsWith("use-hydrate-projection")
      ? `export const useHydrateProjection=()=>({data:window.__DEMO_DATA__,loading:false});`
      : args.path === "next/link" ? `export default function Link(){return null;}`
      : `export const useRouter=()=>({push:()=>{}}); export const useSearchParams=()=>new URLSearchParams();` }));
  } }],
});
const server = createServer(async (request, response) => {
  const asset = request.url === "/app.js" ? "app.js" : request.url === "/style.css" ? "style.css" : null;
  response.setHeader("content-type", asset === "app.js" ? "text/javascript" : asset ? "text/css" : "text/html");
  response.end(asset ? await readFile(path.join(directory, asset)) : `<!doctype html><html><head><link rel="stylesheet" href="/style.css"></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch();
try {
  for (const [suffix, width, height] of [["",1440,900],["-mobile",390,844]]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme: "light" });
    const errors = []; page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(data => { window.__DEMO_DATA__ = data; }, accountSuccessDemo);
    await page.goto(`http://127.0.0.1:${server.address().port}`, { waitUntil: "networkidle" });
    await page.getByText("Renewals (60d)", { exact: true }).waitFor();
    // Recharts animates through JavaScript; wait for its data marks to settle.
    await page.waitForTimeout(2000);
    assert.deepEqual(errors, []);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: path.join(output, `dashboard-current${suffix}.png`), animations: "disabled" });
    console.log(JSON.stringify({ capture: `dashboard-current${suffix}.png`, width, height, data: "illustrative local fixture", component: "apps/web/components/domain-views/account-success/dashboard.tsx" }));
    await page.close();
  }
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); await rm(directory, { recursive: true, force: true }); }
