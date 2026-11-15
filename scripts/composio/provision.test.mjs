import assert from "node:assert/strict";
import { test } from "node:test";

import { authConfigBody, classifyToolkit, composioClient, mapCatalog, planProvisioning } from "./lib.mjs";

const tk = (slug, extra = {}) => ({ slug, name: slug.toUpperCase(), type: "native", deprecated: { toolkitId: "" }, meta: { tools_count: 3, categories: [{ slug: "crm" }] }, ...extra });

test("classifies managed, user-credential, no-auth and developer-credential toolkits", () => {
  assert.deepEqual(classifyToolkit(tk("github", { composio_managed_auth_schemes: ["OAUTH2"], auth_schemes: ["OAUTH2"] })), { tier: "managed", scheme: "OAUTH2" });
  assert.deepEqual(classifyToolkit(tk("perplexityai", { auth_schemes: ["API_KEY"] })), { tier: "user-credential", scheme: "API_KEY" });
  assert.deepEqual(classifyToolkit(tk("hackernews", { no_auth: true })), { tier: "no-auth", scheme: null });
  assert.deepEqual(classifyToolkit(tk("acme", { auth_schemes: ["OAUTH2"] })), { tier: "developer-credential", scheme: "OAUTH2" });
  // A user-supplied scheme wins over an OAuth app the platform does not own yet.
  assert.deepEqual(classifyToolkit(tk("mixed", { auth_schemes: ["OAUTH2", "BEARER_TOKEN"] })), { tier: "user-credential", scheme: "BEARER_TOKEN" });
});

test("auth config bodies match the documented v3.1 shapes and carry no credentials", () => {
  const managed = authConfigBody(tk("github"), { tier: "managed", scheme: "OAUTH2" });
  assert.deepEqual(managed, { toolkit: { slug: "github" }, auth_config: { type: "use_composio_managed_auth", name: "SpineWorkspace · GITHUB" } });
  const user = authConfigBody(tk("perplexityai"), { tier: "user-credential", scheme: "API_KEY" });
  assert.deepEqual(user.auth_config, { type: "use_custom_auth", authScheme: "API_KEY", name: "SpineWorkspace · PERPLEXITYAI", credentials: {} });
  assert.equal(authConfigBody(tk("x"), { tier: "no-auth", scheme: null }), null);
  assert.equal(authConfigBody(tk("x"), { tier: "developer-credential", scheme: "OAUTH2" }), null);
});

test("plan keeps an enabled config, ignores disabled ones and skips custom toolkits", () => {
  const toolkits = [
    tk("github", { composio_managed_auth_schemes: ["OAUTH2"] }),
    tk("slack", { composio_managed_auth_schemes: ["OAUTH2"] }),
    tk("mine", { type: "custom", composio_managed_auth_schemes: ["OAUTH2"] }),
  ];
  const plan = planProvisioning(toolkits, [
    { id: "ac_gh", toolkit: { slug: "github" }, status: "ENABLED", auth_scheme: "OAUTH2" },
    { id: "ac_old", toolkit: { slug: "slack" }, status: "DISABLED", auth_scheme: "OAUTH2" },
  ]);
  assert.deepEqual(plan.map((row) => [row.slug, row.action, row.authConfigId]), [["github", "keep", "ac_gh"], ["slack", "create", null]]);
  assert.deepEqual(plan[0].categories, ["crm"]);
});

test("catalog mapping is exact or separator-insensitive, never fuzzy", () => {
  const toolkits = [tk("googlecalendar"), tk("github"), tk("zoho"), tk("microsoft_teams")];
  const result = mapCatalog(["google-calendar", "github", "zoho-crm", "microsoft-teams"], toolkits);
  assert.deepEqual(result.mapped, [
    { catalogId: "google-calendar", toolkit: "googlecalendar" },
    { catalogId: "github", toolkit: "github" },
    { catalogId: "microsoft-teams", toolkit: "microsoft_teams" },
  ]);
  assert.deepEqual(result.unmapped, ["zoho-crm"]);
});

test("client sends x-api-key, retries 429 and never exposes the key in errors", async () => {
  const calls = [];
  let n = 0;
  const fetchImpl = async (url, init) => {
    calls.push({ url, key: init.headers["x-api-key"] });
    n += 1;
    if (n === 1) return new Response("{}", { status: 429 });
    return new Response(JSON.stringify({ error: { slug: "bad", message: "nope", request_id: "req_1" } }), { status: 400 });
  };
  const client = composioClient({ apiKey: "ak_secret", fetchImpl });
  await assert.rejects(client.createAuthConfig({}), (error) => {
    assert.equal(error.message, "composio_http_400:bad");
    assert.equal(error.requestId, "req_1");
    assert.ok(!JSON.stringify({ ...error, message: error.message }).includes("ak_secret"));
    return true;
  });
  assert.equal(calls.length, 2);
  assert.ok(calls.every((call) => call.key === "ak_secret" && call.url.endsWith("/auth_configs")));
  assert.throws(() => composioClient({ apiKey: "" }), /COMPOSIO_API_KEY is not set/);
});
