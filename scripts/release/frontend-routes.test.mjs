import assert from "node:assert/strict";
import test from "node:test";
import { routePlan, snapshotRoutes, applyRoutes, restoreRoutes, verifyRoutes, validateSnapshot } from "./frontend-routes.mjs";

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
      return structuredClone(path.includes("zone_name=") ? domains.filter(d => d.hostname.endsWith("spineworkspace.com")) : domains);
    }
    const owner = path.match(/\/scripts\/([^/]+)\/domains\//)?.[1];
    if (method === "POST" && path.includes("/changeset")) {
      return {
        added: body.filter(origin => !domains.some(d => d.hostname === origin.hostname)),
        updated: body.filter(origin => domains.some(d => d.hostname === origin.hostname)).map(origin => {
          const old = domains.find(d => d.hostname === origin.hostname);
          return { ...origin, modified: old.service !== owner || old.enabled !== origin.enabled || old.previews_enabled !== origin.previews_enabled };
        }),
        removed: domains.filter(d => d.service === owner && !body.some(origin => origin.hostname === d.hostname)),
        conflicting: [],
      };
    }
    writes.push({ method, path, body });
    if (method === "PUT" && path.endsWith("/records")) {
      assert.equal(body.override_existing_origin, true);
      assert.equal(body.override_existing_dns_record, false);
      domains = domains.filter(d => d.service !== owner && !body.origins.some(origin => origin.hostname === d.hostname));
      domains.push(...body.origins.map(origin => ({ ...domain(origin.hostname, owner), ...origin })));
    } else if (method === "PUT") {
      if (domains.some(d => d.hostname === body.hostname && d.service !== body.service))
        throw new Error("Cloudflare route operation failed (HTTP 409)");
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
  assert.equal(api.writes.length, 1);
  assert.match(api.writes[0].path, /scripts\/spineworkspace-marketing\/domains\/records$/);
  assert.deepEqual(api.writes[0].body.origins.map(origin => origin.hostname).sort(), ["revops.spineworkspace.com", "sales.spineworkspace.com", "spineworkspace.com"]);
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
  await applyRoutes(snapshot, api.request);
  await verifyRoutes(snapshot, api.request);
  await restoreRoutes(snapshot, api.request);
  await verifyRoutes(snapshot, api.request, true);
  const current = await api.request("GET", "/domains");
  assert.equal(current.some(d => d.hostname === "revops.spineworkspace.com"), false);
  assert.deepEqual(current.find(d => d.hostname === "app.spineworkspace.com"), before[0]);
});
test("fails verification on one wrong domain and refuses to overwrite an unrelated concurrent owner", async () => {
  const snapshot = await snapshotRoutes(configs, ["marketing"], fakeApi().request);
  await assert.rejects(verifyRoutes(snapshot, fakeApi().request), /ownership mismatch/);
  const api = fakeApi([domain("sales.spineworkspace.com", "foreign")]);
  await assert.rejects(restoreRoutes(snapshot, api.request), /outside release/);
});

test("one failed owner restoration does not drop its hosts or suppress other recovery", async () => {
  const api = fakeApi();
  const snapshot = await snapshotRoutes(configs, ["marketing"], api.request);
  await applyRoutes(snapshot, api.request);
  const attempts = [];
  const request = async (method, path, body) => {
    if (method === "PUT") {
      attempts.push(path);
      if (path.includes("/scripts/spineworkspace-web/")) throw new Error("temporary failure");
    }
    return api.request(method, path, body);
  };
  await assert.rejects(restoreRoutes(snapshot, request), /restoration incomplete/);
  assert.ok(attempts.some(path => path.includes("/scripts/spineworkspace-marketing/")));
  const current = await api.request("GET", "/domains");
  assert.equal(current.find(d => d.hostname === "sales.spineworkspace.com").service, marketing);
  assert.equal(current.some(d => d.hostname === "revops.spineworkspace.com"), false);
});

test("bulk transfer and rollback preserve unrelated domains in other zones", async () => {
  const unrelated = { ...domain("outside.example.net", marketing), zone_id: "other-zone" };
  const api = fakeApi([...before, unrelated]);
  const snapshot = await snapshotRoutes(configs, ["marketing"], api.request);
  await applyRoutes(snapshot, api.request);
  assert.deepEqual((await api.request("GET", "/domains")).find(d => d.hostname === unrelated.hostname), unrelated);
  await restoreRoutes(snapshot, api.request);
  assert.deepEqual((await api.request("GET", "/domains")).find(d => d.hostname === unrelated.hostname), unrelated);
});

test("a foreign owner is preserved while other rollback work completes", async () => {
  const api = fakeApi();
  const snapshot = await snapshotRoutes(configs, ["marketing"], api.request);
  await applyRoutes(snapshot, api.request);
  const current = await api.request("GET", "/domains");
  const drifted = fakeApi(current.map(d => d.hostname === "sales.spineworkspace.com" ? { ...d, service: "foreign" } : d));
  await assert.rejects(restoreRoutes(snapshot, drifted.request), /outside release/);
  const restored = await drifted.request("GET", "/domains");
  assert.equal(restored.find(d => d.hostname === "sales.spineworkspace.com").service, "foreign");
  assert.equal(restored.some(d => d.hostname === "revops.spineworkspace.com"), false);
  assert.deepEqual(restored.find(d => d.hostname === "app.spineworkspace.com"), before[0]);
});

test("DNS conflicts and changes outside the snapshot block bulk publication", async () => {
  for (const extra of [{ conflicting: [{ hostname: "revops.spineworkspace.com" }] }, { removed: [{ hostname: "outside.example.net" }] }]) {
    const api = fakeApi();
    const snapshot = await snapshotRoutes(configs, ["marketing"], api.request);
    const request = async (method, path, body) => {
      const response = await api.request(method, path, body);
      return method === "POST" ? { ...response, ...extra } : response;
    };
    await assert.rejects(applyRoutes(snapshot, request), /changeset/);
    assert.equal(api.writes.length, 0);
  }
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
