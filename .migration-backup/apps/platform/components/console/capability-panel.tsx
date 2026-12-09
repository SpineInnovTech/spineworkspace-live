"use client";

import Link from "next/link";
import { useState } from "react";
import { Banner, Button, consoleFieldLabelClass, Label, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { consoleRecordClass, consoleRecordTitleClass, ConsoleInput } from "./console-fields";
import type { EcosystemEvidence } from "@/lib/console-evidence";
import {
  EvidenceLinks,
  EvidenceStatus,
  Metric,
  RefreshEvidence,
  useConsoleEvidence,
} from "./evidence-client";

export function CapabilityPanel({
  scope,
  mode = "capabilities",
  initialSearch = "",
}: {
  scope: string;
  mode?: "capabilities" | "assets" | "network";
  initialSearch?: string;
}) {
  const read = useConsoleEvidence<EcosystemEvidence>(scope, "ecosystem");
  const [search, setSearch] = useState(initialSearch);
  const [exact, setExact] = useState(mode === "capabilities" && Boolean(initialSearch));
  const evidence = read.error ? undefined : read.data;
  const routes =
    evidence?.routes.filter((route) => exact ? route.capabilityId === initialSearch :
      `${route.provider} ${route.capabilityId} ${route.contribution}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) ?? [];
  const title =
    mode === "network"
      ? "Execution routes"
      : mode === "assets"
        ? "Activated connector assets"
        : "Activated business capabilities";
  const assets =
    evidence?.integrations.filter((item) =>
      `${item.provider} ${item.activatedCapabilityIds.join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) ?? [];
  const total = mode === "assets" ? evidence?.integrations.length : evidence?.routes.length;
  const matched = mode === "assets" ? assets.length : routes.length;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <EvidenceLinks />
        <RefreshEvidence refresh={() => void read.mutate()} pending={read.isValidating} />
      </div>
      <EvidenceStatus error={read.error} loading={read.isLoading} />
      {evidence ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric
              label="Activated routes"
              value={evidence.routes.length}
              detail="Routes in the runtime activation manifest"
            />
            <Metric
              label="Provider assets"
              value={evidence.integrations.length}
              detail="Providers contributing to activated capabilities"
            />
            <Metric
              label="Configuration"
              value={evidence.activation.configVersion}
              detail={`Source: ${evidence.activation.source}`}
            />
          </div>
          <Banner variant="info" title="Activation evidence">
            These routes are available to resolve for governed work. Permission, connection health,
            policy, and approval are checked again for the selected Work item before execution.
          </Banner>
          <Panel
            title={title}
            description={`Read from the activated runtime at ${evidence.generatedAt}`}
          >
            <div className="mb-4 max-w-md space-y-1">
              <Label htmlFor="capability-filter">Find a capability or provider</Label>
              <ConsoleInput
                id="capability-filter"
                className="mt-0"
                placeholder="Search this workspace…"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setExact(false); }}
              />
              {exact ? <Button size="sm" variant="ghost" onClick={() => { setExact(false); setSearch(""); }}>Show all workspace routes</Button> : null}
            </div>
            {mode === "assets" ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {assets.map((item) => (
                  <article key={item.provider} className={consoleRecordClass}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={consoleRecordTitleClass}>{item.provider}</h3>
                      <StatusPill tone="neutral">connector</StatusPill>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      Registry status: {item.health}
                    </p>
                    <ul className="mt-3 space-y-2 text-sm leading-6">
                      {item.activatedCapabilityIds.map((id) => (
                        <li key={id} className="break-all">
                          {id}
                        </li>
                      ))}
                    </ul>
                    <Button asChild variant="link" className="mt-4 h-auto px-0">
                      <Link href="/integrate">Review connection evidence</Link>
                    </Button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {routes.map((route) => (
                  <article
                    key={`${route.provider}:${route.capabilityId}`}
                    className={consoleRecordClass}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className={consoleFieldLabelClass}>{route.provider}</p>
                        <h3 className={`mt-1 break-all ${consoleRecordTitleClass}`}>{route.capabilityId}</h3>
                      </div>
                      <StatusPill tone="neutral">activated</StatusPill>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {route.contribution}
                    </p>
                    <details className="mt-3" open={mode === "network"}>
                      <summary className="cursor-pointer text-sm leading-6 text-primary">
                        Inspect execution route
                      </summary>
                      <ol className="mt-3 space-y-2 border-l border-border pl-4 text-sm leading-6">
                        {route.path.map((step, index) => (
                          <li key={`${index}:${step}`}>
                            <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        Connection registry: {route.health.state}. This is not an execution receipt.
                      </p>
                    </details>
                  </article>
                ))}
              </div>
            )}
            {exact && !matched ? (
              <p className="text-sm leading-6 text-muted-foreground">No activated route is reported for <code>{initialSearch}</code> in this workspace.</p>
            ) : !total ? (
              <p className="text-sm leading-6 text-muted-foreground">
                No activated {mode === "assets" ? "connector assets" : "routes"} are reported. Open
                an activation run to connect an authorized source to this workspace.
              </p>
            ) : !matched ? (
              <p className="text-sm leading-6 text-muted-foreground">
                No {mode === "assets" ? "connector assets" : "capabilities"} match this search.
              </p>
            ) : null}
          </Panel>
          {mode === "assets" ? (
            <Panel
              title="MCP assets"
              description="Endpoint registration and discovery have a separate lifecycle from activated business capabilities."
            >
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/capabilities/mcp-pool">Open registered MCP servers</Link>
              </Button>
            </Panel>
          ) : null}
        </>
      ) : null}
      {!evidence && !read.isLoading ? (
        <Panel title="Build the workspace capability inventory">
          <p className="text-sm leading-6 text-muted-foreground">
            Review a connection, complete its activation run, and refresh this view. The resulting
            capability cards show the provider contribution and execution route from the activated
            manifest.
          </p>
        </Panel>
      ) : null}
    </div>
  );
}
