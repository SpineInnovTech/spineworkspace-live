"use client";

import { useEffect, useMemo, useState } from "react";

import { traceHeaders } from "@/lib/trace";
import { onboardingStepMeta } from "@/lib/onboarding/steps";
import type { CatalogConnector, CatalogResponse } from "./connector-catalog-types";

/**
 * Discover — read-only review of what the connected reality contains.
 *
 * Entity types come from the governed catalog's `supportedEntities` for the
 * connectors the tenant actually connected. Materialization into the Business
 * Context Spine happens during the first pipeline sync (Flow A/B) — this step
 * confirms scope, it does not write anything.
 */

interface DiscoverStepProps {
  connectedIds: string[];
  onComplete: () => void;
  onError: (message: string | null) => void;
}

export function DiscoverStep({ connectedIds, onComplete, onError }: DiscoverStepProps) {
  const meta = onboardingStepMeta("discover");
  const [connectors, setConnectors] = useState<CatalogConnector[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/onboarding/connectors", { headers: traceHeaders("GET") })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: CatalogResponse | null) => {
        if (!cancelled) setConnectors(payload?.connectors ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          onError("Could not refresh discovery data.");
          setConnectors([]);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [onError]);

  const connected = useMemo(
    () => (connectors ?? []).filter((c) => connectedIds.includes(c.id) || c.status === "connected"),
    [connectors, connectedIds]
  );

  const entityTypes = useMemo(() => {
    const set = new Set<string>();
    for (const connector of connected) {
      for (const entity of connector.supportedEntities ?? []) set.add(entity);
    }
    return [...set].sort();
  }, [connected]);

  const totals = useMemo(() => {
    const byConnector = connected.map((c) => ({
      id: c.id,
      name: c.name,
      entities: c.supportedEntities?.length ?? 0,
      status: c.status,
    }));
    return byConnector;
  }, [connected]);

  if (isLoading) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">Reviewing your sources…</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      {connected.length === 0 ? (
        <div className="rounded-lg border border-border bg-secondary/50 px-4 py-4">
          <p className="text-sm text-muted-foreground">
            No sources are connected yet. Discovery will be empty until you connect one — the
            Workbench will show an honest empty state, never placeholder data.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            {totals.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
              >
                <span className="text-sm font-medium text-foreground">{row.name}</span>
                <span className="text-xs text-muted-foreground">
                  {row.entities} entity type{row.entities === 1 ? "" : "s"} · {row.status}
                </span>
              </div>
            ))}
          </div>

          {entityTypes.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Discovered entity types
              </p>
              <div className="flex flex-wrap gap-2">
                {entityTypes.map((entity) => (
                  <span
                    key={entity}
                    className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-foreground"
                  >
                    {entity}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                These types enter the Business Context Spine during the first sync, through the
                governed pipeline — never by direct write from this page.
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            onError(null);
            onComplete();
          }}
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow"
        >
          Confirm and continue
        </button>
      </div>
    </div>
  );
}
