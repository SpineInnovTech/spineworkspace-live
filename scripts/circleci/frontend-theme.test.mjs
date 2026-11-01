import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import { experimental_readRawConfig } from "wrangler";

const require = createRequire(import.meta.url);
const webRequire = createRequire(new URL("../../apps/web/package.json", import.meta.url));
const { build } = createRequire(require.resolve("wrangler/package.json"))("esbuild");

test("the deployed Web theme bootstrap runs without Worker-only name helpers", async () => {
  const { rawConfig } = experimental_readRawConfig({ config: "apps/web/wrangler.jsonc" });
  for (const environment of ["test", "prod"]) {
    const keepNames = rawConfig.env?.[environment]?.keep_names ?? rawConfig.keep_names ?? true;
    // Bundle the installed dependency as Wrangler does, then execute the exact
    // script it serializes. With keepNames=true this throws '__name is not defined'.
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
      bundle: true, platform: "node", format: "cjs", write: false,
      external: ["react", "react-dom/server"], keepNames,
    });
    const module = { exports: {} };
    vm.runInNewContext(result.outputFiles[0].text, { module, exports: module.exports, require: webRequire });
    const script = module.exports.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(script, `${environment} theme bootstrap exists`);
    const classes = new Set();
    const element = {
      classList: { remove: (...values) => values.forEach(value => classes.delete(value)), add: value => classes.add(value) },
      style: {},
    };
    vm.runInNewContext(script, {
      document: { documentElement: element },
      localStorage: { getItem: () => null },
      window: { matchMedia: () => ({ matches: true }) },
    });
    assert.deepEqual([...classes], ["dark"], `${environment} applies the system theme`);
    assert.equal(element.style.colorScheme, "dark");
  }
});
