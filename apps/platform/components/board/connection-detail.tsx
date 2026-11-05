"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  Banner,
  Field,
  FieldGroup,
  PageHeader,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system";

import { useConnectionDetail, type BoardApiError } from "@/lib/board-client";
import { AsOfStamp, SurfaceSkeleton } from "./board-states";

/**
 * Connection detail.
 *
 * The Board does not own connection state — the connector marketplace does.
 * This view renders exactly what that contract reports, including a partial or
 * revoked status, and never upgrades it to "connected".
 */
export function ConnectionDetail({ connectionId }: { connectionId: string }) {
  const { data, error, isLoading } = useConnectionDetail(connectionId);
  const apiError = error as BoardApiError | undefined;
  const connection = data?.connection;

  const tone =
    connection?.status === "connected" || connection?.status === "ready"
      ? "success"
      : connection?.status === "partial"
        ? "warning"
        : connection?.status === "revoked" || connection?.status === "failed"
          ? "danger"
          : "neutral";

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={connection ? connection.provider : "Connection"}
        description="Reported by the connector marketplace. The Board reads this state; it does not own it."
        breadcrumb={
          <Link href="/connections" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft className="size-3" aria-hidden />
            Connections
          </Link>
        }
        actions={connection ? <StatusPill tone={tone}>{connection.status}</StatusPill> : null}
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 403 ? "Denied" : "Connection could not be read"}
          >
            {apiError.message}
          </Banner>
        ) : null}

        {isLoading && !connection ? (
          <Panel title="Loading connection">
            <SurfaceSkeleton rows={3} />
          </Panel>
        ) : null}

        {connection ? (
          <>
            <Panel title="Connection facts" actions={data ? <AsOfStamp value={data.asOf} source={data.source} /> : null}>
              <FieldGroup columns={3}>
                <Field label="Connection id" value={connection.id} mono />
                <Field label="Provider" value={connection.provider} mono />
                <Field label="Status" value={<StatusPill tone={tone}>{connection.status}</StatusPill>} />
                <Field label="Granted" value={connection.grantedAt || "not reported"} mono />
                <Field label="Scopes" value={connection.scopes.length > 0 ? connection.scopes.join(", ") : "none reported"} mono />
              </FieldGroup>
            </Panel>

            <Panel title="Raw contract payload" description="Shown verbatim so nothing is inferred.">
              <pre className="max-h-80 overflow-auto rounded-md bg-muted p-3 font-mono text-xs text-foreground">
                {JSON.stringify(connection.detail, null, 2)}
              </pre>
            </Panel>
          </>
        ) : null}
      </div>
    </div>
  );
}
