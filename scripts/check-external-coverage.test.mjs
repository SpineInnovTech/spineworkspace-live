import assert from "node:assert/strict";
import test from "node:test";

import {
  baseDomain,
  classifyHost,
  evaluate,
  isCredentialName,
  loadDeclarations,
  main,
  scan,
} from "./check-external-coverage.mjs";

const d = loadDeclarations();

test("registrable domains", () => {
  assert.equal(baseDomain("api.hubapi.com"), "hubapi.com");
  assert.equal(baseDomain("login.example.co.uk"), "example.co.uk");
  assert.equal(baseDomain("api.gst.gov.in"), "gst.gov.in");
});

test("hosts resolve to their canonical home", () => {
  assert.deepEqual(classifyHost("api.cloudflare.com", [], d), {
    class: "provider",
    owner: "cloudflare",
  });
  assert.deepEqual(classifyHost("gmail.googleapis.com", [], d), {
    class: "provider",
    owner: "google-workspace",
  });
  assert.deepEqual(classifyHost("openrouter.ai", [], d), {
    class: "provider",
    owner: "openrouter",
  });
  assert.deepEqual(classifyHost("oauth.platform.intuit.com", [], d), {
    class: "connector",
    owner: "quickbooks",
  });
  assert.deepEqual(
    classifyHost("api.example-saas.com", ["packages/connectors/src/support/kustomer.ts"], d),
    { class: "connector", owner: "kustomer" }
  );
  assert.deepEqual(classifyHost("cursor.com", [], d), { class: "ai-host", owner: "cursor" });
  assert.equal(classifyHost("gateway.spineworkspace.com", [], d).class, "internal");
  assert.equal(classifyHost("fonts.gstatic.com", [], d).class, "asset");
});

test("a lookalike of our own domain is never internal", () => {
  assert.notEqual(classifyHost("evil-spineworkspace.com", [], d).class, "internal");
  assert.notEqual(classifyHost("spineworkspace.com.attacker.net", [], d).class, "internal");
});

test("credential names: keys, tokens, secrets and passwords, never public build variables", () => {
  for (const name of [
    "OPENROUTER_API_KEY",
    "CLOUDFLARE_API_TOKEN",
    "JWT_SECRET",
    "DB_PASSWORD",
    "GOOGLE_CLIENT_SECRET",
  ])
    assert.ok(isCredentialName(name), name);
  for (const name of ["NEXT_PUBLIC_API_KEY", "VITE_PUBLIC_TOKEN", "DATABASE_URL", "NODE_ENV"])
    assert.ok(!isCredentialName(name), name);
});

test("only callable code is scanned for hosts; UI components and tests are not", () => {
  const files = {
    "services/x/src/a.ts": 'fetch("https://api.newvendor.io/v1"); env.NEWVENDOR_API_KEY',
    "apps/web/components/tile.tsx": '<a href="https://www.linkonly.com">',
    "services/x/src/a.test.ts": 'fetch("https://api.testonly.io")',
  };
  const result = scan(Object.keys(files), (f) => files[f]);
  assert.deepEqual([...result.hosts.keys()], ["api.newvendor.io"]);
  assert.deepEqual([...result.env.keys()], ["NEWVENDOR_API_KEY"]);
});

test("the ratchet: new undeclared items fail, and baseline entries must be removed once declared", () => {
  const scanned = {
    hosts: new Map([["api.newvendor.io", new Set(["services/x/src/a.ts"])]]),
    env: new Map([["NEWVENDOR_API_KEY", new Set(["services/x/src/a.ts"])]]),
  };
  const fresh = evaluate(scanned, d, { hosts: [], credentials: [] });
  assert.deepEqual(fresh.newHosts, ["api.newvendor.io"]);
  assert.deepEqual(fresh.newCredentials, ["NEWVENDOR_API_KEY"]);
  const known = evaluate(scanned, d, {
    hosts: ["api.newvendor.io", "gone.io"],
    credentials: ["NEWVENDOR_API_KEY"],
  });
  assert.deepEqual(known.newHosts, []);
  assert.deepEqual(known.staleHosts, ["gone.io"]);
});

test("the repository passes its own gate", () => {
  assert.equal(main(["--check"]), 0);
});
