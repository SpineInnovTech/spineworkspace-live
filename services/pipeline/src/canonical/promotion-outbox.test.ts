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
  drainPromotionOutbox,
  markOutboxReady,
  recordOutboxEvent,
} from "./promotion-outbox";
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
      let params: unknown[] = [];
      const api: any = {
        bind(...args: unknown[]) {
          params = args;
          return api;
        },
        async run() {
          const r = db.prepare(sql).run(...(params as any[]));
          return { success: true, meta: { changes: r.changes } };
        },
        async first<T>() {
          const r = db.prepare(sql).get(...(params as any[]));
          return (r ?? null) as T | null;
        },
        async all<T>() {
          const results = db.prepare(sql).all(...(params as any[])) as T[];
          return { results, success: true, meta: {} };
        },
      };
      return api;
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
  `);
  return db;
}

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
