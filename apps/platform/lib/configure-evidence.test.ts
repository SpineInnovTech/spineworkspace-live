import { describe, expect, it } from "vitest";
import contract from "../../../services/gateway/src/platform-contract.json";
import { readRouteCatalogue, readWorkspaceSchema } from "./configure-evidence";

const scope = { tenantId: "tenant-a", workspaceId: "workspace-a" };
const record = {
  ...scope,
  schemaId: "schema-a",
  version: 2,
  contentHash: "a".repeat(64),
  status: "validated",
  schema: { entityTypes: ["account"], domains: ["customer-success"], capabilities: [] },
  validation: { valid: true, issues: [] },
  appliedBy: "actor-a",
  createdAt: "2026-11-09T09:00:00.000Z",
};
const catalogue = {
  contractVersion: contract.contractVersion,
  operationCount: contract.operations.length,
  totalOperationCount: contract.operations.length,
  operations: contract.operations,
};

describe("Configure owner evidence", () => {
  it("reads the scoped current schema and excludes unrequested owner fields", () => {
    expect(
      readWorkspaceSchema({ record: { ...record, privateNotes: "never project" } }, scope)
    ).toEqual({ state: "present", record });
  });
  it.each([
    { tenantId: "other" },
    { workspaceId: "other" },
    { status: "active" },
    { contentHash: "invalid" },
    { version: 0 },
    { createdAt: "not a date" },
    { validation: { valid: false, issues: [] } },
  ])("rejects mismatched or unverified schema records: %j", (change) => {
    expect(readWorkspaceSchema({ record: { ...record, ...change } }, scope)).toBeNull();
  });
  it("does not treat missing or malformed schema records as an empty configuration", () => {
    expect(readWorkspaceSchema({}, scope)).toBeNull();
    expect(
      readWorkspaceSchema({ record: { ...record, schema: { entityTypes: "account" } } }, scope)
    ).toBeNull();
  });
  it("reads the actual published catalogue and strips internal evidence and arbitrary data", () => {
    const result = readRouteCatalogue(catalogue);
    expect(result?.operations).toHaveLength(contract.operations.length);
    expect(result?.operations.find((row) => row.id === "session_entry")).toMatchObject({
      method: "GET",
      path: "/api/v1/entry",
      authentication: "bearer",
      tenantScoped: true,
      sdk: "session.entry",
    });
    expect(JSON.stringify(result)).not.toContain('"handler"');
    expect(JSON.stringify(result)).not.toContain('"stateWriter"');
  });
  it("rejects invalid counts, duplicate operations and malformed route contracts", () => {
    expect(readRouteCatalogue({ ...catalogue, operationCount: 0 })).toBeNull();
    expect(readRouteCatalogue({ ...catalogue, totalOperationCount: 0 })).toBeNull();
    expect(
      readRouteCatalogue({
        ...catalogue,
        operations: [contract.operations[0], contract.operations[0]],
        operationCount: 2,
      })
    ).toBeNull();
    expect(
      readRouteCatalogue({
        ...catalogue,
        operations: [
          { ...contract.operations[0], access: { authentication: "bearer", tenantScoped: "yes" } },
        ],
        operationCount: 1,
      })
    ).toBeNull();
  });
  it("accepts an explicitly empty published catalogue", () => {
    expect(
      readRouteCatalogue({
        contractVersion: "fixture.v1",
        operationCount: 0,
        totalOperationCount: 0,
        operations: [],
      })
    ).toEqual({ contractVersion: "fixture.v1", totalOperationCount: 0, operations: [] });
  });
});
