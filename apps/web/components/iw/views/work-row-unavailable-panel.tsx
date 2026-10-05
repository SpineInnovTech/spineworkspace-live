"use client";

import type { WorkRowDisposition } from "@/components/iw/config/work-row-runtime-dispositions";
import { workRowUnavailableMessage } from "@/components/iw/config/work-row-runtime-dispositions";

export function WorkRowUnavailablePanel({
  label,
  domainId,
  viewId,
  disposition,
}: {
  label: string;
  domainId: string;
  viewId: string;
  disposition: WorkRowDisposition;
}) {
  const message = workRowUnavailableMessage(disposition, label);

  return (
    <section
      role="status"
      aria-label="Work view unavailable"
      className="p-6"
      data-testid="work-row-unavailable"
      data-disposition={disposition.kind}
    >
      <p className="text-sm font-medium text-foreground">{label}</p>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {domainId}/{viewId}
      </p>
      {disposition.kind === "awaiting-implementation" ? (
        <p className="mt-3 text-xs text-muted-foreground">
          This module is listed in Work inventory but has no authorized runtime binding yet. A generic
          dashboard is not shown in its place.
        </p>
      ) : null}
    </section>
  );
}
