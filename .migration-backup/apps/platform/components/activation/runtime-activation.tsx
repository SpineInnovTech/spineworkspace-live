"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { Banner, Button, Input, Label, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { ConsoleSelect, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

type Source = { id: string; name: string; health: string };
type Step = {
  stepId: string;
  label: string;
  status: string;
  attempt: number;
  detail: string | null;
  evidence: {
    evidenceId: string;
    kind: string;
    source: string;
    recordedAt: string;
    digest: string | null;
    payload?: Record<string, unknown>;
  }[];
};
type RunSummary = {
  runId: string;
  workspaceId: string;
  sourceKind: string;
  sourceRef: string;
  status: string;
  currentStep: string;
  updatedAt: string;
};
type Run = RunSummary & {
  planHash: string | null;
  configVersion: number | null;
  failure: { code: string; message: string } | null;
  steps: Step[];
  coverage: {
    overall: string;
    required: { total: number; covered: number; stale: number; unmet: number; unknown: number };
  } | null;
  nextAction: { kind: string; stepId: string | null; label: string };
};

const PATH = "/integrate/activate";
const runHref = (runId: string) => `${PATH}?run=${encodeURIComponent(runId)}`;
const display = (value: string) => value.replaceAll("_", " ");
const tone = (status: string) =>
  status === "ready" || status === "succeeded"
    ? "success"
    : status === "failed"
      ? "danger"
      : status === "blocked" || status === "partial"
        ? "warning"
        : "neutral";

const messages: Record<string, string> = {
  authentication_required: "Your session expired. Sign in again to continue.",
  activation_forbidden: "Your workspace role does not allow this operation.",
  activation_workspace_changed:
    "Your active workspace changed. Reload this page before continuing.",
  activation_store_unavailable: "The activation run store is unavailable in this environment.",
  activation_gateway_unavailable:
    "Gateway could not confirm the operation. Refresh the run before retrying.",
  activation_run_not_found: "This run is unavailable in the current workspace.",
  activation_connection_unavailable:
    "The connection owner no longer confirms this workspace connection.",
  activation_sources_unavailable: "The connection owner is unavailable in this environment.",
  activation_step_changed:
    "This step changed while you were working. Review its latest state before retrying.",
  activation_step_in_progress_or_changed:
    "An operation is in progress or the run changed. Refresh before trying again.",
};

class ActivationError extends Error {
  constructor(readonly code: string) {
    super(messages[code] ?? `Gateway reported ${display(code)}.`);
  }
}

async function request<T>(scope: string, path: string, body?: Record<string, unknown>): Promise<T> {
  const response = await fetch(`/api/v1/activation/${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as {
    error?: string;
    run?: unknown;
    runs?: unknown;
    sources?: unknown;
  } | null;
  if (!payload || (!response.ok && !(response.status === 409 && payload.run))) {
    throw new ActivationError(payload?.error ?? "activation_gateway_unavailable");
  }
  const valid =
    path === "sources"
      ? Array.isArray(payload.sources)
      : path === "runs" && body === undefined
        ? Array.isArray(payload.runs)
        : Boolean(
            payload.run &&
            typeof payload.run === "object" &&
            "steps" in payload.run &&
            Array.isArray(payload.run.steps)
          );
  if (!valid) throw new ActivationError("activation_invalid_response");
  return payload as T;
}

function statusMessage(error: unknown) {
  return error instanceof ActivationError
    ? error.message
    : "Gateway could not confirm the operation. Refresh before retrying.";
}

function ConfigurationFields() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1">
        <Label htmlFor="activation-posture">Governance posture</Label>
        <ConsoleSelect id="activation-posture" name="posture" className="mt-0">
          <option value="standard">Standard</option>
          <option value="strict">Strict</option>
          <option value="adaptive">Adaptive</option>
        </ConsoleSelect>
      </div>
      <div className="space-y-1">
        <Label htmlFor="activation-depth">Projection depth</Label>
        <ConsoleSelect id="activation-depth" name="depth" className="mt-0" defaultValue="standard">
          <option value="summary">Summary</option>
          <option value="standard">Standard</option>
          <option value="deep">Deep</option>
        </ConsoleSelect>
      </div>
      <div className="space-y-1">
        <Label htmlFor="activation-agents">Agent IDs</Label>
        <Input
          id="activation-agents"
          name="agents"
          defaultValue="spine-twin"
          required
          aria-describedby="activation-agents-help"
        />
        <p id="activation-agents-help" className="text-sm leading-6 text-muted-foreground">
          Separate IDs with commas. Gateway enforces agent access from your workspace role.
        </p>
      </div>
      <div className="space-y-1">
        <Label htmlFor="activation-retention">Working memory retention</Label>
        <ConsoleSelect id="activation-retention" name="retention" className="mt-0" defaultValue="7">
          {[1, 7, 30].map((days) => (
            <option key={days} value={days}>
              {days} {days === 1 ? "day" : "days"}
            </option>
          ))}
        </ConsoleSelect>
      </div>
      <div className="space-y-1">
        <Label htmlFor="activation-approver">Organizational memory reviewer</Label>
        <ConsoleSelect id="activation-approver" name="approver" className="mt-0">
          <option value="reviewer">Reviewer</option>
          <option value="owner">Owner</option>
        </ConsoleSelect>
      </div>
      <Label className="flex items-center gap-2">
        <input type="checkbox" name="personalMemory" /> Enable personal memory
      </Label>
    </div>
  );
}

function stepBody(step: Step, form: HTMLFormElement): Record<string, unknown> {
  const values = new FormData(form);
  const body = { expectedAttempt: step.attempt };
  if (step.stepId === "consent") return { ...body, confirm: values.has("confirm") };
  if (step.stepId !== "configuration") return body;
  return {
    ...body,
    config: {
      governancePosture: values.get("posture"),
      projectionDepth: values.get("depth"),
      agents: String(values.get("agents") ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
      memory: {
        personalMemory: values.has("personalMemory"),
        workingMemoryRetentionDays: Number(values.get("retention")),
        organizationalPromotion: { mode: "review_required", approver: values.get("approver") },
      },
    },
  };
}

export function RuntimeActivation({
  scope,
  workspaceId,
  runId,
  canManage,
  initialSource = "",
}: {
  scope: string;
  workspaceId: string;
  runId?: string;
  canManage: boolean;
  initialSource?: string;
}) {
  const router = useRouter();
  const runs = useSWR(
    [scope, "runs"],
    ([key, path]) => request<{ runs: RunSummary[] }>(key, path),
    { shouldRetryOnError: false }
  );
  const sources = useSWR(
    canManage ? [scope, "sources"] : null,
    ([key, path]) => request<{ sources: Source[] }>(key, path),
    { shouldRetryOnError: false }
  );
  const selected = useSWR(
    runId ? [scope, `runs/${encodeURIComponent(runId)}`] : null,
    ([key, path]) => request<{ run: Run }>(key, path),
    { shouldRetryOnError: false }
  );
  const [selection, setSelection] = useState<string>();
  const requestedSource = selection ?? initialSource;
  const sourceRef = !sources.error && sources.data?.sources.some((source) => source.id === requestedSource) ? requestedSource : "";
  const missingInitialSource = Boolean(!sources.error && sources.data && initialSource && selection === undefined && !sourceRef);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const inFlight = useRef(false);
  const startOperation = useRef<{ sourceRef: string; id: string } | null>(null);
  const run =
    !selected.error && selected.data?.run.workspaceId === workspaceId
      ? selected.data.run
      : undefined;
  const current = run?.steps.find((item) => item.stepId === run.nextAction.stepId);
  const discovery = run?.steps
    .find((item) => item.stepId === "discovery")
    ?.evidence.filter((item) => item.kind === "discovered_source")
    .at(-1);
  const ownerScopes = discovery?.payload?.grantedScopes;
  const reviewedScopes = Array.isArray(ownerScopes)
    ? ownerScopes.filter((scope): scope is string => typeof scope === "string")
    : [];
  const claimed = run?.steps.some((item) => item.status === "in_progress") ?? false;
  const canAdvance = canManage && run?.sourceKind === "connection" && !claimed;

  async function refresh() {
    await Promise.allSettled([runs.mutate(), selected.mutate(), sources.mutate()]);
  }

  async function act(path: string, body: Record<string, unknown>, creating = false) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(undefined);
    try {
      const result = await request<{ run: Run }>(scope, path, body);
      if (result.run?.workspaceId !== workspaceId)
        throw new ActivationError("activation_workspace_changed");
      if (creating) {
        startOperation.current = null;
        router.push(runHref(result.run.runId), { scroll: false });
      } else {
        await selected.mutate(result, { revalidate: false });
      }
    } catch (caught) {
      setError(statusMessage(caught));
    } finally {
      await refresh();
      inFlight.current = false;
      setPending(false);
    }
  }

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sources.data?.sources.some((source) => source.id === sourceRef)) return;
    if (startOperation.current?.sourceRef !== sourceRef)
      startOperation.current = { sourceRef, id: crypto.randomUUID() };
    void act(
      "runs",
      { sourceKind: "connection", sourceRef, operationId: startOperation.current.id },
      true
    );
  }

  return (
    <div className="space-y-4">
      <Banner variant="info" title="Runtime activation">
        Runs use owner-confirmed connections and verify saved activation settings and context
        coverage. Workspace documents have a separate lifecycle.{" "}
        <Button asChild variant="link" className="h-auto px-0">
          <Link href="/configuration">Open workspace drafts</Link>
        </Button>
      </Banner>

      {canManage ? (
        <Panel
          title="Start an activation run"
          description="Select an authorized, tenant-owned connection in the current workspace."
        >
          {missingInitialSource ? <p role="status" className="mb-3 text-sm text-muted-foreground">The requested connection is not eligible for activation in this workspace.</p> : null}
          {sources.error ? (
            <Banner variant="warning" title="Connections unavailable">
              {statusMessage(sources.error)}
            </Banner>
          ) : sources.isLoading ? (
            <p role="status" className="text-sm leading-6 text-muted-foreground">Loading connections…</p>
          ) : !sources.data?.sources.length ? (
            <p className="text-sm leading-6 text-muted-foreground">
              No eligible workspace connections.{" "}
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate">Open Integration Manager</Link>
              </Button>
            </p>
          ) : (
            <form onSubmit={start} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="activation-source">Workspace connection</Label>
                <ConsoleSelect
                  id="activation-source"
                  value={sourceRef}
                  onChange={(event) => setSelection(event.target.value)}
                  className="mt-0"
                  disabled={pending}
                  required
                >
                  <option value="">Select a connection</option>
                  {sources.data.sources.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.name} · {source.id}
                    </option>
                  ))}
                </ConsoleSelect>
              </div>
              <Button type="submit" disabled={!sourceRef || pending}>
                Start run
              </Button>
            </form>
          )}
        </Panel>
      ) : (
        <Banner variant="info" title="Read-only activation">
          Workspace administrators can start and advance runs.
        </Banner>
      )}

      {error ? (
        <Banner variant="warning" title="Activation action needs attention">
          {error}
        </Banner>
      ) : null}
      <Panel
        title="Workspace runs"
        description="Last recorded status. Open a run to check its current state."
        actions={
          <Button size="sm" variant="outline" onClick={() => void refresh()} disabled={pending}>
            Refresh
          </Button>
        }
      >
        {runs.error ? (
          <Banner variant="warning" title="Runs unavailable">
            {statusMessage(runs.error)}
          </Banner>
        ) : runs.isLoading ? (
          <p role="status" className="text-sm leading-6 text-muted-foreground">Loading runs…</p>
        ) : !runs.data?.runs.length ? (
          <p className="text-sm leading-6 text-muted-foreground">
            No activation runs recorded in this workspace.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {runs.data.runs
              .filter((item) => item.workspaceId === workspaceId)
              .map((item) => (
                <li key={item.runId}>
                  <Link
                    className="-mx-2 flex flex-wrap items-center gap-2 rounded-md px-2 py-2 hover:bg-muted aria-[current=page]:bg-muted"
                    href={runHref(item.runId)}
                    scroll={false}
                    aria-current={runId === item.runId ? "page" : undefined}
                  >
                    <StatusPill tone={tone(item.status)}>{display(item.status)}</StatusPill>
                    <span className="break-all text-sm leading-6">{item.sourceRef}</span>
                    <span className="text-sm leading-6 text-muted-foreground">{item.updatedAt}</span>
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </Panel>

      {selected.error ? (
        <Banner variant="warning" title="Run unavailable">
          {statusMessage(selected.error)}
        </Banner>
      ) : null}
      {selected.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Loading run detail…</p> : null}
      {run ? (
        <Panel
          title="Run detail"
          description={`${run.sourceRef} · ${run.workspaceId}`}
          actions={<StatusPill tone={tone(run.status)}>{display(run.status)}</StatusPill>}
        >
          <div className="space-y-4">
            {run.sourceKind === "connection" ? (
              <Button asChild variant="link" className="h-auto px-0"><Link href={`/integrate/connections/${encodeURIComponent(run.sourceRef)}`}>Open source connection</Link></Button>
            ) : null}
            {run.failure ? (
              <Banner variant="warning" title={display(run.failure.code)}>
                {run.failure.message}
              </Banner>
            ) : null}
            {claimed ? (
              <Banner variant="info" title="Step in progress">
                Refresh to read the owner’s latest outcome before retrying.
              </Banner>
            ) : null}
            {run.configVersion !== null && run.planHash ? (
              <p className="break-all text-sm leading-6 text-muted-foreground">
                Activation configuration v{run.configVersion} · {run.planHash}
              </p>
            ) : null}
            {run.coverage ? (
              <p className="text-sm leading-6">
                Required coverage is {run.coverage.overall}. {run.coverage.required.covered} of{" "}
                {run.coverage.required.total} current.
              </p>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">
                Coverage has not been evaluated by its owner.
              </p>
            )}
            <ol className="space-y-2">
              {run.steps.map((item) => (
                <li key={item.stepId} className={consoleRecordClass}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={consoleRecordTitleClass}>{item.label}</span>
                    <StatusPill tone={tone(item.status)}>{display(item.status)}</StatusPill>
                    {item.attempt > 0 ? (
                      <span className="text-sm leading-6 text-muted-foreground">Attempt {item.attempt}</span>
                    ) : null}
                  </div>
                  {item.detail ? (
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.detail}</p>
                  ) : null}
                  {item.evidence.length ? (
                    <details className="mt-2 text-sm leading-6">
                      <summary className="cursor-pointer">
                        Evidence ({item.evidence.length})
                      </summary>
                      <ul className="mt-1 space-y-1">
                        {item.evidence.map((entry) => (
                          <li className="break-all" key={entry.evidenceId}>
                            {display(entry.kind)} · {entry.source} · {entry.recordedAt}
                            {entry.digest ? ` · ${entry.digest}` : ""}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              ))}
            </ol>
            {run.sourceKind !== "connection" ? (
              <p className="text-sm leading-6 text-muted-foreground">
                This earlier run uses a legacy source reference. Start a run with an exact workspace
                connection to continue here.
              </p>
            ) : null}
            {canManage && run.sourceKind === "connection" && claimed ? (
              <div className="space-y-2">
                <p className="text-sm leading-6 text-muted-foreground">
                  This step is still recorded as running. Recovery is available after five minutes
                  if its worker did not finish; current work cannot be replaced.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => void act(`runs/${run.runId}/resume`, {})}
                >
                  Check interrupted step
                </Button>
              </div>
            ) : null}
            {canAdvance && current && run.nextAction.kind !== "none" ? (
              <form
                key={`${run.runId}:${current.stepId}`}
                className="space-y-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void act(
                    `runs/${run.runId}/steps/${current.stepId}`,
                    stepBody(current, event.currentTarget)
                  );
                }}
              >
                <fieldset disabled={pending} className="space-y-3">
                  {current.stepId === "consent" ? (
                    <div className="space-y-2">
                      <p className={consoleRecordTitleClass}>Owner-confirmed scopes</p>
                      {reviewedScopes.length ? (
                        <ul className="space-y-1 text-sm leading-6">
                          {reviewedScopes.map((scope) => (
                            <li key={scope} className="break-all font-mono">
                              {scope}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm leading-6 text-muted-foreground">
                          The discovery response did not include any grants to review.
                        </p>
                      )}
                      <Label className="flex items-center gap-2">
                        <input type="checkbox" name="confirm" required /> Use the existing workspace
                        connection and its owner-confirmed grants.
                      </Label>
                    </div>
                  ) : null}
                  {current.stepId === "configuration" ? <ConfigurationFields /> : null}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="submit"
                      disabled={current.stepId === "consent" && reviewedScopes.length === 0}
                    >
                      {run.nextAction.label}
                    </Button>
                    {["blocked", "failed", "awaiting_input"].includes(run.status) ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void act(`runs/${run.runId}/resume`, {})}
                      >
                        Resume run
                      </Button>
                    ) : null}
                  </div>
                </fieldset>
              </form>
            ) : null}
          </div>
        </Panel>
      ) : null}
    </div>
  );
}
