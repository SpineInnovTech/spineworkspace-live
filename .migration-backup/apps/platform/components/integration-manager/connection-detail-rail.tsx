"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  Banner,
  Button,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system/primitives";

import { ConsoleFact, consoleRecordClass } from "@/components/console/console-fields";
import { AsOfStamp, SurfaceSkeleton } from "@/components/board/board-states";
import { useConnectionDetail, type BoardApiError } from "@/lib/board-client";

/** Compact connection detail rail beside the registry table (master–detail). */
export function ConnectionDetailRail({
  connectionId,
  scope,
}: {
  connectionId: string;
  scope: string;
}) {
  const { data, error, isLoading, isValidating, mutate } = useConnectionDetail(
    connectionId,
    scope
  );
  const apiError = error as BoardApiError | undefined;
  const connection = apiError ? undefined : data?.connection;

  const tone =
    connection?.authorizationStatus === "active"
      ? "success"
      : connection?.authorizationStatus === "pending" ||
          connection?.authorizationStatus === "degraded"
        ? "warning"
        : connection?.authorizationStatus === "revoked" ||
            connection?.authorizationStatus === "expired"
          ? "danger"
          : "neutral";

  const href = `/integrate/connections/${encodeURIComponent(connectionId)}`;

  return (
    <aside
      aria-label="Connection detail"
      className="sticky top-4 flex max-h-[calc(100vh-6rem)] flex-col gap-3 overflow-y-auto"
    >
      {apiError ? (
        <Banner
          variant={apiError.status === 403 ? "destructive" : "warning"}
          title={
            apiError.status === 404 ? "Connection not found" : "Connection could not be read"
          }
        >
          {apiError.message}
        </Banner>
      ) : null}

      {isLoading && !connection ? (
        <Panel title="Loading connection">
          <SurfaceSkeleton rows={2} />
        </Panel>
      ) : null}

      {connection ? (
        <Panel
          title={connection.displayName}
          description="Governed reference from the connection owner."
          actions={
            <>
              <StatusPill tone={tone} contrast="aa">
                {connection.authorizationStatus}
              </StatusPill>
              <Button
                variant="outline"
                size="sm"
                disabled={isValidating}
                onClick={() => void mutate().catch(() => undefined)}
              >
                Refresh
              </Button>
            </>
          }
        >
          {data ? (
            <div className="mb-3">
              <AsOfStamp value={data.asOf} source={data.source} />
            </div>
          ) : null}
          <div className="space-y-3 text-sm leading-6">
            <ConsoleFact label="Provider" value={connection.provider} />
            <ConsoleFact label="Health" value={connection.health} />
            <ConsoleFact label="Owner" value={connection.ownerId || "Not reported"} mono />
          </div>
          <dl className="mt-4 grid gap-2">
            {(
              ["connected", "ingestible", "executable", "persistent"] as const
            ).map((name) => {
              const fact = connection.facts[name];
              return (
                <div key={name} className={consoleRecordClass}>
                  <dt className="flex items-center justify-between gap-2 text-sm font-medium capitalize">
                    {name}
                    <StatusPill
                      tone={
                        fact.state === "yes"
                          ? "success"
                          : fact.state === "no"
                            ? "danger"
                            : "neutral"
                      }
                    >
                      {fact.state}
                    </StatusPill>
                  </dt>
                </div>
              );
            })}
          </dl>
          <Button asChild className="mt-4 w-full" variant="outline">
            <Link href={href}>
              Full connection review
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </Panel>
      ) : null}
    </aside>
  );
}