"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  EmptyState,
  Field,
  FieldGroup,
  Label,
  PageHeader,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system";
import {
  BoardApiError,
  useBoardActor,
  useConfigurationVersions,
  type ConfigVersion,
} from "@/lib/board-client";
import { compareWorkspaceDocuments, WorkspaceConfigDiff } from "@/components/configuration/workspace-config-diff";
import { isScopeActor, sameWorkspace, type WorkspaceConfigScope } from "@/components/configuration/workspace-config-scope";
import { WorkspaceDraftEditor } from "@/components/configuration/workspace-draft-editor";
import { AsOfStamp, SurfaceSkeleton, formatStamp } from "./board-states";

const STATUS_TONE: Record<ConfigVersion["status"], "success" | "warning" | "danger" | "info" | "neutral"> = {
  draft: "neutral",
  validated: "info",
  active: "success",
  observed: "success",
  superseded: "neutral",
  rejected: "danger",
};

function VersionLink({ version }: { version: ConfigVersion }) {
  return (
    <Link
      href={`/configuration/versions/${version.id}`}
      className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
    >
      v{version.version}
      <ArrowRight className="size-3.5" aria-hidden />
    </Link>
  );
}

function CompareVersions({ versions }: { versions: ConfigVersion[] }) {
  const [beforeId, setBeforeId] = useState("");
  const [afterId, setAfterId] = useState("");
  const before = versions.find((version) => version.id === beforeId);
  const after = versions.find((version) => version.id === afterId);

  return (
    <Panel title="Compare workspace versions" description="Inspect exact saved documents from this workspace. Runtime impact is available from each version.">
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { id: "compare-before", label: "Baseline version", value: beforeId, update: setBeforeId },
            { id: "compare-after", label: "Comparison version", value: afterId, update: setAfterId },
          ].map(({ id, label, value, update }) => (
            <div key={id} className="space-y-1">
              <Label htmlFor={id}>{label}</Label>
              <select
                id={id}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={versions.some((version) => version.id === value) ? value : ""}
                onChange={(event) => update(event.target.value)}
              >
                <option value="">Select a version</option>
                {versions.map((version) => (
                  <option key={version.id} value={version.id}>v{version.version} · {version.status}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        {before && after ? (
          <>
            <FieldGroup columns={2} className="grid-cols-1 [&>div]:min-w-0 [&>div]:flex-col [&>div]:items-start [&>div]:gap-1 [&>div>span:last-child]:max-w-full [&>div>span:last-child]:whitespace-normal">
              <Field label={`v${before.version} payload hash`} value={<span className="break-all">{before.payloadHash}</span>} mono />
              <Field label={`v${after.version} payload hash`} value={<span className="break-all">{after.payloadHash}</span>} mono />
            </FieldGroup>
            <WorkspaceConfigDiff title={`v${before.version} → v${after.version}`} changes={compareWorkspaceDocuments(before.payload, after.payload)} />
          </>
        ) : null}
      </div>
    </Panel>
  );
}

export function ConfigurationBoard({ scope }: { scope: WorkspaceConfigScope }) {
  const { data, error, isLoading, isValidating, mutate } = useConfigurationVersions(scope);
  const { data: actor, error: actorError, isLoading: actorLoading, mutate: refreshActor } = useBoardActor(scope);
  const requestError = error ?? actorError;
  const scopeMatches = isScopeActor(scope, actor) && data?.workspaceId === scope.workspaceId &&
    data.versions.every((version) => sameWorkspace(scope, version));
  const versions = scopeMatches && !requestError ? data.versions : null;
  const canConfigure = scope.permissions.includes("board.configure") &&
    (actor?.permissions.includes("board.configure") ?? false);
  const latestDesired = versions?.find((version) => version.status === "draft" || version.status === "validated");
  const active = versions?.find((version) => version.status === "active" || version.status === "observed");

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title="Workspace configuration"
        description="Draft and compare saved workspace documents, review validation and inspect runtime readback."
        breadcrumb={<Link href="/configure" className="hover:underline">Configuration Manager</Link>}
        actions={
          <Button variant="outline" size="sm" onClick={() => void Promise.allSettled([mutate(), refreshActor()])} disabled={isValidating || actorLoading}>
            <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
            Refresh
          </Button>
        }
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {requestError ? (
          <Banner
            variant={requestError instanceof BoardApiError && [401, 403].includes(requestError.status) ? "destructive" : "warning"}
            title="Configuration could not be read"
          >
            {requestError instanceof BoardApiError ? requestError.message : "The workspace configuration owner could not be reached."}
          </Banner>
        ) : null}

        {!scopeMatches && data && actor && !requestError ? (
          <Banner variant="warning" title="Workspace scope changed">Refresh configuration before continuing.</Banner>
        ) : null}

        {!versions && !requestError && (isLoading || actorLoading) ? <SurfaceSkeleton /> : null}

        {versions && data ? (
          <>
            <Panel
              title="Workspace lifecycle"
              description={`Workspace ${data.workspaceId} · Platform Board records`}
              actions={<AsOfStamp value={data.asOf} />}
            >
              <FieldGroup columns={3} className="grid-cols-1 [&>div]:min-w-0 [&>div]:flex-col [&>div]:items-start [&>div]:gap-1 [&>div>span:last-child]:max-w-full [&>div>span:last-child]:whitespace-normal">
                <Field label="Latest draft or validated version" value={latestDesired
                  ? <><VersionLink version={latestDesired} /> <span className="text-muted-foreground">· {latestDesired.status}</span></>
                  : "No draft or validated version in this history"} />
                <Field label="Applied version" value={active ? <VersionLink version={active} /> : "No active version in this history"} />
                <Field label="Latest readback of applied version" value={active?.observation
                  ? `${active.observation.state} · ${formatStamp(active.observation.observedAt)}`
                  : "No recorded readback"} />
              </FieldGroup>
              <p className="mt-3 text-xs text-muted-foreground">
                The <Link className="text-primary underline" href="/configure/versions">compiled deployment artifact</Link> has its own release identity.
              </p>
            </Panel>

            <Panel title="Version history" description="The Board returns up to 200 versions for this workspace.">
              {versions.length === 0 ? (
                <EmptyState
                  title="No configuration versions"
                  description={canConfigure ? "Save a draft to create this workspace’s first version." : "A workspace administrator can create the first version."}
                />
              ) : (
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      <CoreTableHead scope="col">Version</CoreTableHead>
                      <CoreTableHead scope="col">Status</CoreTableHead>
                      <CoreTableHead scope="col">Created</CoreTableHead>
                      <CoreTableHead scope="col">Applied</CoreTableHead>
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {versions.map((version) => (
                      <CoreTableRow key={version.id}>
                        <CoreTableCell><VersionLink version={version} /></CoreTableCell>
                        <CoreTableCell>
                          <StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill>
                        </CoreTableCell>
                        <CoreTableCell className="font-mono text-xs text-muted-foreground">{formatStamp(version.createdAt)}</CoreTableCell>
                        <CoreTableCell className="font-mono text-xs text-muted-foreground">{formatStamp(version.activatedAt)}</CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </CoreTable>
              )}
            </Panel>

            {canConfigure ? (
              <>
                {versions.length > 1 ? <CompareVersions versions={versions} /> : null}
                <WorkspaceDraftEditor
                  scope={scope}
                  versions={versions}
                  refreshVersions={async () => {
                    const [refreshed, currentActor] = await Promise.all([mutate(), refreshActor()]);
                    return isScopeActor(scope, currentActor) && currentActor.permissions.includes("board.configure") &&
                      refreshed?.workspaceId === scope.workspaceId && refreshed.versions.every((version) => sameWorkspace(scope, version))
                      ? refreshed
                      : undefined;
                  }}
                />
              </>
            ) : (
              <Banner variant="info" title="Read-only configuration">
                Workspace administrators can create drafts and compare full documents.
              </Banner>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
