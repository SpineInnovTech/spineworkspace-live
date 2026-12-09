"use client";

import useSWR from "swr";
import { Banner, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleFactMonoClass, consoleRecordTitleClass } from "./console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import type { DistributionCatalog } from "@/app/api/v1/marketplace/distribution/route";

function parse(value: unknown): DistributionCatalog | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.endpoint !== "string" || !Array.isArray(record.packages)) return null;
  const packages = record.packages.filter(
    (entry): entry is DistributionCatalog["packages"][number] =>
      Boolean(entry && typeof entry === "object" && typeof (entry as { id?: unknown }).id === "string")
  );
  if (packages.length === 0) return null;
  return {
    endpoint: record.endpoint,
    transport: typeof record.transport === "string" ? record.transport : "",
    authorization: typeof record.authorization === "string" ? record.authorization : "",
    packages,
  };
}

async function read([path, scope]: [string, string]): Promise<DistributionCatalog> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "distribution_catalog_unavailable"
    );
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !("data" in body)) throw new Error("distribution_catalog_invalid");
  const data = parse((body as { data?: unknown }).data);
  if (!data) throw new Error("distribution_catalog_invalid");
  return data;
}

/**
 * AI host distribution packages from the public spine-marketplace catalog. A listed package is a
 * discovery record; host verification, installation and consent have separate lifecycles.
 */
export function DistributionPanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/marketplace/distribution", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
  const data = readState.error ? undefined : readState.data;

  return (
    <div className="space-y-4">
      <Banner variant="info" title="Discovery, not verification">
        These packages come from the public spine-marketplace catalog. A listing does not establish host
        approval, installation or authorization; each host has its own lifecycle.
      </Banner>
      {readState.error ? (
        <Banner variant="warning" title="Distribution catalog unavailable">
          The public catalog could not be read. No package state is shown or assumed.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading the distribution catalog…</p>
      ) : null}
      {data ? (
        <Panel
          title="Host packages"
          description={`Shared endpoint ${data.endpoint} · ${data.transport} · ${data.authorization}. Setup artifacts live in the public repository.`}
        >
          <ul className="space-y-2">
            {data.packages.map((entry) => (
              <li
                key={entry.id}
                className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <strong className={consoleRecordTitleClass}>{entry.name}</strong>
                  <StatusPill tone="neutral">{entry.setup}</StatusPill>
                </div>
                <p className="mt-1 text-muted-foreground">
                  {entry.surface}
                  {entry.hostId ? ` · ${entry.hostId}` : ""}
                </p>
                <p className={`mt-1 break-all ${consoleFactMonoClass}`}>{entry.manifest}</p>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
