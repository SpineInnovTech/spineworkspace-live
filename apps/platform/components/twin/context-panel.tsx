"use client";

import { FileSearch, HelpCircle } from "lucide-react";

import { SourceBanner } from "@/components/twin/source-banner";
import type { TwinClientOptions } from "@/lib/twin/surface-client";
import type { TwinFreshness } from "@/lib/twin/surface-contract";
import { useTwinContext } from "@/lib/twin/use-twin-surface";

const FRESHNESS: Record<TwinFreshness, string> = {
  fresh: "Fresh",
  stale: "Stale",
  unknown: "Age unknown",
};

const UNKNOWN_REASON = {
  inaccessible: "Not accessible to you",
  unavailable: "Source unavailable",
  stale: "Too old to rely on",
  conflicting: "Sources disagree",
  not_found: "Not found",
} as const;

export function ContextPanel({
  entityRef,
  client,
}: {
  entityRef: string | null;
  client?: TwinClientOptions;
}) {
  const { data, isLoading, error } = useTwinContext(entityRef, client);
  const context = data?.data;

  return (
    <aside aria-label="Context and evidence" className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <FileSearch className="size-4 text-primary" aria-hidden /> Context and evidence
      </h2>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          Context could not be loaded.
        </p>
      ) : null}
      <SourceBanner sources={data?.sources} traceId={data?.traceId} />

      {isLoading ? <p className="text-xs text-muted-foreground">Assembling context...</p> : null}

      {context ? (
        <>
          {context.partial ? (
            <p className="rounded-md border border-border bg-muted px-3 py-2 text-xs">
              Partial context. The Twin answers only from what is listed here.
            </p>
          ) : null}

          {context.constraints.length > 0 ? (
            <section aria-label="Constraints">
              <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Constraints
              </h3>
              <ul className="flex flex-col gap-1 text-xs">
                {context.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          ) : null}

          <section aria-label="Evidence">
            <h3 className="mb-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Evidence ({context.anchors.length})
            </h3>
            {context.anchors.length === 0 ? (
              <p className="text-xs text-muted-foreground">No evidence was assembled for this request.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {context.anchors.map((a) => (
                  <li key={a.id} className="rounded-md border border-border bg-card p-2 text-xs">
                    <p className="font-medium">{a.title}</p>
                    {a.excerpt ? <p className="mt-0.5 text-muted-foreground">{a.excerpt}</p> : null}
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-[10px] text-muted-foreground">
                      <span>{a.sourceRef}</span>
                      <span>{FRESHNESS[a.freshness]}</span>
                      {a.asOf ? <time dateTime={a.asOf}>{new Date(a.asOf).toLocaleString()}</time> : null}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {context.unknowns.length > 0 ? (
            <section aria-label="Unknowns">
              <h3 className="mb-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <HelpCircle className="size-3" aria-hidden /> Unknown
              </h3>
              <ul className="flex flex-col gap-1 text-xs">
                {context.unknowns.map((u) => (
                  <li key={`${u.sourceRef}-${u.reason}`} className="rounded-md border border-border p-2">
                    <span className="font-mono text-[10px] text-muted-foreground">{u.sourceRef}</span>
                    <br />
                    {UNKNOWN_REASON[u.reason]}. Affects {u.affects === "both" ? "answers and actions" : u.affects === "answer" ? "answers" : "actions"}.
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </aside>
  );
}
