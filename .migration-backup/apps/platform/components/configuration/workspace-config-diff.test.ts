import { describe, expect, it } from "vitest";
import { compareWorkspaceDocuments } from "./workspace-config-diff";

describe("workspace configuration comparison", () => {
  it("compares nested fields without conflating dotted field names", () => {
    expect(compareWorkspaceDocuments(
      { workspace: { name: "Before" }, "workspace.name": true },
      { workspace: { name: "After" }, "workspace.name": false },
    )).toEqual([
      { path: "workspace.name", before: '"Before"', after: '"After"' },
      { path: '["workspace.name"]', before: "true", after: "false" },
    ]);
  });

  it("ignores object key order and preserves list ordering", () => {
    expect(compareWorkspaceDocuments(
      { list: [{ a: true, b: false }], references: ["a", "b"] },
      { list: [{ b: false, a: true }], references: ["b", "a"] },
    )).toEqual([{ path: "references", before: '["a","b"]', after: '["b","a"]' }]);
  });

  it("distinguishes a missing value from an explicit null", () => {
    expect(compareWorkspaceDocuments({}, { retention: null })).toEqual([
      { path: "retention", before: undefined, after: "null" },
    ]);
  });
});
