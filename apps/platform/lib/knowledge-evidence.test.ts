import { expect, it } from "vitest";
import { readKnowledgeSearch } from "./knowledge-evidence";

const row = {
  chunkId: "chunk-a",
  content: "Fixture renewal evidence",
  sourceType: "file",
  sourceName: "Fixture note",
  tenant_id: "private",
  metadata: { private: true },
};
const response = { success: true, data: { query: "renewal", totalResults: 1, results: [row] } };
it("projects only supported search evidence fields", () => {
  expect(readKnowledgeSearch(response, "renewal")).toEqual({
    query: "renewal",
    total: 1,
    results: [
      {
        id: "chunk-a",
        content: row.content,
        sourceType: "file",
        sourceName: "Fixture note",
        entityType: null,
        entityId: null,
        governanceState: null,
      },
    ],
  });
});
it("recognizes a confirmed empty result", () => {
  expect(
    readKnowledgeSearch(
      { success: true, data: { query: "renewal", totalResults: 0, results: [] } },
      "renewal"
    )
  ).toEqual({ query: "renewal", total: 0, results: [] });
});
it.each([
  null,
  { ...response, success: false },
  { ...response, data: { ...response.data, query: "different" } },
  { ...response, data: { ...response.data, totalResults: 0 } },
  { ...response, data: { ...response.data, results: [row, row], totalResults: 2 } },
  { ...response, data: { ...response.data, results: [{ ...row, content: 3 }] } },
])("withholds malformed or mismatched evidence", (value) => {
  expect(readKnowledgeSearch(value, "renewal")).toBeNull();
});
