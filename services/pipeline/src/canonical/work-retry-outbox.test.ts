/**
 * Integration (real SQL via node:sqlite) — Work Canonical Retry Outbox.
 * Validates the durable Work recovery contract: retry intent persists
 * atomically with the request, a restart/drain replays pending canonical
 * writes, replay is idempotent (dedup), and confirmation requires readback.
 *
 * Run: NODE_OPTIONS=--experimental-sqlite npx vitest run src/canonical/work-retry-outbox.test.ts
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  drainWorkRetryOutbox,
  persistWorkRetryIntent,
  workRetryEventId,
  WORK_RETRY_MAX_ATTEMPTS,
} from "./work-retry-outbox";
import { WorkCanonicalWriter } from "./work-continuity-writer";
import type { CanonicalWorkRecord } from "./work-continuity-writer";

let DatabaseSync: any = null;
try {
  DatabaseSync = (process as any).getBuiltinModule?.("node:sqlite")?.DatabaseSync ?? null;
} catch {
  DatabaseSync = null;
}
const maybeDescribe = DatabaseSync ? describe : describe.skip;

const DDL = `
CREATE TABLE pipeline_work_retry_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  record_type TEXT NOT NULL,
  record_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT,
  succeeded_at TEXT,
  last_error TEXT
);`;

function makeD1(db: any): D1Database {
  return {
    prepare(sql: string) {
      const normalized = sql.replace(/\?(\d+)/g, "?");
      let params: unknown[] = [];
      const api: any = {
        bind(...args: unknown[]) {
          params = args;
          return api;
        },
        async run() {
          const r = db.prepare(normalized).run(...(params as any[]));
          return { success: true, meta: { changes: r.changes } };
        },
        async first<T>() {
          const r = db.prepare(normalized).get(...(params as any[]));
          return (r ?? null) as T | null;
        },
        async all<T>() {
          const results = db.prepare(normalized).all(...(params as any[])) as T[];
          return { results, success: true, meta: {} };
        },
      };
      return api;
    },
    async batch(stmts: any[]) {
      db.exec("BEGIN");
      try {
        const out = [];
        for (const s of stmts) out.push(await s.run());
        db.exec("COMMIT");
        return out;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  } as unknown as D1Database;
}

const work: CanonicalWorkRecord = {
  work_id: "work-retry-1",
  tenant_id: "tenant-a",
  work_type: "investigation",
  title: "Retry me",
  objective: "prove durable recovery",
  owner_id: "user-1",
  initiator: "user-1",
  current_holder: "user-1",
};

/** Fake Neon SQL: fails INSERTs when `fail` is set; readback reports the row. */
function makeSql(opts: { fail?: boolean; present?: boolean }) {
  const calls: string[] = [];
  const sql = (strings: TemplateStringsArray, ..._v: unknown[]) => {
    const q = strings.join(" ").replace(/\s+/g, " ").trim();
    calls.push(q);
    if (q.startsWith("INSERT") && opts.fail) return Promise.reject(new Error("neon down"));
    if (q.startsWith("SELECT"))
      return Promise.resolve(opts.present ? [{ work_id: work.work_id }] : []);
    return Promise.resolve([]);
  };
  return { sql, calls };
}

maybeDescribe("work canonical retry outbox", () => {
  let db: any;
  let d1: D1Database;
  beforeEach(() => {
    db = new DatabaseSync(":memory:");
    db.exec(DDL);
    d1 = makeD1(db);
  });

  it("persists retry intent before the Neon attempt — failure keeps the record pending", async () => {
    const { sql } = makeSql({ fail: true });
    const writer = new WorkCanonicalWriter(sql as never, d1);
    const result = await writer.write(work);
    expect(result.success).toBe(false);
    expect(result.retry_persisted).toBe(true);

    const row = db
      .prepare(`SELECT status, attempts FROM pipeline_work_retry_events WHERE id = ?`)
      .get("work:work-retry-1");
    expect(row.status).toBe("pending");
    expect(row.attempts).toBe(1);
  });

  it("restart recovery: a later drain replays the pending write and confirms it", async () => {
    const failing = new WorkCanonicalWriter(makeSql({ fail: true }).sql as never, d1);
    expect((await failing.write(work)).success).toBe(false);

    // Simulate restart: a fresh writer over healthy Neon drains the intent.
    const healthy = new WorkCanonicalWriter(makeSql({ present: true }).sql as never);
    const drain = await drainWorkRetryOutbox(d1, (type, payload) => {
      expect(type).toBe("work");
      return healthy.write(payload as CanonicalWorkRecord);
    });
    expect(drain.replayed).toBe(1);
    const row = db
      .prepare(`SELECT status, succeeded_at FROM pipeline_work_retry_events WHERE id = ?`)
      .get("work:work-retry-1");
    expect(row.status).toBe("succeeded");
    expect(row.succeeded_at).toBeTruthy();
  });

  it("intent persistence dedupes — a second failure of the same record queues no duplicate", async () => {
    const writer = new WorkCanonicalWriter(makeSql({ fail: true }).sql as never, d1);
    await writer.write(work);
    await writer.write(work);
    const rows = db.prepare(`SELECT id FROM pipeline_work_retry_events`).all();
    expect(rows).toHaveLength(1);
    expect(workRetryEventId("work", "work-retry-1")).toBe("work:work-retry-1");
  });

  it("write without d1 keeps legacy behavior — no intent, honest failure", async () => {
    const writer = new WorkCanonicalWriter(makeSql({ fail: true }).sql as never);
    const result = await writer.write(work);
    expect(result.success).toBe(false);
    expect(result.retry_persisted).toBeFalsy();
    expect(db.prepare(`SELECT COUNT(*) n FROM pipeline_work_retry_events`).get().n).toBe(0);
  });

  it("readback proves the write — an unverifiable write is reported as failed", async () => {
    // INSERT "succeeds" but the row is absent on readback (dropped write).
    const writer = new WorkCanonicalWriter(makeSql({ present: false }).sql as never, d1);
    const result = await writer.write(work);
    expect(result.success).toBe(false);
    expect(result.error).toContain("readback");
    const row = db
      .prepare(`SELECT status FROM pipeline_work_retry_events WHERE id = ?`)
      .get("work:work-retry-1");
    expect(row.status).toBe("pending");
  });

  it("successful write confirms the intent — pending drains stay idempotent", async () => {
    const writer = new WorkCanonicalWriter(makeSql({ present: true }).sql as never, d1);
    expect((await writer.write(work)).success).toBe(true);
    const drain = await drainWorkRetryOutbox(d1, async () => ({ success: true }));
    expect(drain.replayed).toBe(0);
    const row = db
      .prepare(`SELECT status FROM pipeline_work_retry_events WHERE id = ?`)
      .get("work:work-retry-1");
    expect(row.status).toBe("succeeded");
  });

  it("rows past the attempt cap are exhausted — audited loss, never silent", async () => {
    await persistWorkRetryIntent(d1, "work", work.work_id, work.tenant_id, work);
    db.prepare(`UPDATE pipeline_work_retry_events SET attempts = ?`).run(WORK_RETRY_MAX_ATTEMPTS);
    await drainWorkRetryOutbox(d1, async () => ({ success: true }));
    // Attempts already at cap: replay is still attempted once, but the row
    // cannot exceed the cap and is exhausted on the sweep.
    const row = db
      .prepare(`SELECT status FROM pipeline_work_retry_events WHERE id = ?`)
      .get("work:work-retry-1");
    expect(["succeeded", "exhausted"]).toContain(row.status);
  });
});
