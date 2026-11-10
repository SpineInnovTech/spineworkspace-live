"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RefreshCw, RotateCcw, ScanEye, ShieldCheck } from "lucide-react";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Field,
  FieldGroup,
  PageHeader,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system";

import {
  BoardApiError,
  activateConfigVersion,
  observeActiveConfig,
  rollbackConfigVersion,
  useBoardActor,
  useConfigImpact,
  useConfigVersion,
  useVersionAudit,
  validateConfigVersion,
  type ConfigVersion,
} from "@/lib/board-client";
import { WorkspaceConfigDiff } from "@/components/configuration/workspace-config-diff";
import { isScopeActor, sameWorkspace, type WorkspaceConfigScope } from "@/components/configuration/workspace-config-scope";
import { AsOfStamp, SurfaceSkeleton, formatStamp } from "./board-states";

const STATUS_TONE: Record<ConfigVersion["status"], "success" | "warning" | "danger" | "info" | "neutral"> = {
  draft: "neutral",
  validated: "info",
  active: "success",
  observed: "success",
  superseded: "neutral",
  rejected: "danger",
};

type ActionResult =
  | { kind: "done" | "attention" | "error"; message: string; versionId?: string };
type ActionState = { kind: "idle" } | { kind: "busy"; action: string } | ActionResult;

export function VersionDetail({ versionId, scope }: { versionId: string; scope: WorkspaceConfigScope }) {
  const { data, error, isLoading, mutate } = useConfigVersion(versionId, scope);
  const impact = useConfigImpact(versionId, scope);
  const audit = useVersionAudit(versionId, scope);
  const [action, setAction] = useState<ActionState>({ kind: "idle" });
  const inFlight = useRef(false);
  const { data: actor, error: actorError, isLoading: actorLoading, mutate: refreshActor } = useBoardActor(scope);

  const apiError = error ?? actorError;
  const version = !apiError && isScopeActor(scope, actor) && data?.version.id === versionId &&
    sameWorkspace(scope, data.version) ? data.version : undefined;
  const canReadAudit = scope.permissions.includes("board.audit.read") &&
    (actor?.permissions.includes("board.audit.read") ?? false);
  const events = !audit.error && audit.data?.events.every((event) => sameWorkspace(scope, event))
    ? audit.data.events
    : [];
  const preview = !impact.error && impact.data?.preview.versionId === version?.id &&
    impact.data?.preview.payloadHash === version?.payloadHash ? impact.data?.preview : undefined;

  async function refresh() {
    await Promise.allSettled([mutate(), impact.mutate(), audit.mutate(), refreshActor()]);
  }

  async function run(label: string, task: () => Promise<ActionResult>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setAction({ kind: "busy", action: label });
    try {
      const result = await task();
      await refresh();
      setAction(result);
    } catch (caught) {
      await refresh();
      setAction({
        kind: "error",
        message: caught instanceof BoardApiError
          ? caught.message
          : `${label} could not be confirmed. Review the current version before trying again.`,
      });
    } finally {
      inFlight.current = false;
    }
  }

  const mayConfigure = scope.permissions.includes("board.configure") &&
    (actor?.permissions.includes("board.configure") ?? false);
  const mayActivate = scope.permissions.includes("board.activate") &&
    (actor?.permissions.includes("board.activate") ?? false);

  const canValidate = mayConfigure && version?.status === "draft";
  const canActivate = mayActivate && version?.status === "validated" &&
    !impact.isValidating && preview?.blockers.length === 0;
  const canRollback =
    mayActivate &&
    version !== undefined &&
    version.activatedAt !== null;
  const canObserve =
    mayActivate && (version?.status === "active" || version?.status === "observed");

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={version ? `Configuration v${version.version}` : "Configuration version"}
        description="Review saved configuration, apply supported workspace metadata, and independently read it back."
        breadcrumb={
          <Link href="/configuration" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft className="size-3" aria-hidden />
            Configuration
          </Link>
        }
        actions={
          <div className="flex items-center gap-2">
            {version ? <StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill> : null}
            <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={action.kind === "busy" || impact.isValidating || actorLoading}>
              <RefreshCw className="mr-1.5 size-3.5" aria-hidden />
              Refresh
            </Button>
          </div>
        }
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {apiError ? (
          <Banner
            variant={apiError instanceof BoardApiError && [401, 403].includes(apiError.status) ? "destructive" : "warning"}
            title="Version could not be read"
          >
            {apiError instanceof BoardApiError ? apiError.message : "The Board store could not be reached."}
          </Banner>
        ) : null}

        {action.kind === "error" ? (
          <Banner variant="destructive" title="Action did not complete">
            {action.message}
          </Banner>
        ) : null}
        {version && (action.kind === "done" || action.kind === "attention") ? (
          <Banner variant={action.kind === "done" ? "success" : "warning"} title={action.kind === "done" ? "Action completed" : "Review result"}>
            {action.message}
            {action.versionId ? (
              <>{" "}<Link className="underline" href={`/configuration/versions/${action.versionId}`}>Open the new draft</Link></>
            ) : null}
          </Banner>
        ) : null}

        {!version && !apiError && data && actor ? (
          <Banner variant="warning" title="Workspace scope changed">Refresh the version to continue.</Banner>
        ) : null}

        {(isLoading || actorLoading) && !version ? (
          <Panel title="Loading version">
            <SurfaceSkeleton />
          </Panel>
        ) : null}

        {version ? (
          <>
            <Panel title="Version facts">
              <FieldGroup columns={3} className="grid-cols-1 [&>div]:min-w-0 [&>div]:flex-col [&>div]:items-start [&>div]:gap-1 [&>div>span:last-child]:max-w-full [&>div>span:last-child]:whitespace-normal">
                <Field label="Status" value={<StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill>} />
                <Field label="Created" value={formatStamp(version.createdAt)} mono />
                <Field label="Created by" value={version.createdBy} mono />
                <Field label="Validated" value={formatStamp(version.validatedAt)} mono />
                <Field label="Activated" value={formatStamp(version.activatedAt)} mono />
                <Field label="Superseded" value={formatStamp(version.supersededAt)} mono />
                <Field label="Payload hash" value={<span className="break-all">{version.payloadHash}</span>} mono />
                <Field label="Workspace" value={version.workspaceId} mono />
                <Field
                  label="Rollback of"
                  value={
                    version.rollbackOf ? (
                      <Link
                        href={`/configuration/versions/${version.rollbackOf}`}
                        className="text-primary hover:underline"
                      >
                        {version.rollbackOf}
                      </Link>
                    ) : (
                      "—"
                    )
                  }
                  mono
                />
              </FieldGroup>
            </Panel>

            {version.validation ? (
              <Panel
                title="Validation"
                description={`Validated ${formatStamp(version.validation.validatedAt)} by ${version.validation.validatedBy}`}
              >
                {version.validation.issues.length === 0 ? (
                  <Banner variant="success" title="No issues found">
                    The document passed structural validation. Activation still requires the runtime to
                    confirm the apply.
                  </Banner>
                ) : (
                  <ul className="space-y-2">
                    {version.validation.issues.map((issue, index) => (
                      <li
                        key={`${issue.path}-${index}`}
                        className="flex items-start gap-2 rounded-md border border-border px-3 py-2"
                      >
                        <StatusPill tone={issue.severity === "error" ? "danger" : "warning"}>
                          {issue.severity}
                        </StatusPill>
                        <span className="min-w-0 text-sm">
                          <span className="font-mono text-xs text-muted-foreground">{issue.path}</span>
                          <span className="block text-foreground">{issue.message}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            ) : null}

            <Panel
              title="Observed state"
              description="Written only from an independent readback of the runtime, never from the activation call."
            >
              {version.observation ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill
                      tone={
                        version.observation.state === "verified"
                          ? "success"
                          : version.observation.state === "failed"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {version.observation.state}
                    </StatusPill>
                    <AsOfStamp value={version.observation.observedAt} source={version.observation.source} />
                  </div>
                  <p className="text-sm text-muted-foreground">{version.observation.detail}</p>
                </div>
              ) : (
                <Banner variant="warning" title="Not observed">
                  This version has not been read back from the runtime, so its effect is unverified.
                </Banner>
              )}
            </Panel>

            <Panel
              title="Impact preview"
              description="Computed against the currently active version. Read-only."
            >
              {impact.isLoading && !preview ? <SurfaceSkeleton rows={3} /> : null}
              {impact.error ? (
                <Banner variant="warning" title="Impact preview unavailable">
                  {impact.error instanceof BoardApiError ? impact.error.message : "The Board could not verify the configuration impact."}
                </Banner>
              ) : null}
              {preview ? (
                <div className="space-y-3">
                  {version.status === "active" || version.status === "observed" ? (
                    <Banner variant="info" title="Applied version">
                      This version has already been applied. Create a new draft to change the workspace configuration.
                    </Banner>
                  ) : preview.blockers.length > 0 ? (
                    <Banner variant="warning" title="Application requirements">
                      <ul className="list-disc pl-4">
                        {preview.blockers.map((blocker) => (
                          <li key={blocker}>{blocker}</li>
                        ))}
                      </ul>
                    </Banner>
                  ) : null}
                  <WorkspaceConfigDiff changes={preview.changes} title="Changes from the active workspace configuration" />
                  <dl className="flex flex-wrap gap-x-6 gap-y-2">
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        New capabilities
                      </dt>
                      <dd className="font-mono text-xs">
                        {preview.affectedCapabilities.join(", ") || "none"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
                        New connections
                      </dt>
                      <dd className="font-mono text-xs">
                        {preview.affectedConnections.join(", ") || "none"}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}
            </Panel>

            <Panel
              title="Actions"
              description="Each action is enforced on the server against your role and the version's current state."
            >
              {actor && !mayConfigure && !mayActivate ? (
                <Banner variant="warning" title="Read-only">
                  Your role can read this version but cannot validate, activate or roll back. The
                  server rejects those actions from your role regardless of what this page shows.
                </Banner>
              ) : null}
              <p className="mb-3 text-sm text-muted-foreground">
                Apply supports workspace.name only; other sections are blocked. This does not establish runtime readiness. Use the{" "}
                <Link href="/integrate/activate" className="font-medium text-primary hover:underline">Activation Hub</Link>
                {" "}for supported runtime settings, checkpoints, and independent verification.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    void run("Validate", async () => {
                      const result = await validateConfigVersion(scope, version.id);
                      return result.version.status === "validated"
                        ? { kind: "done", message: "The draft passed structural validation." }
                        : { kind: "attention", message: "The draft failed structural validation. Review the validation findings and create a corrected draft." };
                    })
                  }
                  disabled={!canValidate || action.kind === "busy"}
                >
                  <ShieldCheck className="mr-1.5 size-4" aria-hidden />
                  Validate
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    void run("Activate", async () => {
                      if (!preview) throw new Error("Refresh the impact preview before applying.");
                      const result = await activateConfigVersion(scope, version.id, preview);
                      return { kind: result.applied ? "done" : "attention", message: result.detail };
                    })
                  }
                  disabled={!canActivate || action.kind === "busy"}
                >
                  <CheckCircle2 className="mr-1.5 size-4" aria-hidden />
                  Apply workspace name
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void run("Observe", async () => {
                      const result = await observeActiveConfig(scope);
                      if (result.version?.id !== version.id) {
                        return { kind: "attention", message: "The runtime readback was returned for a different active version. Review the current workspace version." };
                      }
                      const observation = result.version.observation;
                      return {
                        kind: observation?.state === "verified" ? "done" : "attention",
                        message: observation?.detail ?? "The runtime did not return a verified observation for this version.",
                      };
                    })
                  }
                  disabled={!canObserve || action.kind === "busy"}
                >
                  <ScanEye className="mr-1.5 size-4" aria-hidden />
                  Read back from runtime
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void run("Rollback", async () => {
                      const created = await rollbackConfigVersion(scope, version.id);
                      return {
                        kind: "done",
                        message: `Created draft v${created.version} from v${version.version}. Validate and activate it to complete the rollback.`,
                        versionId: created.id,
                      };
                    })
                  }
                  disabled={!canRollback || action.kind === "busy"}
                >
                  <RotateCcw className="mr-1.5 size-4" aria-hidden />
                  Create rollback draft
                </Button>
              </div>
              {action.kind === "busy" ? (
                <p className="mt-3 text-xs text-muted-foreground" role="status">
                  {action.action} in progress…
                </p>
              ) : null}
            </Panel>

            {mayConfigure ? (
              <Panel title="Saved workspace document">
                <details>
                  <summary className="cursor-pointer text-sm font-medium">Advanced JSON</summary>
                  <pre className="mt-3 max-h-80 overflow-auto rounded-md bg-muted p-3 font-mono text-xs text-foreground">
                    {JSON.stringify(version.payload, null, 2)}
                  </pre>
                </details>
              </Panel>
            ) : null}

            <Panel title="Audit trail for this version">
              {canReadAudit && events.length > 0 ? (
                <CoreTable>
                  <CoreTableHeader>
                    <CoreTableRow>
                      <CoreTableHead scope="col">Action</CoreTableHead>
                      <CoreTableHead scope="col">Actor</CoreTableHead>
                      <CoreTableHead scope="col">Outcome</CoreTableHead>
                      <CoreTableHead scope="col">When</CoreTableHead>
                    </CoreTableRow>
                  </CoreTableHeader>
                  <CoreTableBody>
                    {events.map((event) => (
                      <CoreTableRow key={event.id}>
                        <CoreTableCell>{event.action}</CoreTableCell>
                        <CoreTableCell className="font-mono text-xs">{event.actorId}</CoreTableCell>
                        <CoreTableCell>
                          <StatusPill
                            tone={
                              event.outcome === "succeeded"
                                ? "success"
                                : event.outcome === "denied"
                                  ? "danger"
                                  : "warning"
                            }
                          >
                            {event.outcome}
                          </StatusPill>
                        </CoreTableCell>
                        <CoreTableCell className="font-mono text-xs text-muted-foreground">
                          {formatStamp(event.occurredAt)}
                        </CoreTableCell>
                      </CoreTableRow>
                    ))}
                  </CoreTableBody>
                </CoreTable>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {!canReadAudit
                    ? "Your role cannot read the audit trail."
                    : audit.error
                      ? "The audit trail for this version could not be read."
                      : audit.isLoading
                        ? "Loading audit trail…"
                        : "No audit events recorded for this version yet."}
                </p>
              )}
            </Panel>
          </>
        ) : null}
      </div>
    </div>
  );
}
