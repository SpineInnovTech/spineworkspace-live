import assert from "node:assert/strict";
import test from "node:test";
import { experimental_readRawConfig } from "wrangler";
import { solutionDoors, assertDomainAuth, assertDomainRedirect, assertNeonAuthSurface } from "./frontend-smoke-contract.mjs";
const config = experimental_readRawConfig({ config: "apps/marketing/wrangler.jsonc" }).rawConfig.env.prod;
test("smoke covers all configured canonical and additional doors", () => {
  // 13 canonical doors, ops, personal and businessops, plus the four composition hosts (ADR-2026-11-16-06).
  assert.equal(solutionDoors(config).length, 20);
  const missing = { ...config, routes: config.routes.filter(route => route.pattern !== "legal.spineworkspace.com") };
  assert.throws(() => solutionDoors(missing), /all 13/);
});
for (const environment of ["test", "prod"]) {
  test(`${environment} preserves exact domain and authorized projection hint on all doors`, () => {
    const app = `https://app.${environment === "test" ? "test." : ""}spineworkspace.com`;
    for (const { host, entry } of solutionDoors(config)) {
      const next = entry.publicSolutionSlug === "founderops" ? "/workspace/work/founderops/company-overview"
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

test("production solution login fails if a legacy page renders or auth loses its domain", () => {
  const app = "https://app.spineworkspace.com";
  const { host, entry } = solutionDoors(config).find(door => door.host === "account-success");
  const expected = `${app}/login?next=%2Fworkspace%2Fwork%2Faccount-success%2Fdashboard&entry_domain=account-success`;
  assert.doesNotThrow(() => assertDomainRedirect(302, expected, app, "login", host, entry));
  assert.throws(() => assertDomainRedirect(200, null, app, "login", host, entry), /must redirect/);
  assert.throws(() => assertDomainRedirect(301, expected, app, "login", host, entry), /must redirect/);
  assert.throws(() => assertDomainRedirect(302, "https://descope.example/login", app, "login", host, entry), /lost its authentication context/);
  assert.throws(() => assertDomainRedirect(302, `${app}/login`, app, "login", host, entry), /lost its authentication context/);
});

test("web login requires one Neon surface and rejects Descope widgets", () => {
  assert.doesNotThrow(() => assertNeonAuthSurface(1, 0));
  for (const [neon, descope] of [[0, 0], [2, 0], [1, 1]]) {
    assert.throws(() => assertNeonAuthSurface(neon, descope), /exclusive Neon Auth surface/);
  }
});
