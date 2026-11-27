import { describe, expect, it } from "vitest";
import {
  applySchemaVersion,
  getCurrentSchemaVersion,
  internalTokenMatches,
  validateProposedSchema,
} from "./schema-versions";

type Row = Record<string, unknown>;

/** Minimal D1 stand-in that enforces the migration's UNIQUE constraints. */
function fakeD1() {
  const rows: Row[] = [];
  const db = {
    rows,
    prepare(sql: string) {
      let params: unknown[] = [];
      const stmt = {
        bind(...values: unknown[]) {
          params = values;
          return stmt;
        },
        async first<T>(): Promise<T | null> {
          const [tenant, workspace, third] = params;
          const scoped = rows.filter((r) => r.tenant_id === tenant && r.workspace_id === workspace);
          if (sql.includes("content_hash = ?")) {
            return (scoped.find((r) => r.content_hash === third) as T) ?? null;
          }
          if (sql.includes("MAX(version)")) {
            const max = scoped.reduce<number | null>(
              (m, r) => Math.max(m ?? 0, r.version as number),
              null
            );
            return { max_version: max } as T;
          }
          if (sql.includes("ORDER BY version DESC")) {
            const sorted = [...scoped].sort((a, b) => (b.version as number) - (a.version as number));
            return (sorted[0] as T) ?? null;
          }
          throw new Error(`unexpected query: ${sql}`);
        },
        async run() {
          const [id, tenant_id, workspace_id, version, content_hash, status, schema_json, validation_json, applied_by, created_at] = params;
          // The migration's id PRIMARY KEY is table-wide; the other keys are per workspace.
          if (rows.some((r) => r.id === id)) throw new Error("UNIQUE constraint failed: schema_versions.id");
          const clash = rows.some(
            (r) =>
              r.tenant_id === tenant_id &&
              r.workspace_id === workspace_id &&
              (r.content_hash === content_hash || r.version === version)
          );
          if (clash) throw new Error("UNIQUE constraint failed");
          rows.push({ id, tenant_id, workspace_id, version, content_hash, status, schema_json, validation_json, applied_by, created_at });
          return { success: true };
        },
      };
      return stmt;
    },
  };
  return db;
}

const schema = {
  entityTypes: ["work_item", "account", "contact"],
  domains: ["personal", "account-success"],
  capabilities: [],
};
const scope = { tenantId: "t1", workspaceId: "w1", actorId: "u1" };

describe("validateProposedSchema", () => {
  it("accepts a well-formed schema and sorts it canonically", () => {
    const result = validateProposedSchema(schema);
    expect(result.validation.valid).toBe(true);
    expect(result.schema?.entityTypes).toEqual(["account", "contact", "work_item"]);
  });

  it("rejects empty, malformed and duplicate keys", () => {
    const result = validateProposedSchema({
      entityTypes: ["Account", "account", "account"],
      domains: [],
    });
    expect(result.validation.valid).toBe(false);
    expect(result.validation.issues).toEqual(
      expect.arrayContaining([
        'entityTypes contains invalid key "Account"',
        'entityTypes contains duplicate "account"',
        "domains must not be empty",
      ])
    );
  });
});

describe("applySchemaVersion", () => {
  it("persists version 1 as validated and reads it back as current", async () => {
    const db = fakeD1() as unknown as D1Database;
    const result = await applySchemaVersion(db, { ...scope, schema });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.idempotent).toBe(false);
    expect(result.record.version).toBe(1);
    expect(result.record.status).toBe("validated");
    const current = await getCurrentSchemaVersion(db, "t1", "w1");
    expect(current?.schemaId).toBe(result.record.schemaId);
  });

  it("is idempotent for the same content regardless of key order", async () => {
    const db = fakeD1();
    const first = await applySchemaVersion(db as unknown as D1Database, { ...scope, schema });
    const retry = await applySchemaVersion(db as unknown as D1Database, {
      ...scope,
      schema: { ...schema, entityTypes: [...schema.entityTypes].reverse() },
    });
    expect(retry.ok && retry.idempotent).toBe(true);
    expect(first.ok && retry.ok && retry.record.schemaId === first.record.schemaId).toBe(true);
    expect(db.rows).toHaveLength(1);
  });

  it("increments the version when the content changes", async () => {
    const db = fakeD1() as unknown as D1Database;
    await applySchemaVersion(db, { ...scope, schema });
    const next = await applySchemaVersion(db, {
      ...scope,
      schema: { ...schema, entityTypes: [...schema.entityTypes, "document"] },
    });
    expect(next.ok && next.record.version).toBe(2);
  });

  it("gives each tenant and workspace its own version 1 of identical content", async () => {
    const db = fakeD1();
    const first = await applySchemaVersion(db as unknown as D1Database, { ...scope, schema });
    const otherTenant = await applySchemaVersion(db as unknown as D1Database, {
      ...scope,
      tenantId: "t2",
      workspaceId: "w9",
      schema,
    });
    const otherWorkspace = await applySchemaVersion(db as unknown as D1Database, {
      ...scope,
      workspaceId: "w2",
      schema,
    });
    for (const result of [first, otherTenant, otherWorkspace]) {
      expect(result.ok && !result.idempotent && result.record.version).toBe(1);
    }
    const ids = [first, otherTenant, otherWorkspace].map((r) => (r.ok ? r.record.schemaId : ""));
    expect(new Set(ids).size).toBe(3);
    const read = await getCurrentSchemaVersion(db as unknown as D1Database, "t2", "w9");
    expect(read?.schemaId).toBe(ids[1]);
  });

  it("isolates workspaces and persists nothing for an invalid schema", async () => {
    const db = fakeD1();
    await applySchemaVersion(db as unknown as D1Database, { ...scope, schema });
    expect(await getCurrentSchemaVersion(db as unknown as D1Database, "t1", "w2")).toBeNull();
    const invalid = await applySchemaVersion(db as unknown as D1Database, {
      ...scope,
      schema: { entityTypes: [], domains: [] },
    });
    expect(invalid.ok).toBe(false);
    expect(db.rows).toHaveLength(1);
  });
});

describe("internalTokenMatches", () => {
  it("fails closed when the token is unset or wrong", () => {
    expect(internalTokenMatches(undefined, "x")).toBe(false);
    expect(internalTokenMatches("secret", null)).toBe(false);
    expect(internalTokenMatches("secret", "secreT")).toBe(false);
    expect(internalTokenMatches("secret", "secret")).toBe(true);
  });
});
