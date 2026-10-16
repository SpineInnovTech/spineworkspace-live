import { describe, it, expect, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createSpineMcpServer, type SpineMcpActor } from "./spine-mcp-server";

function makeActor(overrides: Partial<SpineMcpActor> = {}): SpineMcpActor {
  return {
    tenant_id: "tenant-cz",
    user_id: "user-1",
    email: "founder@spineworkspace.com",
    role: "owner",
    tier: "enterprise",
    connected_sources: ["hubspot", "salesforce"],
    _authenticated: true,
    ...overrides,
  };
}

function makeMockDb(rows: any[] = []) {
  return {
    prepare: vi.fn((query: string) => ({
      bind: vi.fn((..._args: any[]) => ({
        first: vi.fn(async () => {
          if (query.includes("tenant_spine_config")) {
            return {
              allowed_entity_types: JSON.stringify(["account", "contact"]),
              connected_connectors: JSON.stringify(["hubspot", "salesforce"]),
              subscription_tier: "enterprise",
            };
          }
          if (query.includes("COUNT(*)")) {
            return { c: rows.length };
          }
          return rows[0] || null;
        }),
        all: vi.fn(async () => ({
          results: rows,
        })),
        run: vi.fn(async () => ({ success: true })),
      })),
    })),
  } as any;
}

async function callTool(server: ReturnType<typeof createSpineMcpServer>, name: string, args: any) {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test-client", version: "1.0.0" });
  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
  try {
    return (await client.callTool({ name, arguments: args })) as any;
  } finally {
    await client.close();
  }
}

describe("Spine MCP Server — Operational Entity Queries (D1 spine_entities)", () => {
  it("queries spine_entities with tenant isolation, type filtering and envelope validation", async () => {
    const mockEntities = [
      {
        id: "ent-1",
        name: "Acme Corp",
        entity_type: "account",
        status: "active",
        payload: JSON.stringify({ arr: 120000, tier: "tier_1" }),
        updated_at: "2026-10-16T10:00:00Z",
      },
    ];
    const db = makeMockDb(mockEntities);
    const env = {
      CACHE_DB: db,
      SPINE_ENCRYPTION_KEY: "test-key-32-bytes-long-super-secret",
    } as any;

    const actor = makeActor();
    const server = createSpineMcpServer(actor, env);

    const res = await callTool(server, "spine.query", {
      tenant_id: "tenant-cz",
      entity_type: "account",
      purpose: "test query context",
      correlation_id: "corr-123",
    });

    expect(res.isError).toBeFalsy();
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.count).toBe(1);
    expect(parsed.entities[0].name).toBe("Acme Corp");
    expect(parsed.entities[0].id).toBe("ent-1");
  });

  it("retrieves entity state via spine.get", async () => {
    const mockEntity = {
      id: "ent-1",
      name: "Acme Corp",
      entity_type: "account",
      status: "active",
      payload: JSON.stringify({ arr: 120000 }),
      updated_at: "2026-10-16T10:00:00Z",
    };
    const db = makeMockDb([mockEntity]);
    const env = {
      CACHE_DB: db,
      SPINE_ENCRYPTION_KEY: "test-key-32-bytes-long-super-secret",
    } as any;

    const actor = makeActor();
    const server = createSpineMcpServer(actor, env);

    const res = await callTool(server, "spine.get", {
      tenant_id: "tenant-cz",
      source: "hubspot",
      source_id: "ent-1",
      purpose: "test readback",
      correlation_id: "corr-456",
    });

    expect(res.isError).toBeFalsy();
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.found).toBe(true);
    expect(parsed.entity.name).toBe("Acme Corp");
  });

  it("returns total entity summary via spine.summary", async () => {
    const db = makeMockDb([{}, {}]);
    const env = {
      CACHE_DB: db,
      SPINE_ENCRYPTION_KEY: "test-key-32-bytes-long-super-secret",
    } as any;

    const actor = makeActor();
    const server = createSpineMcpServer(actor, env);

    const res = await callTool(server, "spine.summary", {
      tenant_id: "tenant-cz",
      purpose: "test summary",
      correlation_id: "corr-789",
    });

    expect(res.isError).toBeFalsy();
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.total_entities).toBe(2);
    expect(parsed.allowed_entity_types).toEqual(["account", "contact"]);
  });

  it("fails closed when actor._authenticated is false", async () => {
    const db = makeMockDb([]);
    const env = {
      CACHE_DB: db,
      SPINE_ENCRYPTION_KEY: "test-key-32-bytes-long-super-secret",
    } as any;

    const unauthActor = makeActor({ _authenticated: false });
    const server = createSpineMcpServer(unauthActor, env);

    const res = await callTool(server, "spine.summary", {
      tenant_id: "tenant-cz",
      purpose: "test unauth rejection",
      correlation_id: "corr-unauth",
    });

    expect(res.isError).toBe(true);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.error).toContain("Forbidden: unauthenticated actor");
  });

  it("fails closed when tenant ID mismatches actor tenant", async () => {
    const db = makeMockDb([]);
    const env = {
      CACHE_DB: db,
      SPINE_ENCRYPTION_KEY: "test-key-32-bytes-long-super-secret",
    } as any;

    const actor = makeActor({ tenant_id: "tenant-cz" });
    const server = createSpineMcpServer(actor, env);

    const res = await callTool(server, "spine.summary", {
      tenant_id: "foreign-tenant",
      purpose: "test cross tenant",
      correlation_id: "corr-cross",
    });

    expect(res.isError).toBe(true);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.error).toContain("Forbidden: tenant ID mismatch");
  });
});
