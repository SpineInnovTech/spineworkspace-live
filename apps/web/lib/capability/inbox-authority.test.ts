import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readOperationalInbox, type InboxQuery } from "./inbox-authority";

let database: DatabaseSync;
let query: InboxQuery;
beforeEach(() => {
  database = new DatabaseSync(":memory:");
  database.exec(`ATTACH DATABASE ':memory:' AS spine;
    CREATE TABLE spine.evidence (id TEXT, tenant_id TEXT, sender_name TEXT, sender_email TEXT,
      subject TEXT, preview TEXT, body TEXT, captured_at TEXT, is_read INTEGER, is_starred INTEGER);
    CREATE VIEW spine.v_operational_emails AS SELECT id AS evidence_id, tenant_id, sender_name,
      sender_email, subject, preview, body, captured_at AS received_at, is_read, is_starred FROM evidence;`);
  query = async <T>(sql: string, params: unknown[]): Promise<T[]> =>
    database.prepare(sql).all(
      Object.fromEntries(
        params.map((value, index) => {
          if (typeof value !== "string" && typeof value !== "number" && value !== null)
            throw new Error("invalid_test_bind");
          return [`$${index + 1}`, value];
        })
      )
    ) as T[];
});
afterEach(() => database.close());
function insert(
  id: string,
  tenant: string,
  read: number,
  extra: { sender?: string; subject?: string; date?: string; starred?: number } = {}
) {
  database
    .prepare("INSERT INTO spine.evidence VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(
      id,
      tenant,
      extra.sender ?? "",
      "author@example.test",
      extra.subject ?? "",
      "Preview",
      "Full content",
      extra.date ?? null,
      read,
      extra.starred ?? 0
    );
}

describe("Operational Inbox view compatibility", () => {
  it("queries the migration087 view columns and returns only the authorized tenant's evidence", async () => {
    insert("e-a", "tenant-a", 0, {
      sender: "Actual author",
      subject: "Review",
      date: "2026-10-27T09:00:00Z",
      starred: 1,
    });
    insert("e-b", "tenant-b", 0, { subject: "Other tenant private email" });
    const items = await readOperationalInbox(query, "tenant-a");
    expect(items).toEqual([
      {
        id: "e-a",
        source: "email",
        sender: "Actual author",
        subject: "Review",
        preview: "Preview",
        fullContent: "Full content",
        timestamp: "2026-10-27T09:00:00Z",
        read: false,
        starred: true,
        urgency: "normal",
        linkedEntities: [],
      },
    ]);
  });
  it("preserves unread/read filters and does not invent urgency, subject or time", async () => {
    insert("unread", "tenant-a", 0);
    insert("read", "tenant-a", 1);
    expect(await readOperationalInbox(query, "tenant-a", "unread")).toMatchObject([
      {
        id: "unread",
        sender: "author@example.test",
        subject: "",
        timestamp: "",
        urgency: "normal",
        read: false,
      },
    ]);
    expect(await readOperationalInbox(query, "tenant-a", "read")).toMatchObject([
      { id: "read", read: true },
    ]);
  });
  it("distinguishes a valid empty result from an unavailable or incompatible view", async () => {
    expect(await readOperationalInbox(query, "tenant-a")).toEqual([]);
    database.exec("DROP VIEW spine.v_operational_emails");
    await expect(readOperationalInbox(query, "tenant-a")).rejects.toThrow();
  });
  it("rejects an absent tenant instead of issuing an unscoped query", async () => {
    await expect(readOperationalInbox(query, " ")).rejects.toThrow("inbox_scope_required");
  });
});
