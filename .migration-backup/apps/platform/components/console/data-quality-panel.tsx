"use client";

import useSWR from "swr";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";
import { parseDataQualityEvidence, type DataQualityEvidence } from "@spineworkspace/contracts";
import { consoleFactMonoClass } from "./console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

async function read([path, scope]: [string, string]): Promise<DataQualityEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "data_quality_unavailable"
    );
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    (body as { scope?: unknown }).scope !== scope ||
    !("data" in body)
  )
    throw new Error("data_quality_scope_unavailable");
  const data = parseDataQualityEvidence((body as { data?: unknown }).data, {
    tenantId: JSON.parse(decodeURIComponent(scope))[0],
    workspaceId: JSON.parse(decodeURIComponent(scope))[1],
    principalId: JSON.parse(decodeURIComponent(scope))[2],
  });
  if (!data) throw new Error("data_quality_invalid");
  return data;
}

const METRICS: { key: keyof DataQualityEvidence["totals"]; label: string; description: string }[] = [
  { key: "currentEntities", label: "Current entities", description: "Admitted canonical records with no retirement." },
  { key: "retiredEntities", label: "Retired entities", description: "Canonical records whose admitted version was retired." },
  { key: "intakeEvents", label: "Intake receipts", description: "Recorded canonical intake events for this workspace." },
  { key: "evolvedEntities", label: "Evolved entities", description: "Current records at version 2 or later." },
  { key: "entitiesWithoutRelationships", label: "Without relationships", description: "Current records with no recorded relationship in this tenant." },
];

/** Canonical data quality for this workspace: raw owner counts, never estimates. */
export function DataQualityPanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/data-quality", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
  const data = readState.error ? undefined : readState.data;

  return (
    <div className="space-y-4">
      {readState.error ? (
        <Banner variant="warning" title="Data quality unavailable">
          The canonical owner could not be read for this workspace. No count is shown or assumed.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading canonical data quality…</p>
      ) : null}
      {data ? (
        <Panel
          title="Canonical data quality"
          description={`Computed from canonical intake receipts for this exact workspace; checked ${new Date(data.observedAt).toLocaleString("en-US")}.`}
        >
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {METRICS.map((metric) => (
              <div key={metric.key} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm">
                <dt className="font-medium">{metric.label}</dt>
                <dd className={`mt-1 ${consoleFactMonoClass}`}>{data.totals[metric.key].toLocaleString("en-US")}</dd>
                <dd className="mt-1 text-muted-foreground">{metric.description}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Latest intake receipt:{" "}
            {data.latestIntakeAt ? new Date(data.latestIntakeAt).toLocaleString("en-US") : "none recorded"}
          </p>
        </Panel>
      ) : null}
    </div>
  );
}
