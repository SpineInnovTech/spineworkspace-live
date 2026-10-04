/**
 * Integration (real SQL via node:sqlite) — Promotion Outbox (G-39).
 * Validates the pending → ready → sent|orphaned lifecycle: intent is durable
 * before any queue send, unconfirmed rows are audited as orphaned (never
 * silently lost), and queue failures leave rows ready for the next drain.
 *
 * Run: NODE_OPTIONS=--experimental-sqlite npx vitest run src/canonical/promotion-outbox.test.ts
 */
import { describe, it, expect, beforeEach } from "vitest";
import {
  buildOutboxEventStatement,
  drainPromotionOutbox,
  markOutboxReady,
  recordOutboxEvent,
} from "./promotion-outbox";
import { writeToEntityCache } from "../index";
import type { SpineWriteEvent } from "../memory-promoter";

let DatabaseSync: any = null;
try {
  DatabaseSync = (process as any).getBuiltinModule?.("node:sqlite")?.DatabaseSync ?? null;
} catch {
  DatabaseSync = null;
}
const maybeDescribe = DatabaseSync ? describe : describe.skip;

// Minimal D1Database adapter backed by a real in-memory SQLite database.
function makeD1(db: any): D1Database {
  return {
    prepare(sql: string) {
      // D1 supports `?N` indexed placeholders; node:sqlite's positional
      // run(...) binding does not map onto them ("column index out of
      // range"). The generated upsert binds values in ascending index
      // order, so normalizing `?N` → `?` preserves semantics 1:1.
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
    // D1 batch semantics: all statements in one transaction — any failure
    // rolls the whole batch back (mirrors D1's implicit transaction).
    async batch(stmts: any[]) {
      db.exec("BEGIN");
      try {
        const results = [];
        for (const s of stmts) results.push(await s.run());
        db.exec("COMMIT");
        return results;
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  } as unknown as D1Database;
}

function setupDb(): any {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE pipeline_outbox_events (
      id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, event_type TEXT NOT NULL,
      payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
      attempts INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL,
      ready_at TEXT, sent_at TEXT, last_error TEXT
    );
    CREATE TABLE cross_data (
      id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, type TEXT, name TEXT,
      status TEXT, data TEXT, source_tool TEXT, source_id TEXT,
      created_at TEXT, updated_at TEXT,
      priority TEXT, source_surface TEXT, routed_to TEXT, severity TEXT,
      domain TEXT, primary_surface TEXT, confidence REAL, category TEXT
    );
  `);
  return db;
}

const kvStub = { async put() {} } as unknown as KVNamespace;

const entityRec = {
  id: "ent-atomic-1",
  tenant_id: "t1",
  type: "note",
  source: "salesforce",
  source_id: "sf-1",
  data: { name: "Atomic note", priority: "high" },
} as const;

const outboxEvent: SpineWriteEvent = {
  event: "spine.written",
  tenant_id: "t1",
  entity_id: "ent-atomic-1",
  entity_type: "note",
  name: "Atomic note",
  source: "salesforce",
  data: { name: "Atomic note" },
  written_at: "2026-09-16T00:00:00Z",
};

function makeQueue(fail = false): { queue: Queue; sent: unknown[] } {
  const sent: unknown[] = [];
  return {
    sent,
    queue: {
      async send(body: unknown) {
        if (fail) throw new Error("queue unavailable");
        sent.push(body);
      },
    } as unknown as Queue,
  };
}

const ev: SpineWriteEvent = {
  event: "spine.written",
  tenant_id: "t1",
  entity_id: "e-1",
  entity_type: "account",
  name: "Acme",
  source: "salesforce",
  data: { arr: 50000 },
  written_at: "2026-09-16T00:00:00Z",
};

maybeDescribe("promotion outbox (G-39)", () => {
  let db: any;
  beforeEach(() => {
    db = setupDb();
  });

  it("persists intent as pending before any queue send", async () => {
    const d1 = makeD1(db);
    const id = await recordOutboxEvent(d1, ev);
    const row = db
      .prepare(`SELECT status, payload FROM pipeline_outbox_events WHERE id = ?`)
      .get(id);
    expect(row.status).toBe("pending");
    expect(JSON.parse(row.payload).entity_id).toBe("e-1");
  });

  it("drains ready rows to sent; pending rows are never sent", async () => {
    const d1 = makeD1(db);
    const { queue, sent } = makeQueue();
    const confirmed = await recordOutboxEvent(d1, ev);
    const unconfirmed = await recordOutboxEvent(d1, { ...ev, entity_id: "e-2" });
    await markOutboxReady(d1, confirmed);

    const r = await drainPromotionOutbox(d1, queue);
    expect(r.sent).toBe(1);
    expect(sent).toHaveLength(1);
    expect((sent[0] as SpineWriteEvent).entity_id).toBe("e-1");
    expect(
      db.prepare(`SELECT status FROM pipeline_outbox_events WHERE id = ?`).get(confirmed).status
    ).toBe("sent");
    // e-2 stayed pending (fresh — within the confirm window), never sent
    expect(
      db.prepare(`SELECT status FROM pipeline_outbox_events WHERE id = ?`).get(unconfirmed).status
    ).toBe("pending");
  });

  it("a queue failure leaves the row ready with attempts+1 — not lost", async () => {
    const d1 = makeD1(db);
    const { queue, sent } = makeQueue(true);
    const id = await recordOutboxEvent(d1, ev);
    await markOutboxReady(d1, id);

    const r = await drainPromotionOutbox(d1, queue);
    expect(r.failed).toBe(1);
    expect(sent).toHaveLength(0);
    const row = db
      .prepare(`SELECT status, attempts, last_error FROM pipeline_outbox_events WHERE id = ?`)
      .get(id);
    expect(row.status).toBe("ready");
    expect(row.attempts).toBe(1);
    expect(row.last_error).toContain("queue unavailable");

    // next drain (healthy queue) delivers it
    const ok = makeQueue();
    const r2 = await drainPromotionOutbox(d1, ok.queue);
    expect(r2.sent).toBe(1);
    expect(ok.sent).toHaveLength(1);
  });

  it("stale pending rows are orphaned — audited loss, never sent", async () => {
    const d1 = makeD1(db);
    const { queue, sent } = makeQueue();
    const id = await recordOutboxEvent(d1, ev);
    db.prepare(`UPDATE pipeline_outbox_events SET created_at = ? WHERE id = ?`).run(
      new Date(Date.now() - 300_000).toISOString(),
      id
    );

    const r = await drainPromotionOutbox(d1, queue);
    expect(r.orphaned).toBe(1);
    expect(sent).toHaveLength(0);
    const row = db
      .prepare(`SELECT status, last_error FROM pipeline_outbox_events WHERE id = ?`)
      .get(id);
    expect(row.status).toBe("orphaned");
    expect(row.last_error).toBe("canonical_write_unconfirmed");
  });
});

maybeDescribe("atomic entity write + outbox intent (G-39 seam)", () => {
  let db: any;
  beforeEach(() => {
    db = setupDb();
  });

  it("batch success: entity and pending intent persist together", async () => {
    const d1 = makeD1(db);
    const built = buildOutboxEventStatement(d1, outboxEvent);
    await writeToEntityCache(d1, kvStub, entityRec as any, [built.statement]);

    const entity = db.prepare(`SELECT id, type FROM cross_data WHERE id = ?`).get("ent-atomic-1");
    expect(entity).toBeTruthy();
    const outbox = db
      .prepare(`SELECT status, payload FROM pipeline_outbox_events WHERE id = ?`)
      .get(built.id);
    expect(outbox.status).toBe("pending");
    expect(JSON.parse(outbox.payload).entity_id).toBe("ent-atomic-1");

    // canonical confirmation → ready → drainable
    await markOutboxReady(d1, built.id);
    const { queue, sent } = makeQueue();
    const r = await drainPromotionOutbox(d1, queue);
    expect(r.sent).toBe(1);
    expect(sent).toHaveLength(1);
  });

  it("outbox insert failure rolls back the entity mutation — nothing persists", async () => {
    const d1 = makeD1(db);
    // Force the outbox insert to fail: drop the payload column.
    db.exec(`ALTER TABLE pipeline_outbox_events DROP COLUMN payload`);
    const built = buildOutboxEventStatement(d1, outboxEvent);

    await expect(
      writeToEntityCache(d1, kvStub, entityRec as any, [built.statement])
    ).rejects.toThrow();

    // The entity mutation must NOT exist — under the old implementation the
    // entity would have committed before the intent insert was attempted.
    const entities = db.prepare(`SELECT COUNT(*) AS n FROM cross_data`).get();
    expect(entities.n).toBe(0);
  });

  it("entity write failure creates no outbox row — symmetric atomicity", async () => {
    const d1 = makeD1(db);
    // Force the entity insert to fail: drop a column the writer targets.
    db.exec(`ALTER TABLE cross_data DROP COLUMN confidence`);
    const built = buildOutboxEventStatement(d1, outboxEvent);

    await expect(
      writeToEntityCache(d1, kvStub, entityRec as any, [built.statement])
    ).rejects.toThrow();

    const outboxRows = db.prepare(`SELECT COUNT(*) AS n FROM pipeline_outbox_events`).get();
    expect(outboxRows.n).toBe(0);
  });
});
