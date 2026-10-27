import assert from "node:assert/strict";
import test from "node:test";
import { experimental_readRawConfig } from "wrangler";
import { solutionDoors, assertDomainAuth } from "./frontend-smoke-contract.mjs";
const config = experimental_readRawConfig({ config: "apps/marketing/wrangler.jsonc" }).rawConfig.env.prod;
test("smoke covers all configured canonical and additional doors", () => {
  assert.equal(solutionDoors(config).length, 16);
  const missing = { ...config, routes: config.routes.filter(route => route.pattern !== "legal.spineworkspace.com") };
  assert.throws(() => solutionDoors(missing), /all 13/);
});
for (const environment of ["test", "prod"]) {
  test(`${environment} preserves exact domain and authorized projection hint on all doors`, () => {
    const app = `https://app.${environment === "test" ? "test." : ""}spineworkspace.com`;
    for (const { host, entry } of solutionDoors(config)) {
      const next = host === "founderops" ? "/workspace/work/founderops/company-overview"
        : host === "personal" ? "/workspace/personal/notes"
        : `/workspace/work/${entry.operationalProjection}/${entry.defaultView}`;
      for (const action of ["login", "signup"]) {
        const url = new URL(`${app}/${action}`);
        url.search = new URLSearchParams({ next, entry_domain: host }).toString();
        assert.doesNotThrow(() => assertDomainAuth(url, app, action, host, entry));
        for (const [key, value] of [["entry_domain", "unrelated"], ["next", "/workspace/my-work"], ["next", "//evil.example"]]) {
          const wrong = new URL(url); wrong.searchParams.set(key, value);
          assert.throws(() => assertDomainAuth(wrong, app, action, host, entry));
        }
        const wrongOrigin = new URL(url); wrongOrigin.hostname = "other.example";
        assert.throws(() => assertDomainAuth(wrongOrigin, app, action, host, entry));
      }
    }
  });
}
