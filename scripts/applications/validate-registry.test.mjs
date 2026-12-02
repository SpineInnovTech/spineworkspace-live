import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ROOT, REGISTRY_DIR, validateRegistry } from "./validate-registry.mjs";

const base = (overrides = {}) => ({
  id: "example-oauth-app",
  name: "Example OAuth app",
  provider: "bitbucket",
  owner: "platform-engineering",
  type: "oauth-app",
  environment: "test",
  allowedProfiles: ["development"],
  authentication: {
    method: "oauth2-authorization-code",
    clientId: "abc123client",
    secretRef: "infisical://iw-providers/prod/BITBUCKET_CLIENT_SECRET",
    scopes: ["repository:write", "pipeline"],
    redirectUris: ["https://app.spineworkspace.com/auth/callback"],
  },
  lifecycle: { state: "registered" },
  verification: { status: "not_verified" },
  ...overrides,
});

function workspace(records) {
  const root = mkdtempSync(join(tmpdir(), "app-registry-"));
  mkdirSync(join(root, REGISTRY_DIR), { recursive: true });
  copyFileSync(join(ROOT, REGISTRY_DIR, "schema.json"), join(root, REGISTRY_DIR, "schema.json"));
  for (const [name, record] of Object.entries(records)) {
    writeFileSync(join(root, REGISTRY_DIR, `${name}.json`), JSON.stringify(record, null, 2));
  }
  return root;
}

test("a well-formed registration passes", () => {
  const root = workspace({ example: base() });
  const { records, problems } = validateRegistry({ root });
  assert.equal(records.length, 1);
  assert.deepEqual(problems, []);
  rmSync(root, { recursive: true, force: true });
});

test("a credential value in secretRef is refused", () => {
  const root = workspace({
    leaky: base({
      authentication: {
        method: "api-token",
        secretRef: "sk-live-abcdefghijklmnop",
      },
    }),
  });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /secretRef/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("a reference-shaped secretRef is required for token methods", () => {
  const root = workspace({
    "no-ref": base({ authentication: { method: "api-token" } }),
  });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /secretRef/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("registration cannot be reported as active without verification", () => {
  const root = workspace({
    premature: base({ lifecycle: { state: "active" } }),
  });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /active but verification.status is not_verified/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("an invocation claim needs evidence", () => {
  const root = workspace({
    claimed: base({ verification: { status: "invoked" } }),
  });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /invoked requires verification.evidenceRef/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("a bound binding needs evidence, and customer audiences need a binding", () => {
  const bound = workspace({
    binding: base({ bindings: [{ scope: "workspace", status: "bound" }] }),
  });
  assert(
    validateRegistry({ root: bound }).problems.some((p) => /bound without evidenceRef/.test(p)),
    "bound without evidence must fail"
  );
  rmSync(bound, { recursive: true, force: true });

  const customer = workspace({
    customer: base({
      allowedProfiles: ["development", "external"],
      lifecycle: { state: "active" },
      verification: { status: "authorized", level: 3, evidenceRef: "docs/evidence/x.md" },
    }),
  });
  assert(
    validateRegistry({ root: customer }).problems.some((p) =>
      /customer-facing with no binding/.test(p)
    ),
    "active customer-facing app needs a binding record"
  );
  rmSync(customer, { recursive: true, force: true });
});

test("a dev-environment application cannot be allowed for customer profiles", () => {
  const root = workspace({
    "dev-customer": base({ environment: "dev", allowedProfiles: ["development", "customer_zero"] }),
  });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /environment dev cannot be allowed/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("duplicate ids across files are refused", () => {
  const root = workspace({ one: base(), two: base() });
  const { problems } = validateRegistry({ root });
  assert(
    problems.some((p) => /duplicate application id/.test(p)),
    problems.join("\n")
  );
  rmSync(root, { recursive: true, force: true });
});

test("the committed registry is empty and therefore valid", () => {
  const { records, problems } = validateRegistry();
  assert.deepEqual(problems, []);
  for (const { record } of records) {
    assert.notEqual(record.verification?.status, "invoked", `${record.id} claims an invocation`);
  }
});
