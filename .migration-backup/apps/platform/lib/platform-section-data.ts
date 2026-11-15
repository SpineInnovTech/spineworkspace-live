import type { PlatformSectionCopy, PlatformSectionSource } from "./platform-sections";

export type PlatformSectionData = {
  state: "loading" | "ready" | "catalog" | "empty" | "denied" | "unavailable" | "unbound";
  rows: { id: string; title: string; detail: string }[];
  notice: string;
};

type BoundSource = Exclude<PlatformSectionSource, "unbound">;

const SOURCE_PATH: Record<BoundSource, string> = {
  discovery: "/api/v1/workspace/discovery",
  "mcp-catalog": "/api/v1/connectors/mcp-pool",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function rowsFromBody(source: BoundSource, body: unknown): PlatformSectionData["rows"] {
  const record = asRecord(body);
  const items = source === "discovery" ? record?.navigation : record?.servers;
  if (!Array.isArray(items)) throw new Error("Unexpected source response");

  return items.flatMap((item, index) => {
    const row = asRecord(item);
    if (!row) return [];
    const id = text(row.id, "");
    const title = source === "discovery" ? text(row.label, "") : text(row.name, id);
    if (!id || !title) return [];
    return [
      {
        id: `${id}-${index}`,
        title,
        detail:
          source === "discovery"
            ? row.enabled === false
              ? "Unavailable for this account"
              : text(row.href, "Available")
            : row.enabled === false
              ? "Disabled in reference catalog"
              : "Listed in reference catalog",
      },
    ];
  });
}

/** Load one section; an obsolete request must never publish into its successor. */
export async function loadPlatformSection(
  section: PlatformSectionCopy | null,
  signal: AbortSignal,
  publish: (data: PlatformSectionData) => void
): Promise<void> {
  if (signal.aborted) return;
  if (!section || section.source === "unbound") {
    publish({ state: "unbound", rows: [], notice: "This view is not connected yet." });
    return;
  }

  const source = section.source;
  const isCatalog = source === "mcp-catalog";
  publish({
    state: "loading",
    rows: [],
    notice: isCatalog ? "Loading the reference catalog." : "Loading workspace sections.",
  });

  try {
    const response = await fetch(SOURCE_PATH[source], {
      credentials: "include",
      cache: "no-store",
      signal,
    });
    if (signal.aborted) return;
    if (response.status === 401 || response.status === 403) {
      publish({
        state: "denied",
        rows: [],
        notice:
          response.status === 401
            ? "Sign in to read this view."
            : "Your account does not have access to this view.",
      });
      return;
    }
    if (!response.ok) throw new Error("Source unavailable");

    const body: unknown = await response.json();
    if (signal.aborted) return;
    const rows = rowsFromBody(source, body);
    publish({
      state: isCatalog ? "catalog" : rows.length > 0 ? "ready" : "empty",
      rows,
      notice: isCatalog
        ? `${rows.length} reference entries. Availability requires a verified connection.`
        : rows.length > 0
          ? `${rows.length} workspace sections returned for your account.`
          : "No workspace sections were returned for your account.",
    });
  } catch {
    if (signal.aborted) return;
    publish({
      state: "unavailable",
      rows: [],
      notice: isCatalog
        ? "The reference catalog is unavailable. Try again later."
        : "Workspace sections could not be loaded. Try again later.",
    });
  }
}
