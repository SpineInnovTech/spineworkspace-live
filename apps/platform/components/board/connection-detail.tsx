"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  Banner,
  Button,
  Field,
  FieldGroup,
  PageHeader,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system";

import { SourcePanel } from "@/components/integration-manager/source-panel";
import { useConnectionDetail, type BoardApiError } from "@/lib/board-client";
import { AsOfStamp, formatStamp, SurfaceSkeleton } from "./board-states";

/**
 * Connection detail.
 *
 * The Board does not own connection state — the connector marketplace does.
 * This view renders exactly what that contract reports, including a partial or
 * revoked status, and never upgrades it to "connected".
 */
export function ConnectionDetail({ connectionId, scope, canInspectSync }: {
  connectionId: string;
  scope: string;
  canInspectSync: boolean;
}) {
  const { data, error, isLoading, isValidating, mutate } = useConnectionDetail(connectionId, scope);
  const apiError = error as BoardApiError | undefined;
  const connection = apiError ? undefined : data?.connection;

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
        actions={
          <>
            {connection ? <StatusPill tone={tone}>{connection.authorizationStatus}</StatusPill> : null}
            <Button variant="outline" size="sm" disabled={isValidating} onClick={() => void mutate().catch(() => undefined)}>
              Refresh reference
            </Button>
          </>
        }
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 404 ? "Connection not found" : apiError.status === 403 ? "Access denied" : "Connection could not be read"}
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
                <Field label="Workspace" value={connection.workspaceId} mono />
                <Field label="Owner" value={connection.ownerId || "Not reported"} mono />
                <Field label="Owner type" value={connection.ownerKind || "Not reported"} />
                <Field label="External account" value="Account identity is held by the connection owner" />
                <Field label="Transport" value={connection.transport} />
                <Field label="Kind" value={connection.kind} />
                <Field label="Credential custody" value={connection.custody} />
                <Field label="Authorization authority" value={connection.authorityKind || "Not reported"} />
                <Field label="Authority confirmed" value={formatStamp(connection.authorityConfirmedAt)} mono />
                <Field label="Discovery source" value={connection.provenanceSource || "Not reported"} />
                <Field label="Discovered at" value={formatStamp(connection.discoveredAt)} mono />
                <Field label="Last updated" value={formatStamp(connection.updatedAt)} mono />
                {connection.revokedAt ? <Field label="Reference revoked" value={formatStamp(connection.revokedAt)} mono /> : null}
                <Field label="Requested scopes" value={connection.requestedScopes.length > 0 ? connection.requestedScopes.join(", ") : "none requested"} mono />
                <Field label="Granted scopes" value={connection.grantedScopes.length > 0 ? connection.grantedScopes.join(", ") : "none granted"} mono />
              </FieldGroup>
              {connection.revokedAt ? (
                <p className="mt-3 text-sm text-muted-foreground">The governed reference was revoked. Remote provider revocation is unverified.</p>
              ) : null}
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

            <Panel title="Scope grants" description="Scope and lifecycle as reported by the connection owner.">
              {connection.grants.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {connection.grants.map((grant) => (
                    <li key={grant.id} className="space-y-1 rounded-md border border-border p-3">
                      <p className="break-all font-mono text-xs">{grant.id}</p>
                      <p>{grant.status} · {grant.scopes.length ? grant.scopes.join(", ") : "No scopes reported"}</p>
                      <p className="text-xs text-muted-foreground">
                        Granted {formatStamp(grant.grantedAt)} · Expiry {grant.expiresAt ? formatStamp(grant.expiresAt) : "not reported"}
                      </p>
                      {grant.revokedAt ? <p className="text-xs text-muted-foreground">Revoked {formatStamp(grant.revokedAt)}</p> : null}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No scope grants reported for this connection.</p>}
            </Panel>

            <Panel title="Consumers" description="Current and historical consumer bindings reported for this connection.">
              {connection.consumers.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {connection.consumers.map((consumer) => (
                    <li key={consumer.id} className="space-y-1 rounded-md border border-border p-3">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>{consumer.label} <span className="text-muted-foreground">· {consumer.kind}</span></span>
                        <span>{consumer.status}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Added {formatStamp(consumer.addedAt)}
                        {consumer.revokedAt ? ` · Revoked ${formatStamp(consumer.revokedAt)}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No consumers reported for this connection.</p>}
            </Panel>

            <Panel title="Capability routes" description="A declared route can execute only after Capability Fabric enables it, with approval still checked at use time.">
              <p className="mb-2 text-xs text-muted-foreground">Capability version {connection.capabilityVersion || "not reported"}</p>
              {connection.capabilityRoutes.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {connection.capabilityRoutes.map((route) => (
                    <li key={route.id} className="flex flex-wrap justify-between gap-3 rounded-md border border-border p-2">
                      <span>{route.capabilityId} <span className="text-muted-foreground">· {route.operation} · {route.riskClass}</span></span>
                      <span>{route.enabled ? "Enabled" : "Not enabled"}{route.requiresApproval ? " · approval required" : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-muted-foreground">No capability routes reported.</p>}
            </Panel>

            {canInspectSync ? (
              <SourcePanel surfaceId="integration-sync" title="Sync evidence" scope={scope} rowId={connection.id}
                description="Connector Sync evidence for this exact workspace binding. Persistence is reported separately." />
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
