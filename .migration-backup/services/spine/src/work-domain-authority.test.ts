import { afterEach, expect, it, vi } from "vitest";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { workDomainAuthorityRoutes } from "./work-domain-authority";
const state = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("./relational-store-binding", () => ({ workbenchRelationalStore: () => ({ adapter: state }) }));
const raw = new DatabaseSync(":memory:");
raw.exec(`ATTACH DATABASE ':memory:' AS spine; ATTACH DATABASE ':memory:' AS public;
  CREATE TABLE spine.work_records(work_id TEXT,tenant_id TEXT,workspace_id TEXT,owner_id TEXT,related_entity_ids TEXT,context_contract TEXT,write_revision INTEGER,write_intent_id TEXT,status TEXT);
  CREATE TABLE public.spine_entities(id TEXT,tenant_id TEXT,canonical_id TEXT,version INTEGER,domain TEXT,source_connector TEXT,source_record_id TEXT,entity_type TEXT,valid_until TEXT);
  CREATE TABLE spine.canonical_intake_events(tenant_id TEXT,workspace_id TEXT,canonical_id TEXT,entity_id TEXT,entity_version INTEGER,entity_type TEXT,event_id TEXT,event_hash TEXT);`);
afterEach(() => { raw.exec("DELETE FROM spine.work_records; DELETE FROM public.spine_entities; DELETE FROM spine.canonical_intake_events"); vi.useRealTimers(); });
const target = { capabilityId: "crm.account.update", entityId: "account-canonical", provider: "salesforce", providerRecordId: "sf-123" };
function seed() {
  raw.prepare("INSERT INTO spine.work_records VALUES(?,?,?,?,?,?,?,?,?)").run("work","tenant","workspace","actor",'["account-canonical"]','{"department":"sales"}',2,"intent-2","active");
  raw.prepare("INSERT INTO public.spine_entities VALUES(?,?,?,?,?,?,?,?,?)").run("entity-row","tenant","account-canonical",3,"Sales","salesforce","sf-123","Account",null);
  raw.prepare("INSERT INTO spine.canonical_intake_events VALUES(?,?,?,?,?,?,?,?)").run("tenant","workspace","account-canonical","entity-row",3,"Account","a".repeat(64),"b".repeat(64));
}
function read(extra: Record<string,string> = {}, body: unknown = target, method = "POST") {
  state.query.mockImplementation((sql: string, params: SQLInputValue[]) => {
    const ordered: SQLInputValue[] = [];
    const sqlite = sql.replace(/\$(\d+)/g, (_, n: string) => { ordered.push(params[Number(n)-1]); return "?"; });
    return Promise.resolve(raw.prepare(sqlite).all(...ordered));
  });
  return workDomainAuthorityRoutes.request("/v1/authority/work/work/domain", { method, headers: {
    "content-type": "application/json", "x-service-secret": "fixture-service", "x-tenant-id": "tenant", "x-workspace-id": "workspace", "x-actor-id": "actor", ...extra,
  }, ...(method === "POST" ? {body: JSON.stringify(body)} : {}) }, { SERVICE_SECRET: "fixture-service" });
}
it("stamps only exact current Work relationship, actor, domain, provider target and workspace admission", async () => {
  seed();
  expect(await (await read({ "x-spine-domain": "finance" })).json()).toMatchObject({ authority: {
    domainId: "sales", revision: 2, writeIntentId: "intent-2", target: { canonicalId: target.entityId,
      entityVersion: 3, domainId: "sales", provider: "salesforce", providerRecordId: "sf-123", intakeEventId: "a".repeat(64), intakeEventHash: "b".repeat(64) },
  } });
});
it.each(["x-workspace-id", "x-tenant-id", "x-actor-id"])("denies foreign %s", async header => {
  seed(); expect((await read({[header]: "foreign"})).status).toBe(404);
});
it("does not trust cf-worker or retain the old targetless GET", async () => {
  seed(); expect((await read({"x-service-secret": "forged", "cf-worker":"govern"})).status).toBe(403);
  expect((await read({}, undefined, "GET")).status).toBe(404);
});
it.each([
  "UPDATE spine.work_records SET related_entity_ids='[]'",
  "UPDATE spine.work_records SET related_entity_ids='not-json'",
  "UPDATE spine.work_records SET context_contract='{\"department\":\"finance\"}'",
  "UPDATE public.spine_entities SET domain='finance'",
  "UPDATE public.spine_entities SET domain='customer.example.test'",
  "UPDATE public.spine_entities SET source_connector='hubspot'",
  "UPDATE public.spine_entities SET source_record_id='other'",
  "UPDATE public.spine_entities SET version=4",
  "UPDATE public.spine_entities SET valid_until='2026-01-01'",
  "UPDATE spine.canonical_intake_events SET workspace_id='foreign'",
  "UPDATE spine.canonical_intake_events SET tenant_id='foreign'",
  "UPDATE spine.canonical_intake_events SET entity_id='other-row'",
  "UPDATE spine.work_records SET owner_id='other'",
  "UPDATE spine.work_records SET status='completed'",
])("fails closed on attribution drift: %s", async mutation => {
  seed(); raw.exec(mutation); expect([404,409]).toContain((await read()).status);
});
it.each([0, -1])("refuses legacy/unfenced revision %s", async revision => {
  seed(); raw.prepare("UPDATE spine.work_records SET write_revision=?").run(revision); expect((await read()).status).toBe(409);
});
it.each(["personal", "unknown-domain"])("does not turn %s context into a business execution domain", async domain => {
  seed(); raw.prepare("UPDATE spine.work_records SET context_contract=?").run(JSON.stringify({department:domain})); expect((await read()).status).toBe(409);
});
it("refuses undeclared targets, caller domain claims, wrong content type and oversized input", async () => {
  seed();
  expect((await read({}, {...target, capabilityId:"email.send"})).status).toBe(400);
  expect((await read({}, {...target, provider:"hubspot"})).status).toBe(400);
  expect((await read({}, {...target, domainId:"sales"})).status).toBe(400);
  expect((await read({"content-type":"text/plain"})).status).toBe(415);
  expect((await read({}, {...target, entityId:"a".repeat(4096)})).status).toBe(400);
});

it.each(["matching","event","hash","version"])("accepts only the pinned canonical HubSpot admission: %s",async mode=>{
  seed();raw.exec("UPDATE public.spine_entities SET source_connector='hubspot',source_record_id='71021'");
  const personalIntake={activationId:"33333333-3333-4333-8333-333333333333",grantId:"11111111-1111-4111-8111-111111111111",intentId:"22222222-2222-4222-8222-222222222222",
    intentVersion:1,portalId:"42",cacheEntityId:"hubspot:account:tenant:hubspot%3A42%3A71021",eventId:"a".repeat(64),eventHash:"b".repeat(64),entityVersion:3};
  if(mode==="event")personalIntake.eventId="c".repeat(64);if(mode==="hash")personalIntake.eventHash="c".repeat(64);if(mode==="version")personalIntake.entityVersion=2;
  const response=await read({}, {...target,provider:"hubspot",providerRecordId:"71021",personalIntake});
  expect(response.status).toBe(mode==="matching"?200:409);
  if(mode==="matching")expect(await response.json()).toMatchObject({authority:{target:{personalIntake}}});
});
