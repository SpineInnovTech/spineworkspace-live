import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const webManifestUrl = new URL("../../apps/web/package.json", import.meta.url);
const webRequire = createRequire(webManifestUrl);
const { experimental_readRawConfig } = webRequire("wrangler");
const webWrangler = webRequire.resolve("wrangler/package.json");
const { build } = createRequire(webWrangler)("esbuild");

function declaredVersion(spec) {
  return spec?.replace(/^[\^~>=<]*/, "");
}

test("theme gate uses the Web app Wrangler and its esbuild", () => {
  const manifest = JSON.parse(readFileSync(webManifestUrl, "utf8"));
  const wranglerVersion = JSON.parse(readFileSync(webWrangler, "utf8")).version;
  const expected = declaredVersion(manifest.devDependencies?.wrangler ?? manifest.dependencies?.wrangler);
  assert.equal(wranglerVersion, expected);
  const rootWrangler = createRequire(import.meta.url).resolve("wrangler/package.json");
  assert.notEqual(webWrangler, rootWrangler);
  const webEsbuild = createRequire(webWrangler).resolve("esbuild/package.json");
  const rootEsbuild = createRequire(rootWrangler).resolve("esbuild/package.json");
  assert.notEqual(webEsbuild, rootEsbuild);
});

async function bundleTheme(keepNames) {
  const result = await build({
    stdin: {
      contents: `
        const React = require('react');
        const { renderToStaticMarkup } = require('react-dom/server');
        const { ThemeProvider } = require('next-themes');
        module.exports = renderToStaticMarkup(React.createElement(ThemeProvider, {
          attribute: 'class', defaultTheme: 'system', enableSystem: true,
        }));`,
      resolveDir: new URL("../../apps/web/", import.meta.url).pathname,
    },
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    external: ["react", "react-dom/server"],
    keepNames,
  });
  const module = { exports: {} };
  vm.runInNewContext(result.outputFiles[0].text, { module, exports: module.exports, require: webRequire });
  const script = module.exports.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, "theme bootstrap exists");
  return script;
}

function runBootstrap(script) {
  const classes = new Set();
  const element = {
    classList: {
      remove: (...values) => values.forEach((value) => classes.delete(value)),
      add: (value) => classes.add(value),
    },
    style: {},
  };
  vm.runInNewContext(script, {
    document: { documentElement: element },
    localStorage: { getItem: () => null },
    window: { matchMedia: () => ({ matches: true }) },
  });
  return { classes, element };
}

test("the deployed Web theme bootstrap runs without Worker-only name helpers", async () => {
  const { rawConfig } = experimental_readRawConfig({ config: "apps/web/wrangler.jsonc" });
  for (const environment of ["test", "prod"]) {
    const keepNames = rawConfig.env?.[environment]?.keep_names ?? rawConfig.keep_names ?? true;
    const { classes, element } = runBootstrap(await bundleTheme(keepNames));
    assert.deepEqual([...classes], ["dark"], `${environment} applies the system theme`);
    assert.equal(element.style.colorScheme, "dark");
  }
});

test("keep_names=true still fails with the Web Worker compiler", async () => {
  const script = await bundleTheme(true);
  assert.throws(() => runBootstrap(script), /__name is not defined/);
});
