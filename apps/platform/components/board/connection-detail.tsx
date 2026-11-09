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
    connection?.authorizationStatus === "active"
      ? "success"
      : connection?.authorizationStatus === "pending" || connection?.authorizationStatus === "degraded"
        ? "warning"
        : connection?.authorizationStatus === "revoked" || connection?.authorizationStatus === "expired"
          ? "danger"
          : "neutral";

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={connection?.displayName ?? "Connection"}
        description="Governed connection reference and independent facts reported by its owner."
        breadcrumb={
          <Link href="/integrate" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft className="size-3" aria-hidden />
            Integration Manager
          </Link>
        }
        actions={connection ? <StatusPill tone={tone}>{connection.authorizationStatus}</StatusPill> : null}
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
            <Panel title="Connection reference" actions={data ? <AsOfStamp value={data.asOf} source={data.source} /> : null}>
              <FieldGroup columns={3}>
                <Field label="Connection id" value={connection.id} mono />
                <Field label="Provider" value={connection.provider} mono />
                <Field label="Authorization" value={<StatusPill tone={tone}>{connection.authorizationStatus}</StatusPill>} />
                <Field label="Health" value={connection.health} />
                <Field label="Transport" value={connection.transport} />
                <Field label="Kind" value={connection.kind} />
                <Field label="Credential custody" value={connection.custody} />
                <Field label="Authority confirmed" value={connection.authorityConfirmedAt || "not confirmed"} mono />
                <Field label="Requested scopes" value={connection.requestedScopes.length > 0 ? connection.requestedScopes.join(", ") : "none requested"} mono />
                <Field label="Granted scopes" value={connection.grantedScopes.length > 0 ? connection.grantedScopes.join(", ") : "none granted"} mono />
              </FieldGroup>
            </Panel>

            <Panel title="Connection facts" description="Each fact needs its own evidence. Authorization alone does not prove execution or persistence.">
              <dl className="grid gap-3 sm:grid-cols-2">
                {Object.entries(connection.facts).map(([name, fact]) => (
                  <div key={name} className="rounded-md border border-border p-3">
                    <dt className="flex items-center justify-between gap-2 text-sm font-medium capitalize">
                      {name}
                      <StatusPill tone={fact.state === "yes" ? "success" : fact.state === "no" ? "danger" : "neutral"}>
                        {fact.state}
                      </StatusPill>
                    </dt>
                    <dd className="mt-1 text-xs text-muted-foreground">{fact.reason}</dd>
                    {fact.evidenceSource ? <dd className="mt-1 font-mono text-[11px] text-muted-foreground">{fact.evidenceSource} · {fact.observedAt || "time not reported"}</dd> : null}
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="Authorized consumers" description="Consumers authorized for this connection reference.">
              {connection.consumers.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {connection.consumers.map((consumer, index) => (
                    <li key={`${consumer.kind}-${consumer.label}-${index}`} className="flex justify-between gap-3 rounded-md border border-border p-2">
                      <span>{consumer.label} <span className="text-muted-foreground">· {consumer.kind}</span></span>
                      <span>{consumer.status}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No authorized consumers reported.</p>}
            </Panel>

            <Panel title="Capability routes" description="A declared route can execute only after Capability Fabric enables it, with approval still checked at use time.">
              {connection.capabilityRoutes.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {connection.capabilityRoutes.map((route, index) => (
                    <li key={`${route.capabilityId}-${route.operation}-${index}`} className="flex justify-between gap-3 rounded-md border border-border p-2">
                      <span>{route.capabilityId} <span className="text-muted-foreground">· {route.operation}</span></span>
                      <span>{route.enabled ? "Enabled" : "Not enabled"}{route.requiresApproval ? " · approval required" : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No capability routes reported.</p>}
            </Panel>
          </>
        ) : null}
      </div>
    </div>
  );
}
