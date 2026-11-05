"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { Badge } from "@spineworkspace/design-system/components/ui/badge";

import { groupManifestsByKind, type FabricManifestSummary } from "@/lib/fabric-artifact";

export function FabricManifestInventory({ manifests }: { manifests: FabricManifestSummary[] }) {
  const [query, setQuery] = useState("");
  const [activeKind, setActiveKind] = useState<string | null>(null);

  const grouped = useMemo(() => groupManifestsByKind(manifests), [manifests]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return grouped
      .filter((group) => !activeKind || group.kind === activeKind)
      .map((group) => ({
        kind: group.kind,
        entries: needle
          ? group.entries.filter(
              (entry) =>
                entry.id.toLowerCase().includes(needle) ||
                group.kind.toLowerCase().includes(needle) ||
                (entry.owner ?? "").toLowerCase().includes(needle) ||
                (entry.version ?? "").toLowerCase().includes(needle)
            )
          : group.entries,
      }))
      .filter((group) => group.entries.length > 0);
  }, [grouped, query, activeKind]);

  const totalVisible = visible.reduce((sum, group) => sum + group.entries.length, 0);

  return (
    <section
      aria-labelledby="fabric-manifests-heading"
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="fabric-manifests-heading" className="text-sm font-semibold text-foreground">
          Manifest inventory
        </h2>
        <p className="text-xs text-muted-foreground">
          {manifests.length} definitions across {grouped.length} kinds
        </p>
      </div>
      <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
        Every definition the compiler loaded for this lane. Definitions are declarative and versioned
        in Git; this surface reads the compiled result and never edits it.
      </p>

      <div className="mt-3 flex flex-col gap-2">
        <label className="relative block">
          <span className="sr-only">Search manifests by id, kind, owner, or version</span>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by id, kind, owner, or version"
            className="w-full rounded-md border border-border bg-background py-1.5 pl-8 pr-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by kind">
          <button
            type="button"
            onClick={() => setActiveKind(null)}
            aria-pressed={activeKind === null}
            className={
              activeKind === null
                ? "rounded-full border border-primary bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                : "rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted"
            }
          >
            All kinds
          </button>
          {grouped.map((group) => (
            <button
              key={group.kind}
              type="button"
              onClick={() => setActiveKind(group.kind === activeKind ? null : group.kind)}
              aria-pressed={activeKind === group.kind}
              className={
                activeKind === group.kind
                  ? "rounded-full border border-primary bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                  : "rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted"
              }
            >
              {group.kind}
              <span className="ml-1.5 font-mono text-[10px] opacity-70">{group.entries.length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {visible.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
            {manifests.length === 0
              ? "The compiler loaded no manifests for this lane."
              : `No manifests match “${query}”.`}
          </p>
        ) : (
          visible.map((group) => (
            <div key={group.kind}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.kind}
              </h3>
              <ul className="mt-1.5 divide-y divide-border rounded-md border border-border">
                {group.entries.map((entry) => (
                  <li
                    key={`${group.kind}/${entry.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-foreground">{entry.id}</p>
                      {entry.extends?.length ? (
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          extends {entry.extends.join(", ")}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {entry.owner ? (
                        <Badge variant="secondary" className="text-[10px]">
                          {entry.owner}
                        </Badge>
                      ) : null}
                      {entry.version ? (
                        <span className="font-mono text-[11px] text-muted-foreground">
                          v{entry.version}
                        </span>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>

      {query || activeKind ? (
        <p className="mt-3 text-xs text-muted-foreground">
          Showing {totalVisible} of {manifests.length} definitions
        </p>
      ) : null}
    </section>
  );
}
