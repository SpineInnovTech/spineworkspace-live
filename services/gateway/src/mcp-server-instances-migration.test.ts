import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { URL as NodeURL } from "node:url";
import { describe, expect, it } from "vitest";

const discovery = readFileSync(
  new NodeURL("../../../sql-migrations/d1/039_mcp_discovery.sql", import.meta.url),
  "utf8"
);
const instances = readFileSync(
  new NodeURL("../../../sql-migrations/d1/042_mcp_server_instances.sql", import.meta.url),
  "utf8"
);

describe("042 MCP server instances", () => {
  it("preserves registrations and backfills fail-closed instance metadata", () => {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(discovery);
      db.prepare(
        `INSERT INTO tenant_mcp_servers
        (id,tenant_id,name,server_url,status,created_by,created_at,updated_at)
        VALUES(?,?,?,?,?,?,?,?)`
      ).run(
        "server-a",
        "tenant-a",
        "Tools",
        "https://tools.example.com/mcp",
        "active",
        "admin-a",
        "before",
        "before"
      );
      db.exec(instances);
      expect(
        db
          .prepare(
            "SELECT id,owner_scope,transport,authorization_state,instance_version FROM tenant_mcp_servers"
          )
          .get()
      ).toEqual({
        id: "server-a",
        owner_scope: "organization",
        transport: "streamable_http",
        authorization_state: "pending",
        instance_version: 1,
      });
    } finally {
      db.close();
    }
  });

  it("rejects invalid instance authority states", () => {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(discovery);
      db.exec(instances);
      expect(() =>
        db
          .prepare(
            `INSERT INTO tenant_mcp_servers
            (id,tenant_id,name,server_url,status,created_by,created_at,updated_at,authorization_state)
            VALUES('server-a','tenant-a','Tools','https://tools.example.com/mcp','pending_discovery','admin-a','now','now','assumed')`
          )
          .run()
      ).toThrow();
    } finally {
      db.close();
    }
  });

  it.each([
    ["owner scope", "owner_scope='unknown'"],
    ["transport", "transport='websocket'"],
  ])("rejects an invalid %s before it reaches runtime projection", (_label, mutation) => {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(discovery);
      db.exec(instances);
      db.prepare(
        `INSERT INTO tenant_mcp_servers
        (id,tenant_id,name,server_url,status,created_by,created_at,updated_at)
        VALUES(?,?,?,?,?,?,?,?)`
      ).run(
        "server-a",
        "tenant-a",
        "Tools",
        "https://tools.example.com/mcp",
        "active",
        "admin-a",
        "before",
        "before"
      );
      expect(() => db.exec(`UPDATE tenant_mcp_servers SET ${mutation}`)).toThrow();
    } finally {
      db.close();
    }
  });
});
