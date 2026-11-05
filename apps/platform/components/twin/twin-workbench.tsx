"use client";

import { useCallback, useState } from "react";
import { Bot } from "lucide-react";

import { ContextPanel } from "@/components/twin/context-panel";
import { IntentComposer } from "@/components/twin/intent-composer";
import { SourceBanner } from "@/components/twin/source-banner";
import { WorkDetail } from "@/components/twin/work-detail";
import { WorkList } from "@/components/twin/work-list";
import type { TwinClientOptions } from "@/lib/twin/surface-client";
import { useTwinBootstrap } from "@/lib/twin/use-twin-surface";

/**
 * Shared Twin Workbench. Client-safe: depends only on `client.base` for transport,
 * so Platform, a retained Platform surface, or the later domain app can host it.
 */
export function TwinWorkbench({
  client,
  entityRef,
}: {
  client?: TwinClientOptions;
  entityRef?: string;
}) {
  const { data, isLoading, error, mutate } = useTwinBootstrap(client);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const onWorkTouched = useCallback(
    (workId: string) => {
      setSelectedId(workId);
      void mutate();
    },
    [mutate]
  );

  const bootstrap = data?.data;
  const signedOut = data?.sources.actor?.state === "forbidden";
  const disabledReason = signedOut
    ? "Sign in to use the Twin."
    : data?.sources.model?.state === "unavailable"
      ? "The Twin runtime is unavailable. You can still review existing Work."
      : undefined;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] min-h-0 flex-col">
      <header className="flex flex-col gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-primary" aria-hidden />
          <h1 className="text-sm font-medium">Twin Workbench</h1>
          {bootstrap?.actor ? (
            <span className="ml-auto font-mono text-[10px] text-muted-foreground">
              {bootstrap.actor.principalId} / {bootstrap.actor.tenantId}
            </span>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-xs text-destructive">
            The Twin service could not be reached.
          </p>
        ) : null}
        {isLoading ? <p className="text-xs text-muted-foreground">Connecting...</p> : null}
        <SourceBanner sources={data?.sources} traceId={data?.traceId} />
        {bootstrap?.model.detail ? (
          <p className="text-xs text-muted-foreground">{bootstrap.model.detail}</p>
        ) : null}
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)_20rem]">
        <div className="hidden min-h-0 border-r border-border lg:flex lg:flex-col">
          <WorkList works={bootstrap?.works ?? []} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <main className="flex min-h-0 flex-col">
          {selectedId ? (
            <WorkDetail workId={selectedId} client={client} />
          ) : null}
          <IntentComposer
            workId={selectedId}
            entityRef={entityRef}
            client={client}
            disabledReason={disabledReason}
            onWorkTouched={onWorkTouched}
          />
        </main>

        <div className="hidden min-h-0 border-l border-border lg:flex lg:flex-col">
          <ContextPanel entityRef={entityRef ?? null} client={client} />
        </div>
      </div>
    </div>
  );
}
