"use client";

/**
 * Memory-surface hook — the shared read binding for workbench surfaces that
 * render personal or organizational memory entries.
 *
 * Reads go through the session BFF and Gateway's scoped semantic memory
 * facade. Denials (401/403) are distinguished from outages via the HTTP
 * status carried by `SpineNetworkError`, so a surface never renders a
 * permission failure as a fake empty list.
 *
 * `mapEntry` narrows each entry at the boundary: malformed entries are
 * skipped (return null), never cast into the UI shape.
 */

import { useMemoryRead } from "./hooks";
import { SpineNetworkError } from "./client";

export interface MemorySurfaceEntry {
  id: string;
  key: string;
  value: unknown;
  category?: string;
  timestamp: string;
  source?: string;
}

export function useMemorySurface<T>(
  scope: "user" | "team" | "org",
  category: string,
  mapEntry: (entry: MemorySurfaceEntry) => T | null
) {
  const { data, error } = useMemoryRead({ scope, category }, { revalidate: false });

  const entries: MemorySurfaceEntry[] = Array.isArray(data.memory.entries)
    ? (data.memory.entries as MemorySurfaceEntry[])
    : [];
  const items: T[] = [];
  for (const entry of entries) {
    const mapped = entry ? mapEntry(entry) : null;
    if (mapped !== null) items.push(mapped);
  }

  const denied = error instanceof SpineNetworkError && (error.status === 401 || error.status === 403);
  const unavailable = Boolean(error) && !denied;

  return { items, denied, unavailable, error };
}

/** Shared error state for memory-bound surfaces. Rendered instead of the
 * list whenever the read is denied or the plane is unreachable. */
export function MemorySurfaceState({
  denied,
  deniedMessage,
  unavailableMessage,
  label,
}: {
  denied: boolean;
  deniedMessage: string;
  unavailableMessage: string;
  label: string;
}) {
  return (
    <div
      role="status"
      aria-label={denied ? "Access denied" : `${label} unavailable`}
      className="m-4 rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground"
    >
      {denied ? deniedMessage : unavailableMessage}
    </div>
  );
}
