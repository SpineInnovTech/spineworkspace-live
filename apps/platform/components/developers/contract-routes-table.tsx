"use client";

import Link from "next/link";
import {
  Button,
  DataTable,
  PlatformBadge,
  SourceStamp,
  StateSurface,
  type DataTableColumn,
  type OperationalState,
} from "@spineworkspace/design-system/primitives";
import type { PublishedContract, PublishedRoute } from "@/lib/server/console/intelligence";

const authTone = { public: "neutral", tenant: "success", service: "machine" } as const;

const columns: Array<DataTableColumn<PublishedRoute>> = [
  { key: "method", header: "Method", width: "84px", mono: true },
  { key: "path", header: "Path", mono: true },
  { key: "tag", header: "Tag", width: "130px", render: (r) => <PlatformBadge variant="neutral">{r.tag}</PlatformBadge> },
  { key: "auth", header: "Auth", width: "110px", render: (r) => <PlatformBadge variant={authTone[r.auth]}>{r.auth}</PlatformBadge> },
  { key: "owner", header: "Owner", width: "120px", mono: true },
  { key: "summary", header: "Summary", sortable: false },
];

export function ContractRoutesTable({
  state,
  filterTags,
  emptyHint,
}: {
  state: OperationalState<PublishedContract>;
  filterTags?: string[];
  emptyHint?: string;
}) {
  return (
    <StateSurface
      state={state}
      bindAction={
        <span className="font-mono text-sm leading-6 text-muted-foreground">env: INTELLIGENCE_URL</span>
      }
    >
      {(contract, stale) => {
        const rows = filterTags
          ? contract.routes.filter((r) => filterTags.includes(r.tag) || filterTags.includes(r.owner))
          : contract.routes;
        return (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3 text-sm leading-6 text-muted-foreground">
              <span>
                <span className="font-mono text-foreground">{contract.service}</span> v{contract.version}
              </span>
              <span aria-hidden>·</span>
              <span>{rows.length} routes</span>
              <span aria-hidden>·</span>
              <Button asChild variant="link" className="h-auto px-0">
                <Link href={`${contract.baseUrl}/v1/openapi.json`} target="_blank" rel="noreferrer">
                  OpenAPI 3.1
                </Link>
              </Button>
            </div>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(r) => `${r.method} ${r.path}`}
              filterPlaceholder="Filter routes…"
              caption="Published contract routes"
              emptyState={emptyHint ?? "No routes."}
            />
            <SourceStamp source={state.kind === "ok" || state.kind === "stale" ? state.source : { name: "intelligence /v1/contract" }} stale={stale} />
          </div>
        );
      }}
    </StateSurface>
  );
}
