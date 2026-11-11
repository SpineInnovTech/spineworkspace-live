import { object } from "@/lib/console-evidence";

export interface KnowledgeMatch {
  id: string;
  content: string;
  sourceType: string;
  sourceName: string | null;
  entityType: string | null;
  entityId: string | null;
  governanceState: string | null;
}
export interface KnowledgeSearchEvidence {
  query: string;
  total: number;
  results: KnowledgeMatch[];
}

const optionalText = (value: unknown): string | null =>
  typeof value === "string" && value.length <= 1000 ? value : null;

/** Search hits are authorized retrieval context, never canonical facts or grants. */
export function readKnowledgeSearch(value: unknown, query: string): KnowledgeSearchEvidence | null {
  const envelope = object(value);
  const data = object(envelope?.data);
  if (
    envelope?.success !== true ||
    !data ||
    data.query !== query ||
    !Array.isArray(data.results) ||
    data.results.length > 100 ||
    typeof data.totalResults !== "number" ||
    !Number.isSafeInteger(data.totalResults) ||
    data.totalResults < data.results.length
  )
    return null;
  const results: KnowledgeMatch[] = [];
  const ids = new Set<string>();
  for (const value of data.results) {
    const row = object(value);
    if (
      !row ||
      typeof row.chunkId !== "string" ||
      !row.chunkId ||
      row.chunkId.length > 240 ||
      ids.has(row.chunkId) ||
      typeof row.content !== "string" ||
      row.content.length > 100_000 ||
      typeof row.sourceType !== "string" ||
      !row.sourceType ||
      row.sourceType.length > 100
    )
      return null;
    ids.add(row.chunkId);
    results.push({
      id: row.chunkId,
      content: row.content,
      sourceType: row.sourceType,
      sourceName: optionalText(row.sourceName),
      entityType: optionalText(row.entityType),
      entityId: optionalText(row.entityId),
      governanceState: optionalText(row.governanceState),
    });
  }
  return { query, total: data.totalResults, results };
}
