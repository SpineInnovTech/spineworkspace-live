"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, RotateCcw, ScanEye, ShieldCheck } from "lucide-react";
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
import { AsOfStamp, SurfaceSkeleton, formatStamp } from "./board-states";

const STATUS_TONE: Record<ConfigVersion["status"], "success" | "warning" | "danger" | "info" | "neutral"> = {
  draft: "neutral",
  validated: "info",
  active: "success",
  observed: "success",
  superseded: "neutral",
  rejected: "danger",
};

type ActionState = { kind: "idle" } | { kind: "busy"; action: string } | { kind: "error"; message: string } | { kind: "done"; message: string };

export function VersionDetail({ versionId }: { versionId: string }) {
  const { data, error, isLoading, mutate } = useConfigVersion(versionId);
  const impact = useConfigImpact(versionId);
  const audit = useVersionAudit(versionId);
  const [action, setAction] = useState<ActionState>({ kind: "idle" });

  const apiError = error as BoardApiError | undefined;
  const version = data?.version;
  const preview = impact.data?.preview;

  async function run(label: string, task: () => Promise<string>) {
    setAction({ kind: "busy", action: label });
    try {
      const message = await task();
      setAction({ kind: "done", message });
      await Promise.all([mutate(), impact.mutate(), audit.mutate()]);
    } catch (caught) {
      setAction({
        kind: "error",
        message: caught instanceof BoardApiError ? caught.message : `${label} failed.`,
      });
    }
  }

  const { data: actor } = useBoardActor();
  const mayConfigure = actor?.permissions.includes("board.configure") ?? false;
  const mayActivate = actor?.permissions.includes("board.activate") ?? false;

  const canValidate = mayConfigure && version?.status === "draft";
  const canActivate =
    mayActivate && version?.status === "validated" && (preview?.blockers.length ?? 0) === 0;
  const canRollback =
    mayActivate &&
    version !== undefined &&
    version.status !== "draft" &&
    version.status !== "rejected";
  const canObserve =
    mayActivate && (version?.status === "active" || version?.status === "observed");

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        title={version ? `Configuration v${version.version}` : "Configuration version"}
        description="Draft, validated, active and observed are separate facts. This page never presents one as another."
        breadcrumb={
          <Link href="/configuration" className="inline-flex items-center gap-1 hover:underline">
            <ArrowLeft className="size-3" aria-hidden />
            Configuration
          </Link>
        }
        actions={
          version ? <StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill> : null
        }
      />

      <div className="flex-1 space-y-4 p-4 lg:p-6">
        {apiError ? (
          <Banner
            variant={apiError.status === 403 ? "destructive" : "warning"}
            title={apiError.status === 403 ? "Denied" : "Version could not be read"}
          >
            {apiError.message}
          </Banner>
        ) : null}

        {action.kind === "error" ? (
          <Banner variant="destructive" title="Action did not complete">
            {action.message}
          </Banner>
        ) : null}
        {action.kind === "done" ? (
          <Banner variant="success" title="Action completed">
            {action.message}
          </Banner>
        ) : null}

        {isLoading && !version ? (
          <Panel title="Loading version">
            <SurfaceSkeleton />
          </Panel>
        ) : null}

        {version ? (
          <>
            <Panel title="Version facts">
              <FieldGroup columns={3}>
                <Field label="Status" value={<StatusPill tone={STATUS_TONE[version.status]}>{version.status}</StatusPill>} />
                <Field label="Created" value={formatStamp(version.createdAt)} mono />
                <Field label="Created by" value={version.createdBy} mono />
                <Field label="Validated" value={formatStamp(version.validatedAt)} mono />
                <Field label="Activated" value={formatStamp(version.activatedAt)} mono />
                <Field label="Superseded" value={formatStamp(version.supersededAt)} mono />
                <Field label="Payload hash" value={version.payloadHash} mono />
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
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    void run("Validate", async () => {
                      const result = await validateConfigVersion(version.id);
                      return result.validation && typeof result.validation === "object"
                        ? `Validation finished with status ${result.version.status}.`
                        : `Validation finished with status ${result.version.status}.`;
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
                      const result = await activateConfigVersion(version.id);
                      return result.detail;
                    })
                  }
                  disabled={!canActivate || action.kind === "busy"}
                >
                  <CheckCircle2 className="mr-1.5 size-4" aria-hidden />
                  Activate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void run("Observe", async () => {
                      const result = await observeActiveConfig();
                      const observation = result.observation as { state?: string; detail?: string } | undefined;
                      return observation?.detail ?? "Readback recorded.";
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
                      const created = await rollbackConfigVersion(version.id);
                      return `Created draft v${created.version} from v${version.version}. Validate and activate it to complete the rollback.`;
                    })
                  }
                  disabled={!canRollback || action.kind === "busy"}
                >
                  <RotateCcw className="mr-1.5 size-4" aria-hidden />
                  Roll back to this version
                </Button>
              </div>
              {action.kind === "busy" ? (
                <p className="mt-3 text-xs text-muted-foreground" role="status">
                  {action.action} in progress…
                </p>
              ) : null}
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
              {preview ? (
                <div className="space-y-3">
                  {preview.blockers.length > 0 ? (
                    <Banner variant="warning" title="Activation is blocked">
                      <ul className="list-disc pl-4">
                        {preview.blockers.map((blocker) => (
                          <li key={blocker}>{blocker}</li>
                        ))}
                      </ul>
                    </Banner>
                  ) : null}
                  {preview.changes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No differences from the active version.
                    </p>
                  ) : (
                    <CoreTable>
                      <CoreTableHeader>
                        <CoreTableRow>
                          <CoreTableHead scope="col">Section</CoreTableHead>
                          <CoreTableHead scope="col">Before</CoreTableHead>
                          <CoreTableHead scope="col">After</CoreTableHead>
                        </CoreTableRow>
                      </CoreTableHeader>
                      <CoreTableBody>
                        {preview.changes.map((change) => (
                          <CoreTableRow key={change.path}>
                            <CoreTableCell className="font-mono text-xs">{change.path}</CoreTableCell>
                            <CoreTableCell className="max-w-[22rem] truncate font-mono text-xs text-muted-foreground">
                              {change.before}
                            </CoreTableCell>
                            <CoreTableCell className="max-w-[22rem] truncate font-mono text-xs">
                              {change.after}
                            </CoreTableCell>
                          </CoreTableRow>
                        ))}
                      </CoreTableBody>
                    </CoreTable>
                  )}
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

            <Panel title="Payload">
              <pre className="max-h-80 overflow-auto rounded-md bg-muted p-3 font-mono text-xs text-foreground">
                {JSON.stringify(version.payload, null, 2)}
              </pre>
            </Panel>

            <Panel title="Audit trail for this version">
              {audit.data && audit.data.events.length > 0 ? (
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
                    {audit.data.events.map((event) => (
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
                  {audit.error
                    ? "The audit trail for this version could not be read."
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
