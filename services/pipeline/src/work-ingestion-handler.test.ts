/**
 * Pipeline handler → Work promotion wiring (G-20)
 *
 * Proves the PRODUCTION path: a `work`-typed record POSTed to the pipeline's
 * spine-write endpoint is promoted to a FIRST-CLASS spine.work_records row via
 * ingestWork (not the generic spine_entities store), and a non-work record on
 * the same request still flows through the generic CanonicalSpineWriter. This
 * closes the review gap where ingestWork had no caller in index.ts.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

// ── Mocks: stub the sub-services the consolidator imports ───────────────────
const { normalizerFetch, normalizerQueue, spineFetch } = vi.hoisted(() => ({
  normalizerFetch: vi.fn(() => new Response("normalizer ok")),
  normalizerQueue: vi.fn(() => Promise.resolve()),
  spineFetch: vi.fn(() => new Response("spine ok")),
}));

vi.mock("./normalizer/index", () => ({
  default: { fetch: normalizerFetch, queue: normalizerQueue },
}));

vi.mock("./spine/index", () => ({
  default: { fetch: spineFetch },
  getSpineTarget: vi.fn(() => null),
  resolveEntityType: vi.fn((value: string) => value),
  getMatchingTypesForQuery: vi.fn(() => []),
  getDomainForType: vi.fn(() => "general"),
  extractTypedFields: vi.fn(() => ({})),
}));

// ── Mock the Neon client: capture every SQL statement ───────────────────────
const sqlCalls: string[] = [];
vi.mock("@neondatabase/serverless", () => ({
  neon: () => {
    const handler = (strings: TemplateStringsArray, ...values: unknown[]) => {
      const sql = strings.join("?").replace(/\s+/g, " ").trim();
      sqlCalls.push(sql);
      // Readback verification (durable Work recovery): confirm the row exists.
      if (/SELECT \w+_id FROM spine\.\w+_records/i.test(sql)) {
        return Promise.resolve([{ work_id: String(values[0] ?? "row") }] as any[]);
      }
      return Promise.resolve([] as any[]);
    };
    return handler as any;
  },
}));

// mapping-resolver-loader queries the mapping plane; with our mocked neon that
// returns [] it resolves to undefined (legacy path) — exactly the fallback.

import pipeline from "./index";

const ctx: ExecutionContext = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;

function makeEnv() {
  return {
    DATABASE_URL: "postgres://mock",
    CACHE_DB: {
      prepare: () => ({ bind: () => ({ run: async () => ({}) }) }),
    },
    CACHE: { put: async () => undefined },
    CANONICAL_SPINE_DB: undefined,
  } as any;
}

describe("Pipeline handler: Work promotion (G-20)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sqlCalls.length = 0;
  });

  it("promotes a work-typed record to first-class spine.work_records via the handler", async () => {
    // POST /v1/spine/entities → the generic spine-write loop; per-record
    // entity_type drives promotion. (/v1/spine/work itself is the canonical
    // single-Work route taking a { work } body — not the bulk path.)
    const req = new Request("http://pipeline/v1/spine/entities", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant-1",
        "cf-worker": "test",
      },
      body: JSON.stringify({
        tenant_id: "tenant-1",
        entities: [
          {
            id: "work-123",
            entity_type: "work",
            source: "signal-engine",
            source_id: "work-123",
            data: {
              work_id: "work-123",
              work_type: "renewal_intervention",
              title: "Acme Renewal",
              objective: "Ensure renewal",
              owner_id: "user-cs-lead",
              current_holder: "cs-twin",
              resolves_signal_id: "sig-renewal-acme",
            },
          },
        ],
      }),
    });

    const res = await pipeline.fetch(req, makeEnv(), ctx);
    expect(res.status).toBe(200);

    // The work record must be written to spine.work_records (first-class),
    // NOT to the generic spine_entities store.
    expect(sqlCalls.some((q) => q.includes("spine.work_records"))).toBe(true);
    expect(sqlCalls.some((q) => q.includes("INSERT INTO spine_entities"))).toBe(false);

    // Because the work resolves a signal, the KPI → Signal → Work chain link
    // is advanced to 'work_created'.
    expect(
      sqlCalls.some((q) => q.includes("kpi_signal_links") && q.includes("'work_created'"))
    ).toBe(true);
  });

  it("routes a non-work record through the generic canonical writer (spine_entities)", async () => {
    const req = new Request("http://pipeline/v1/spine/entities", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant-1",
        "cf-worker": "test",
      },
      body: JSON.stringify({
        tenant_id: "tenant-1",
        entities: [
          {
            id: "acct-1",
            entity_type: "account",
            source: "salesforce",
            source_id: "acct-1",
            data: { name: "Acme Corporation" },
          },
        ],
      }),
    });

    const res = await pipeline.fetch(req, makeEnv(), ctx);
    expect(res.status).toBe(200);

    // Generic entity path hits spine_entities and does NOT create a work record.
    expect(sqlCalls.some((q) => q.includes("spine_entities"))).toBe(true);
    expect(sqlCalls.some((q) => q.includes("spine.work_records"))).toBe(false);
  });

  it("POST /v1/spine/work upserts first-class spine.work_records (Workbench BFF contract)", async () => {
    const req = new Request("http://pipeline/v1/spine/work", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant-1",
        "cf-worker": "spineworkspace-gateway",
      },
      body: JSON.stringify({
        work: {
          work_id: "work-bff-canonical-post",
          tenant_id: "ignored-header-wins",
          work_type: "task",
          title: "Pipeline POST /v1/spine/work probe",
          objective: "Prove canonical Work route used by apps/web BFF",
          owner_id: "user-cs-lead",
          initiator: "vitest",
          current_holder: "user-cs-lead",
          status: "ready",
        },
      }),
    });

    const res = await pipeline.fetch(req, makeEnv(), ctx);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success?: boolean; work_id?: string };
    expect(body.success).toBe(true);
    expect(body.work_id).toBeTruthy();
    expect(sqlCalls.some((q) => q.includes("spine.work_records"))).toBe(true);
  });

  it("POST /api/v1/pipeline/v1/spine/work (Gateway path) hits canonical Work route", async () => {
    const req = new Request("http://pipeline/api/v1/pipeline/v1/spine/work", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": "tenant-1",
        "cf-worker": "spineworkspace-gateway",
      },
      body: JSON.stringify({
        work: {
          work_id: "work-gateway-prefix-probe",
          work_type: "task",
          title: "Gateway prefix normalization",
          objective: "BFF path",
          owner_id: "user-cs-lead",
          initiator: "vitest",
          current_holder: "user-cs-lead",
          status: "ready",
        },
      }),
    });

    const res = await pipeline.fetch(req, makeEnv(), ctx);
    expect(res.status).toBe(200);
    expect(sqlCalls.some((q) => q.includes("spine.work_records"))).toBe(true);
  });

  it("POST /v1/spine/work rejects missing x-tenant-id (tenant boundary guard)", async () => {
    const req = new Request("http://pipeline/v1/spine/work", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "cf-worker": "spineworkspace-gateway",
      },
      body: JSON.stringify({
        work: { work_id: "w1", work_type: "task", title: "t" },
      }),
    });
    const res = await pipeline.fetch(req, makeEnv(), ctx);
    expect(res.status).toBe(401);
  });
});
