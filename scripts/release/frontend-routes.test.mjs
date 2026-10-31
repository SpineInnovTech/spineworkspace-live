import assert from "node:assert/strict";
import test from "node:test";
import { routePlan, snapshotRoutes, applyRoutes, restoreRoutes, verifyRoutes, validateSnapshot, cloudflareClient } from "./frontend-routes.mjs";

const web = "spineworkspace-web", marketing = "spineworkspace-marketing";
const domain = (hostname, service) => ({ hostname, service, id: hostname, zone_id: "zone", environment: "production", enabled: true, previews_enabled: false });
const configs = {
  web: { name: web, routes: [{ pattern: "app.spineworkspace.com", custom_domain: true }] },
  marketing: { name: marketing, routes: ["spineworkspace.com", "sales.spineworkspace.com", "revops.spineworkspace.com"].map(pattern => ({ pattern, custom_domain: true })) },
};
const before = [domain("app.spineworkspace.com", web), domain("sales.spineworkspace.com", web), domain("spineworkspace.com", marketing)];
function fakeApi(initial = before, dns = []) {
  let domains = structuredClone(initial);
  const writes = [];
  return { writes, request: async (method, path, body) => {
    if (method === "GET") {
      if (path.startsWith("/zones?")) return [{ id: "zone" }];
      if (path.includes("/dns_records")) return dns;
      return structuredClone(domains);
    }
    writes.push({ method, path, body });
    if (method === "PUT") {
      domains = domains.filter(d => d.hostname !== body.hostname);
      domains.push({ ...domain(body.hostname, body.service), ...body });
    } else if (method === "DELETE") domains = domains.filter(d => !path.endsWith(`/${d.id}`));
    return {};
  } };
}

test("captures all original owners and admits the declared solution migration", () => {
  const plan = routePlan(configs, before, ["web", "marketing"]);
  assert.equal(plan.length, 4);
  assert.equal(plan.find(r => r.hostname === "sales.spineworkspace.com").before.service, web);
  assert.equal(plan.find(r => r.hostname === "sales.spineworkspace.com").after, marketing);
  assert.equal(plan.find(r => r.hostname === "revops.spineworkspace.com").before, null);
});
test("blocks foreign owners, undeclared removals and reverse transfers", () => {
  assert.throws(() => routePlan(configs, [domain("sales.spineworkspace.com", "foreign")], ["marketing"]), /Unexpected route owner/);
  assert.throws(() => routePlan(configs, before, ["web"]), /coordinated frontend release/);
  assert.throws(() => routePlan(configs, [domain("app.spineworkspace.com", marketing)], ["web"]), /Unapproved route transfer/);
});
test("blocks DNS collisions before any remote mutation", async () => {
  const api = fakeApi(before, [{ type: "CNAME", content: "other.example" }]);
  await assert.rejects(snapshotRoutes(configs, ["marketing"], api.request), /Existing DNS/);
  assert.equal(api.writes.length, 0);
});
test("moves only solution routes after code activation and can restore the complete pair", async () => {
  const api = fakeApi();
  const snapshot = await snapshotRoutes(configs, ["web", "marketing"], api.request);
  await applyRoutes(snapshot, api.request);
  assert.deepEqual(api.writes.map(w => w.body.hostname).sort(), ["revops.spineworkspace.com", "sales.spineworkspace.com"]);
  await verifyRoutes(snapshot, api.request);
  await restoreRoutes(snapshot, api.request);
  await verifyRoutes(snapshot, api.request, true);
});
test("route activation refuses drift before its first write", async () => {
  const snapshot = await snapshotRoutes(configs, ["web", "marketing"], fakeApi().request);
  const api = fakeApi([...before, domain("revops.spineworkspace.com", "foreign")]);
  await assert.rejects(applyRoutes(snapshot, api.request), /ownership mismatch/);
  assert.equal(api.writes.length, 0);
});
test("restores reassigned routes, removes newly created routes and preserves unrelated routes", async () => {
  const api = fakeApi();
  const snapshot = await snapshotRoutes(configs, ["marketing"], api.request);
  for (const route of snapshot.routes) await api.request("PUT", "/domains", domain(route.hostname, route.after));
  await verifyRoutes(snapshot, api.request);
  await restoreRoutes(snapshot, api.request);
  await verifyRoutes(snapshot, api.request, true);
  assert.ok(api.writes.some(w => w.method === "DELETE" && w.path.endsWith("/revops.spineworkspace.com")));
  assert.equal(api.writes.some(w => w.body?.hostname === "app.spineworkspace.com"), false);
});
test("fails verification on one wrong domain and refuses to overwrite an unrelated concurrent owner", async () => {
  const snapshot = await snapshotRoutes(configs, ["marketing"], fakeApi().request);
  await assert.rejects(verifyRoutes(snapshot, fakeApi().request), /ownership mismatch/);
  const api = fakeApi([domain("sales.spineworkspace.com", "foreign")]);
  await assert.rejects(restoreRoutes(snapshot, api.request), /outside release/);
});

test("one failed restoration does not suppress other hostname recovery", async () => {
  const snapshot = await snapshotRoutes(configs, ["marketing"], fakeApi().request);
  const api = fakeApi();
  const attempts = [];
  const request = async (method, path, body) => {
    if (method === "PUT") {
      attempts.push(body.hostname);
      if (body.hostname === "spineworkspace.com") throw new Error("temporary failure");
    }
    return api.request(method, path, body);
  };
  await assert.rejects(restoreRoutes(snapshot, request), /restoration incomplete/);
  assert.ok(attempts.includes("sales.spineworkspace.com"));
});

test("routing flags are part of deployment verification", async () => {
  const snapshot = await snapshotRoutes(configs, ["marketing"], fakeApi().request);
  const current = snapshot.routes.map(route => ({ ...domain(route.hostname, route.after), enabled: false }));
  await assert.rejects(verifyRoutes(snapshot, fakeApi(current).request), /flags mismatch/);
});

test("invalid snapshots fail before any route mutation", async () => {
  const valid = await snapshotRoutes(configs, ["marketing"], fakeApi().request);
  assert.throws(() => validateSnapshot(valid, "web"), /Invalid frontend route snapshot/);
  for (const invalid of [null, {}, { ...valid, account: "wrong" },
    { ...valid, routes: [{ ...valid.routes[0], hostname: "foreign.example" }] },
    { ...valid, routes: [{ ...valid.routes[0], before: { ...valid.routes[0].before, service: "foreign" } }] }]) {
    const api = fakeApi();
    await assert.rejects(restoreRoutes(invalid, api.request));
    assert.equal(api.writes.length, 0);
  }
});

test("cloudflareClient retries transient 5xx/429 responses and fails closed on non-retryable or exhausted failures", async () => {
  const env = { CLOUDFLARE_ACCOUNT_ID: "3b815e3cd31a7ce892c2c65ea8873387", CLOUDFLARE_API_TOKEN: "fixture-token" };
  let calls = 0;
  const recoverFetch = async () => {
    calls += 1;
    if (calls < 3) return new Response("error", { status: calls === 1 ? 500 : 429 });
    return new Response(JSON.stringify({ success: true, result: { ok: true } }), { status: 200 });
  };
  const client = cloudflareClient(env, recoverFetch, { maxAttempts: 3, retryDelayMs: 0 });
  assert.deepEqual(await client("PUT", "/domains", { hostname: "sales.spineworkspace.com" }), { ok: true });
  assert.equal(calls, 3);

  let nonRetryCalls = 0;
  const client403 = cloudflareClient(env, async () => {
    nonRetryCalls += 1;
    return new Response("forbidden", { status: 403 });
  }, { maxAttempts: 3, retryDelayMs: 0 });
  await assert.rejects(client403("PUT", "/domains", {}), /HTTP 403/);
  assert.equal(nonRetryCalls, 1);

  let exhaustedCalls = 0;
  const client500 = cloudflareClient(env, async () => {
    exhaustedCalls += 1;
    return new Response("server error", { status: 500 });
  }, { maxAttempts: 3, retryDelayMs: 0 });
  await assert.rejects(client500("PUT", "/domains", {}), /HTTP 500/);
  assert.equal(exhaustedCalls, 3);
});
