"use client";

import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import { consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

export interface HubSpotWorkReference {
  grantId: string;
  workId: string;
  planId: string;
}

interface Readback {
  work: { id: string; title: string; state: string };
  companyId: string;
  planId: string;
  state: string;
  receipt: { id: string } | null;
  continuityRunId: string | null;
}

async function readWork(reference: HubSpotWorkReference, scope: string): Promise<Readback> {
  const query = new URLSearchParams({ workId: reference.workId, planId: reference.planId });
  const response = await fetch(
    `/api/v1/integration-manager/hubspot-company-grants/${reference.grantId}/resume?${query}`,
    { cache: "no-store", headers: { [BOARD_SCOPE_HEADER]: scope } }
  );
  if (!response.ok) {
    const denied = [401, 403, 404].includes(response.status);
    throw new Error(denied ? "This Work is unavailable to your current session." : "Work readback is unavailable. Try refreshing it.");
  }
  const data = (await response.json()) as Partial<Readback> | null;
  if (data?.work?.id !== reference.workId || data.planId !== reference.planId ||
      typeof data.work.title !== "string" || typeof data.work.state !== "string" ||
      typeof data.companyId !== "string" || typeof data.state !== "string" ||
      (data.receipt !== null && typeof data.receipt?.id !== "string") ||
      (data.continuityRunId !== null && typeof data.continuityRunId !== "string")) {
    throw new Error("The Work owner returned an incomplete readback.");
  }
  return data as Readback;
}

export function HubSpotWorkReadback({ reference, scope }: { reference: HubSpotWorkReference; scope: string }) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(
    ["twin-hubspot-work", scope, reference.grantId, reference.workId, reference.planId],
    () => readWork(reference, scope),
    { shouldRetryOnError: false }
  );

  return (
    <Panel title="Resume HubSpot Work" description="Read the saved Work, its plan and the latest reconciliation receipt.">
      {isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Loading Work readback…</p> : null}
      {error ? <Banner variant="warning" title="Work readback unavailable">{error.message}</Banner> : null}
      {data && !error ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`min-w-0 break-words ${consoleRecordTitleClass}`}>{data.work.title}</h3>
            <PlatformBadge variant={data.state === "reconciled" ? "success" : "neutral"}>
              {data.state.replaceAll("_", " ")}
            </PlatformBadge>
          </div>
          <dl className="grid gap-3 text-sm leading-6 sm:grid-cols-2">
            <div><dt className={consoleFieldLabelClass}>Work ID</dt><dd className="mt-1 break-all font-mono text-sm leading-6">{data.work.id}</dd></div>
            <div><dt className={consoleFieldLabelClass}>HubSpot company</dt><dd className="mt-1 break-all font-mono text-sm leading-6">{data.companyId}</dd></div>
            <div><dt className={consoleFieldLabelClass}>Plan</dt><dd className="mt-1 break-all font-mono text-sm leading-6">{data.planId}</dd></div>
            <div><dt className={consoleFieldLabelClass}>Receipt</dt><dd className="mt-1 break-all font-mono text-sm leading-6">{data.receipt?.id ?? "Awaiting receipt"}</dd></div>
            <div><dt className={consoleFieldLabelClass}>Continuity run</dt><dd className="mt-1 break-all font-mono text-sm leading-6">{data.continuityRunId ?? "Awaiting continuity evidence"}</dd></div>
          </dl>
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" size="sm" disabled={isValidating} onClick={() => void mutate().catch(() => null)}>
          Refresh readback
        </Button>
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/integrate">Open Integration Manager</Link>
        </Button>
      </div>
    </Panel>
  );
}
