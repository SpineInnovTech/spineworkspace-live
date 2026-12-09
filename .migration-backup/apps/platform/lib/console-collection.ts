/**
 * Reads a named collection out of an untyped Gateway payload.
 *
 * The Console renders rows only from keys it recognises; anything else is reported as a shape, never displayed as data.
 * Keeping this pure means both the Marketplace and Plugin screens share one parser and one test.
 */

export interface CollectionRow {
  id: string;
  cells: string[];
}

// Stable identity first: a row keyed by its display title collides the moment two entries share a name.
const TITLE_KEYS = ["id", "name", "title", "label"] as const;

export function readCollection(
  payload: unknown,
  keys: readonly string[]
): { rows: CollectionRow[]; shape: string } {
  const record =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;

  const list = Array.isArray(payload)
    ? payload
    : keys.map((key) => record?.[key]).find((value) => Array.isArray(value));

  if (!Array.isArray(list)) {
    const shape = record
      ? Object.keys(record).slice(0, 6).join(", ") || "empty object"
      : payload === null
        ? "null"
        : typeof payload;
    return { rows: [], shape };
  }

  const rows = list.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Record<string, unknown>;
    const id = TITLE_KEYS.map((key) => item[key]).find((value) => typeof value === "string");
    if (typeof id !== "string") return [];
    const cells = Object.keys(item)
      .filter(
        (key) =>
          key !== "id" &&
          (typeof item[key] === "string" || typeof item[key] === "number") &&
          String(item[key]).length <= 120
      )
      .slice(0, 3)
      .map((key) => String(item[key]));
    return [{ id, cells }];
  });

  return {
    rows,
    shape: Array.isArray(payload)
      ? "array"
      : (keys.find((key) => Array.isArray(record?.[key])) ?? "object"),
  };
}
