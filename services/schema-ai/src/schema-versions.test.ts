import { readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { URL as NodeURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  applySchemaVersion,
  createBaseSpineProposal,
  ensureInitialBaseSchemaVersion,
  getCurrentSchemaVersion,
  internalTokenMatches,
  propagateAndPersistSchemaVersion,
  validateProposedSchema,
} from "./schema-versions";

const migration = readFileSync(new NodeURL("../migrations/0004_schema_versions.sql", import.meta.url), "utf8");
const databases = new Set<DatabaseSync>();
afterEach(() => {
  for (const database of databases) database.close();
  databases.clear();
});

/** Execute the exact D1 migration and query text against local SQLite. */
function openSchemaDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(migration);
  databases.add(sqlite);
  return {
    get rows() { return sqlite.prepare("SELECT * FROM schema_versions ORDER BY version").all(); },
    prepare(query: string) {
      return {
        bind(...values: SQLInputValue[]) {
          return { async first<T>() { return (sqlite.prepare(query).get(...values) ?? null) as T | null; } };
        },
      };
    },
  };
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
    const db = openSchemaDb() as unknown as D1Database;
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
    const db = openSchemaDb();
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
    const db = openSchemaDb() as unknown as D1Database;
    await applySchemaVersion(db, { ...scope, schema });
    const next = await applySchemaVersion(db, {
      ...scope,
      schema: { ...schema, entityTypes: [...schema.entityTypes, "document"] },
    });
    expect(next.ok && next.record.version).toBe(2);
  });

  it("gives each tenant and workspace its own version 1 of identical content", async () => {
    const db = openSchemaDb();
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
    const db = openSchemaDb();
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

describe("Two-Phase Adaptive Spine Schema Lifecycle in schema-ai", () => {
  it("provisions the exact same Base Spine Schema v1 for every new user or org", async () => {
    const db = openSchemaDb() as unknown as D1Database;

    const tenantA = await ensureInitialBaseSchemaVersion(db, {
      tenantId: "user-tenant-1",
      workspaceId: "ws-user-1",
      actorId: "actor-1",
    });
    const tenantB = await ensureInitialBaseSchemaVersion(db, {
      tenantId: "org-tenant-2",
      workspaceId: "ws-org-2",
      actorId: "actor-2",
    });

    expect(tenantA.ok && tenantB.ok).toBe(true);
    if (!tenantA.ok || !tenantB.ok) return;

    expect(tenantA.record.version).toBe(1);
    expect(tenantB.record.version).toBe(1);
    expect(tenantA.record.schema).toEqual(createBaseSpineProposal("user-tenant-1"));
    expect(tenantA.record.schema).toEqual(tenantB.record.schema);
    expect(tenantA.record.contentHash).toBe(tenantB.record.contentHash);
    expect(tenantA.record.schemaId).not.toBe(tenantB.record.schemaId);
  });

  it("adapts a tenant schema dynamically as connector data propagates", async () => {
    const db = openSchemaDb() as unknown as D1Database;

    const first = await propagateAndPersistSchemaVersion(db, {
      tenantId: "org-tenant-3",
      workspaceId: "ws-org-3",
      actorId: "actor-3",
      propagation: {
        connectorId: "hubspot",
        entityTypes: ["deal", "opportunity"],
        domains: ["sales", "customer-success"],
        capabilities: ["crm-sync"],
      },
    });

    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(first.record.version).toBe(2);
    expect(first.record.schema.entityTypes).toEqual(
      expect.arrayContaining(["account", "contact", "deal", "opportunity"])
    );
    expect(first.record.schema.domains).toEqual(
      expect.arrayContaining(["personal", "sales", "customer-success"])
    );
    expect(first.adaptiveState?.adaptationStage).toBe("adapted");
    expect(first.adaptiveState?.propagatedConnectors).toEqual(["hubspot"]);

    const second = await propagateAndPersistSchemaVersion(db, {
      tenantId: "org-tenant-3",
      workspaceId: "ws-org-3",
      actorId: "actor-3",
      propagation: {
        connectorId: "zendesk",
        entityTypes: ["ticket"],
        domains: ["customer-support"],
        capabilities: ["ticket-triage"],
      },
    });

    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.record.version).toBe(3);
    expect(second.record.schema.entityTypes).toContain("ticket");
    expect(second.record.schema.domains).toContain("customer-support");
    expect(second.record.schema.capabilities).toEqual(["crm-sync", "ticket-triage"]);
  });

  it("retains namespace ownership and attributes across cold calls without versioning replay metadata", async () => {
    const store = openSchemaDb();
    const db = store as unknown as D1Database;
    const times = ["2026-11-27T02:00:00Z", "2026-11-27T03:00:00Z", "2026-11-27T04:00:00Z"];
    await ensureInitialBaseSchemaVersion(db, scope, () => "2026-11-27T01:00:00Z");
    const propagation = {
      connectorId: "cloudflare",
      entityTypes: ["asset"],
      domains: ["engineering"],
      attributes: { versionedMapping: true, bindingPolicy: { mode: "metadata" } },
      rawPayloadId: "observation-one",
    };
    const first = await propagateAndPersistSchemaVersion(db, { ...scope, propagation }, () => times[0]);
    const replay = await propagateAndPersistSchemaVersion(db, {
      ...scope,
      propagation: { ...propagation, rawPayloadId: "replayed-observation" },
    }, () => times[1]);
    expect(first.ok && first.record.version).toBe(2);
    expect(replay.ok && replay.idempotent && replay.record.version).toBe(2);
    expect(replay.adaptiveState).toEqual(first.adaptiveState);
    expect(store.rows).toHaveLength(2);

    const changed = await propagateAndPersistSchemaVersion(db, {
      ...scope,
      propagation: { connectorId: "cloudflare", attributes: { versionedMapping: false } },
    }, () => times[2]);
    expect(changed.ok && changed.record.version).toBe(3);
    expect(changed.adaptiveState?.extensions.cloudflare.attributes).toEqual({
      versionedMapping: false, bindingPolicy: { mode: "metadata" },
    });
    expect(changed.adaptiveState?.schemaVersion).toBe("1.0.2");
    expect((await getCurrentSchemaVersion(db, scope.tenantId, scope.workspaceId))?.version).toBe(3);
    expect((await getCurrentSchemaVersion(db, scope.tenantId, "foreign"))).toBeNull();
    const collision = await propagateAndPersistSchemaVersion(db, {
      ...scope, propagation: { connectorId: "foreign", namespace: "cloudflare" },
    });
    expect(collision.ok).toBe(false);
    expect(store.rows).toHaveLength(3);
  });

  it("keeps both additions and does not duplicate a concurrent retry", async () => {
    const store = openSchemaDb();
    const db = store as unknown as D1Database;
    const cloudflare = { ...scope, propagation: { connectorId: "cloudflare", entityTypes: ["asset"] } };
    const bitbucket = { ...scope, propagation: { connectorId: "bitbucket", entityTypes: ["repository"] } };
    const attempts = await Promise.all([
      propagateAndPersistSchemaVersion(db, cloudflare),
      propagateAndPersistSchemaVersion(db, bitbucket),
      propagateAndPersistSchemaVersion(db, cloudflare),
    ]);
    expect(attempts.every((result) => result.ok)).toBe(true);
    const readback = await getCurrentSchemaVersion(db, scope.tenantId, scope.workspaceId);
    expect(readback?.schema.entityTypes).toEqual(expect.arrayContaining(["account", "asset", "repository"]));
    expect(store.rows).toHaveLength(3); // Base plus two meaningful additions.
    expect((await propagateAndPersistSchemaVersion(db, bitbucket)).adaptiveState?.activeNamespaces).toEqual(["bitbucket", "cloudflare"]);
  });

  it("lets a joining organization member inherit the evolved schema without resetting to Base v1", async () => {
    const db = openSchemaDb() as unknown as D1Database;

    const initial = await ensureInitialBaseSchemaVersion(db, {
      tenantId: "tenant_acme",
      workspaceId: "ws_main",
      actorId: "actor_founder",
    });
    expect(initial.ok).toBe(true);
    if (!initial.ok) return;
    expect(initial.record.version).toBe(1);

    const evolved = await propagateAndPersistSchemaVersion(db, {
      tenantId: "tenant_acme",
      workspaceId: "ws_main",
      actorId: "actor_founder",
      propagation: {
        connectorId: "hubspot",
        entityTypes: ["deal", "subscription"],
        domains: ["customer-success", "sales"],
        capabilities: ["crm-deal-read"],
      },
    });
    expect(evolved.ok).toBe(true);
    if (!evolved.ok) return;
    expect(evolved.record.version).toBe(2);

    const joined = await ensureInitialBaseSchemaVersion(db, {
      tenantId: "tenant_acme",
      workspaceId: "ws_main",
      actorId: "actor_joining_member",
    });
    expect(joined.ok).toBe(true);
    if (!joined.ok) return;
    expect(joined.idempotent).toBe(true);
    expect(joined.record.version).toBe(2);
    expect(joined.record.schema.entityTypes).toEqual(
      expect.arrayContaining(["account", "deal", "subscription"])
    );
    expect(joined.record.schema.domains).toEqual(
      expect.arrayContaining(["personal", "customer-success", "sales"])
    );
    expect(joined.record.schema.capabilities).toEqual(["crm-deal-read"]);
  });
});
