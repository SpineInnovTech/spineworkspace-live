"use client";

import Link from "next/link";
import {
  Banner,
  Button,
  PageHeader,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system/primitives";

import { ConsoleFact, consoleRecordClass } from "@/components/console/console-fields";
import { ConsoleCrumb } from "@/components/console/module-page";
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
export function ConnectionDetail({ connectionId, scope, canInspectSync, showCapabilityNavigation = false }: {
  connectionId: string;
  scope: string;
  canInspectSync: boolean;
  showCapabilityNavigation?: boolean;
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

  // Workspace activation is offered only for a tenant-owned, healthy connection with live consent
  // (Gateway activation sources). A personal connection can be active and still be ineligible.
  let activationEligible = false;
  if (connection && canInspectSync) {
    const now = Date.now();
    activationEligible =
      connection.ownerKind === "tenant" && connection.health === "healthy" &&
      connection.authorizationStatus === "active" && connection.facts?.connected?.state === "yes" &&
      connection.grants.some((grant) =>
        grant.status === "active" && !grant.revokedAt && grant.scopes.length > 0 &&
        (!grant.expiresAt || Date.parse(grant.expiresAt) > now));
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={connection?.displayName ?? "Connection"}
        description="Governed connection reference and independent facts reported by its owner."
        breadcrumb={<ConsoleCrumb route="/integrate" />}
        actions={
          <>
            {connection ? <StatusPill tone={tone}>{connection.authorizationStatus}</StatusPill> : null}
            {activationEligible && connection ? (
              <Button asChild size="sm" variant="outline"><Link href={`/integrate/activate?connection=${encodeURIComponent(connection.id)}`}>Review activation</Link></Button>
            ) : null}
            <Button variant="outline" size="sm" disabled={isValidating} onClick={() => void mutate().catch(() => undefined)}>
              Refresh reference
            </Button>
          </>
        }
      />

      <div className="flex-1 space-y-4 px-4 py-4 lg:px-6">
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
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-3">
                <ConsoleFact label="Connection id" value={connection.id} mono />
                <ConsoleFact label="Provider" value={connection.provider} mono />
                <ConsoleFact label="Authorization" value={<StatusPill tone={tone}>{connection.authorizationStatus}</StatusPill>} />
                <ConsoleFact label="Health" value={connection.health} />
                <ConsoleFact label="Workspace" value={connection.workspaceId} mono />
                <ConsoleFact label="Owner" value={connection.ownerId || "Not reported"} mono />
                <ConsoleFact label="Owner type" value={connection.ownerKind || "Not reported"} />
                <ConsoleFact label="External account" value="Account identity is held by the connection owner" />
                <ConsoleFact label="Transport" value={connection.transport} />
                <ConsoleFact label="Kind" value={connection.kind} />
                <ConsoleFact label="Credential custody" value={connection.custody} />
                <ConsoleFact label="Authorization authority" value={connection.authorityKind || "Not reported"} />
                <ConsoleFact label="Authority confirmed" value={formatStamp(connection.authorityConfirmedAt)} mono />
                <ConsoleFact label="Discovery source" value={connection.provenanceSource || "Not reported"} />
                <ConsoleFact label="Discovered at" value={formatStamp(connection.discoveredAt)} mono />
                <ConsoleFact label="Last updated" value={formatStamp(connection.updatedAt)} mono />
                {connection.revokedAt ? <ConsoleFact label="Reference revoked" value={formatStamp(connection.revokedAt)} mono /> : null}
                <ConsoleFact label="Requested scopes" value={connection.requestedScopes.length > 0 ? connection.requestedScopes.join(", ") : "none requested"} mono />
                <ConsoleFact label="Granted scopes" value={connection.grantedScopes.length > 0 ? connection.grantedScopes.join(", ") : "none granted"} mono />
              </div>
              {connection.revokedAt ? (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">The governed reference was revoked. Remote provider revocation is unverified.</p>
              ) : null}
            </Panel>

            <Panel title="Connection facts" description="Each fact needs its own evidence. Authorization alone does not prove execution or persistence.">
              <dl className="grid gap-3 sm:grid-cols-2">
                {Object.entries(connection.facts).map(([name, fact]) => (
                  <div key={name} className={consoleRecordClass}>
                    <dt className="flex items-center justify-between gap-2 text-sm leading-6 font-medium capitalize">
                      {name}
                      <StatusPill tone={fact.state === "yes" ? "success" : fact.state === "no" ? "danger" : "neutral"}>
                        {fact.state}
                      </StatusPill>
                    </dt>
                    <dd className="mt-1 text-sm leading-6 text-muted-foreground">{fact.reason}</dd>
                    {fact.evidenceSource ? <dd className="mt-1 font-mono text-sm leading-6 text-muted-foreground">{fact.evidenceSource} · {fact.observedAt || "time not reported"}</dd> : null}
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel title="Scope grants" description="Scope and lifecycle as reported by the connection owner.">
              {connection.grants.length > 0 ? (
                <ul className="space-y-2 text-sm leading-6">
                  {connection.grants.map((grant) => (
                    <li key={grant.id} className={`${consoleRecordClass} space-y-1`}>
                      <p className="break-all font-mono text-sm leading-6">{grant.id}</p>
                      <p>{grant.status} · {grant.scopes.length ? grant.scopes.join(", ") : "No scopes reported"}</p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Granted {formatStamp(grant.grantedAt)} · Expiry {grant.expiresAt ? formatStamp(grant.expiresAt) : "not reported"}
                      </p>
                      {grant.revokedAt ? <p className="text-sm leading-6 text-muted-foreground">Revoked {formatStamp(grant.revokedAt)}</p> : null}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm leading-6 text-muted-foreground">No scope grants reported for this connection.</p>}
            </Panel>

            <Panel title="Consumers" description="Current and historical consumer bindings reported for this connection.">
              {connection.consumers.length > 0 ? (
                <ul className="space-y-2 text-sm leading-6">
                  {connection.consumers.map((consumer) => (
                    <li key={consumer.id} className={`${consoleRecordClass} space-y-1`}>
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>{consumer.label} <span className="text-muted-foreground">· {consumer.kind}</span></span>
                        <span>{consumer.status}</span>
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">Added {formatStamp(consumer.addedAt)}
                        {consumer.revokedAt ? ` · Revoked ${formatStamp(consumer.revokedAt)}` : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm leading-6 text-muted-foreground">No consumers reported for this connection.</p>}
            </Panel>

            <Panel title="Capability routes" description="A declared route can execute only after Capability Fabric enables it, with approval still checked at use time.">
              <p className="mb-2 text-sm leading-6 text-muted-foreground">Capability version {connection.capabilityVersion || "not reported"}</p>
              {connection.capabilityRoutes.length > 0 ? (
                <ul className="space-y-2 text-sm leading-6">
                  {connection.capabilityRoutes.map((route) => (
                    <li key={route.id} className={`${consoleRecordClass} flex flex-wrap justify-between gap-3`}>
                      <span className="min-w-0 break-words">
                        {showCapabilityNavigation && /^[a-z0-9_.:-]{1,150}$/i.test(route.capabilityId) ? (
                          <Link href={`/capabilities?capability=${encodeURIComponent(route.capabilityId)}`}
                            className="rounded text-link underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-ring">
                            {route.capabilityId}
                            <span className="sr-only"> — search Capability Manager</span>
                          </Link>
                        ) : route.capabilityId}
                        <span className="text-muted-foreground"> · {route.operation} · {route.riskClass}</span>
                      </span>
                      <span>{route.enabled ? "Enabled" : "Not enabled"}{route.requiresApproval ? " · approval required" : ""}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm leading-6 text-muted-foreground">No capability routes reported.</p>}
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
