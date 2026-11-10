"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  Circle,
  Loader2,
  MinusCircle,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { Banner, Button, Panel, PlatformBadge } from "@spineworkspace/design-system";
import {
  isTerminalRunStatus,
  runStatusLabel,
  runStatusTone,
  stepStatusLabel,
  stepStatusTone,
  type ActivationRunView,
  type ActivationStepId,
  type ActivationStepView,
  type CoverageFreshness,
  type HydrationCoverageSummary,
  type HydrationDomainView,
} from "../lib/activation-types";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function formatTimestamp(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().replace("T", " ").slice(0, 19);
}

function StepIcon({ step }: { step: ActivationStepView }) {
  if (step.status === "succeeded") return <Check className="h-3.5 w-3.5" aria-hidden />;
  if (step.status === "failed" || step.status === "blocked" || step.status === "partial")
    return <AlertTriangle className="h-3.5 w-3.5" aria-hidden />;
  if (step.status === "in_progress") return <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />;
  if (step.status === "rolled_back" || step.status === "skipped")
    return <MinusCircle className="h-3.5 w-3.5" aria-hidden />;
  return <Circle className="h-3.5 w-3.5" aria-hidden />;
}

function EvidenceList({ step }: { step: ActivationStepView }) {
  if (step.evidence.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
        No evidence recorded for this step yet.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {step.evidence.map((item) => (
        <li key={item.evidenceId} className="rounded-md border border-border px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <PlatformBadge variant="neutral">{item.kind}</PlatformBadge>
            <span className="text-xs text-muted-foreground">via {item.source}</span>
            <span className="ml-auto text-xs text-muted-foreground">
              {formatTimestamp(item.recordedAt)}
            </span>
          </div>
          {item.digest ? (
            <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
              sha256 {item.digest.slice(0, 24)}…
            </p>
          ) : null}
          <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[minmax(0,180px)_1fr]">
            {Object.entries(item.payload).map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="break-words font-mono text-[11px]">
                  {typeof value === "string" ? value : JSON.stringify(value)}
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

const inputClass = "h-9 rounded-md border border-border bg-background px-2 text-sm";

function freshnessLabel(freshness: CoverageFreshness): string {
  switch (freshness) {
    case "current":
      return "Current";
    case "stale":
      return "Stale";
    case "unknown":
      return "Freshness unknown";
    case "none":
      return "Never hydrated";
  }
}

function freshnessTone(freshness: CoverageFreshness): "success" | "warning" | "danger" | "neutral" {
  switch (freshness) {
    case "current":
      return "success";
    case "stale":
      return "warning";
    case "unknown":
      return "warning";
    case "none":
      return "danger";
  }
}

function DomainRow({ domain }: { domain: HydrationDomainView }) {
  return (
    <li className="rounded-md border border-border px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium capitalize">{domain.domain}</span>
        <PlatformBadge variant="neutral">{domain.requirement}</PlatformBadge>
        <PlatformBadge variant={freshnessTone(domain.freshness)}>
          {freshnessLabel(domain.freshness)}
        </PlatformBadge>
        <span className="ml-auto text-xs text-muted-foreground">
          {domain.coverageState === "unmet"
            ? "Unmet — no confidence"
            : `Confidence ${domain.confidence === null ? "not reported" : domain.confidence.toFixed(2)}`}
        </span>
      </div>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[minmax(0,140px)_1fr]">
        <dt className="text-muted-foreground">Last refreshed</dt>
        <dd>{formatTimestamp(domain.freshnessAt)}</dd>
        <dt className="text-muted-foreground">Expires</dt>
        <dd>{formatTimestamp(domain.expiresAt)}</dd>
        <dt className="text-muted-foreground">Context hash</dt>
        <dd className="break-all font-mono text-[11px]">
          {domain.contextHash ? `${domain.contextHash.slice(0, 24)}…` : "—"}
        </dd>
        <dt className="text-muted-foreground">Sources</dt>
        <dd>{domain.sourceIds.length > 0 ? domain.sourceIds.join(", ") : "none"}</dd>
      </dl>
    </li>
  );
}

function CoverageSection({ coverage }: { coverage: HydrationCoverageSummary | null }) {
  if (!coverage) {
    return (
      <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
        Coverage has not been evaluated. Nothing is reported as current until the owning services report it.
      </p>
    );
  }
  const { required } = coverage;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm">
        {required.covered} of {required.total} required domains are current
        {required.stale > 0 ? `, ${required.stale} stale` : ""}
        {required.unmet > 0 ? `, ${required.unmet} unmet` : ""}
        {required.unknown > 0 ? `, ${required.unknown} unknown` : ""}.
      </p>
      <ul className="flex flex-col gap-2">
        {coverage.domains.map((domain) => (
          <DomainRow key={domain.domain} domain={domain} />
        ))}
      </ul>
    </div>
  );
}

function StepForm({
  run,
  step,
  onDone,
}: {
  run: ActivationRunView;
  step: ActivationStepView;
  onDone: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sourceId, setSourceId] = useState("");
  const [scopes, setScopes] = useState("read");
  const [governancePosture, setGovernancePosture] = useState("standard");
  const [projectionDepth, setProjectionDepth] = useState("standard");
  const [agents, setAgents] = useState("spine-twin, governed-executor");
  const [personalMemory, setPersonalMemory] = useState(true);
  const [retentionDays, setRetentionDays] = useState("7");
  const [approver, setApprover] = useState("reviewer");

  const discoveredSources = run.steps
    .find((candidate) => candidate.stepId === "discovery")
    ?.evidence.filter((item) => item.kind === "discovered_source")
    .map((item) => ({
      id: String(item.payload.id ?? ""),
      name: String(item.payload.name ?? item.payload.id ?? ""),
      authorization: String(item.payload.authorization ?? "unknown"),
      health: String(item.payload.health ?? "unknown"),
    }))
    .filter((source) => source.id.length > 0) ?? [];

  function buildBody(): Record<string, unknown> {
    switch (step.stepId) {
      case "consent":
        return {
          sourceId,
          grantedScopes: scopes
            .split(",")
            .map((scope) => scope.trim())
            .filter(Boolean),
        };
      case "configuration":
        return {
          config: {
            governancePosture,
            projectionDepth,
            agents: agents
              .split(",")
              .map((agent) => agent.trim())
              .filter(Boolean),
            memory: {
              personalMemory,
              workingMemoryRetentionDays: Number(retentionDays),
              organizationalPromotion: { mode: "review_required", approver },
            },
          },
        };
      default:
        return {};
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/activation/runs/${run.runId}/steps/${step.stepId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildBody()),
        }
      );
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? `activation_step_failed_${response.status}`);
        onDone();
        return;
      }
      onDone();
    } catch {
      setError("activation_step_unreachable");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {step.stepId === "consent" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Source"
            hint="A discovered connection is a hint, not authority. Access is granted here and re-checked at use time."
          >
            <select
              value={sourceId}
              onChange={(event) => setSourceId(event.target.value)}
              required
              className={inputClass}
            >
              <option value="">Select a discovered source</option>
              {discoveredSources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name} — {source.authorization}, health {source.health}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Granted scopes" hint="Comma separated.">
            <input
              value={scopes}
              onChange={(event) => setScopes(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
      ) : null}

      {step.stepId === "configuration" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Governance posture">
            <select
              value={governancePosture}
              onChange={(event) => setGovernancePosture(event.target.value)}
              className={inputClass}
            >
              <option value="standard">Standard</option>
              <option value="strict">Strict</option>
              <option value="adaptive">Adaptive</option>
            </select>
          </Field>
          <Field label="Projection depth">
            <select
              value={projectionDepth}
              onChange={(event) => setProjectionDepth(event.target.value)}
              className={inputClass}
            >
              <option value="summary">Summary</option>
              <option value="standard">Standard</option>
              <option value="deep">Deep</option>
            </select>
          </Field>
          <Field label="Agents" hint="Comma separated. The Gateway refuses agents your work role does not authorize.">
            <input
              value={agents}
              onChange={(event) => setAgents(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Working memory retention">
            <select
              value={retentionDays}
              onChange={(event) => setRetentionDays(event.target.value)}
              className={inputClass}
            >
              <option value="1">1 day</option>
              <option value="7">7 days</option>
              <option value="30">30 days</option>
            </select>
          </Field>
          <Field label="Promotion approver" hint="Promotion into organizational memory is always review-gated.">
            <select
              value={approver}
              onChange={(event) => setApprover(event.target.value)}
              className={inputClass}
            >
              <option value="reviewer">Reviewer</option>
              <option value="owner">Owner</option>
            </select>
          </Field>
          <label className="flex items-center gap-2 self-end text-sm">
            <input
              type="checkbox"
              checked={personalMemory}
              onChange={(event) => setPersonalMemory(event.target.checked)}
              className="h-4 w-4 rounded border-border"
            />
            <span>Personal memory enabled</span>
          </label>
        </div>
      ) : null}

      {step.stepId === "binding" ? (
        <p className="text-sm leading-6 text-muted-foreground">
          The Gateway re-checks authorization, health and the activated capability for the consented
          source, then stores a governed reference. No identifier or credential is entered here.
        </p>
      ) : null}

      {step.stepId === "hydration" ? (
        <p className="text-sm leading-6 text-muted-foreground">
          The Gateway reads coverage from the owning services for each domain. A domain with no
          source is recorded as unmet with no confidence; one past its expiry is recorded as stale.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-[color:var(--iw-danger)]">
          {error}
        </p>
      ) : null}

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Running…" : step.status === "failed" || step.status === "blocked" ? "Retry step" : "Run step"}
        </Button>
      </div>
    </form>
  );
}

export function RunDetail({ run }: { run: ActivationRunView }) {
  const router = useRouter();
  const [selected, setSelected] = useState<ActivationStepId>(run.nextAction.stepId ?? run.currentStep);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const step = run.steps.find((candidate) => candidate.stepId === selected) ?? run.steps[0];
  const terminal = isTerminalRunStatus(run.status);
  const isCurrent =
    !terminal && (run.currentStep === step.stepId || run.nextAction.stepId === step.stepId);
  const hasCompletedSteps = run.steps.some((candidate) => candidate.status === "succeeded");

  async function act(path: string, label: string) {
    setBusy(label);
    setActionError(null);
    try {
      const response = await fetch(path, { method: "POST" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) setActionError(body?.error ?? `activation_action_failed_${response.status}`);
      router.refresh();
    } catch {
      setActionError("activation_action_unreachable");
    } finally {
      setBusy(null);
    }
  }

  const bannerVariant =
    run.status === "ready"
      ? "success"
      : run.status === "failed"
        ? "destructive"
        : run.status === "blocked" || run.status === "awaiting_input" || run.status === "partial"
          ? "warning"
          : "info";

  return (
    <div className="flex flex-col gap-6 px-4 py-6 lg:px-6">
      <Banner
        variant={bannerVariant}
        title={`${runStatusLabel(run.status)} — ${run.sourceRef}`}
        action={
          <div className="flex items-center gap-2">
            {!terminal && run.status !== "in_progress" && run.status !== "partial" ? (
              <Button
                variant="secondary"
                disabled={busy !== null}
                onClick={() => act(`/api/activation/runs/${run.runId}/resume`, "resume")}
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                Resume
              </Button>
            ) : null}
            {hasCompletedSteps && run.status !== "rolled_back" ? (
              <Button
                variant="secondary"
                disabled={busy !== null}
                onClick={() => act(`/api/activation/runs/${run.runId}/rollback`, "rollback")}
              >
                <Undo2 className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                Roll back
              </Button>
            ) : null}
          </div>
        }
      >
        <p>{run.nextAction.label}</p>
        {run.failure ? (
          <p className="mt-1 font-mono text-xs">
            {run.failure.code} — {run.failure.message}
          </p>
        ) : null}
        {run.status === "ready" ? (
          <p className="mt-1">
            Verified by readback at {formatTimestamp(run.completedAt)}. Configuration version{" "}
            {run.configVersion ?? "—"}.
          </p>
        ) : null}
      </Banner>

      {actionError ? (
        <p role="alert" className="text-sm text-[color:var(--iw-danger)]">
          {actionError}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <nav aria-label="Activation steps" className="lg:sticky lg:top-20 lg:self-start">
          <ol className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {run.steps.map((candidate) => {
              const active = candidate.stepId === step.stepId;
              return (
                <li key={candidate.stepId}>
                  <button
                    type="button"
                    onClick={() => setSelected(candidate.stepId)}
                    aria-current={active ? "step" : undefined}
                    className={cx(
                      "flex w-full min-w-[200px] items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors lg:min-w-0",
                      active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent/50"
                    )}
                  >
                    <span
                      className={cx(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                        candidate.status === "succeeded" && "border-primary bg-primary text-primary-foreground",
                        (candidate.status === "failed" || candidate.status === "blocked") &&
                          "border-[color:var(--iw-danger)] text-[color:var(--iw-danger)]",
                        (candidate.status === "awaiting_input" || candidate.status === "partial") &&
                          "border-[color:var(--iw-warning)] text-[color:var(--iw-warning)]",
                        candidate.status === "in_progress" &&
                          "border-[color:var(--iw-info)] text-[color:var(--iw-info)]",
                        (candidate.status === "pending" ||
                          candidate.status === "rolled_back" ||
                          candidate.status === "skipped") &&
                          "border-border"
                      )}
                    >
                      <StepIcon step={candidate} />
                    </span>
                    <span className="flex-1 truncate font-medium">{candidate.label}</span>
                    {candidate.stepId === run.currentStep && !terminal ? (
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                        Now
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-col gap-4">
          <Panel
            title={`${step.ordinal}. ${step.label}`}
            description={step.description}
            actions={
              <PlatformBadge variant={stepStatusTone(step.status)}>
                {stepStatusLabel(step.status)}
              </PlatformBadge>
            }
          >
            <div className="flex flex-col gap-4 px-4 py-4">
              {step.detail ? <p className="text-sm leading-6">{step.detail}</p> : null}
              {step.failure ? (
                <p className="rounded-md border border-[color:var(--iw-danger)]/40 bg-[color:var(--iw-danger)]/10 px-3 py-2 text-sm">
                  <span className="font-mono text-xs">{step.failure.code}</span>
                  <br />
                  {step.failure.message}
                </p>
              ) : null}

              <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-[minmax(0,140px)_1fr]">
                <dt className="text-muted-foreground">Attempts</dt>
                <dd>{step.attempt}</dd>
                <dt className="text-muted-foreground">Started</dt>
                <dd>{formatTimestamp(step.startedAt)}</dd>
                <dt className="text-muted-foreground">Finished</dt>
                <dd>{formatTimestamp(step.finishedAt)}</dd>
                {step.input ? (
                  <>
                    <dt className="text-muted-foreground">Input</dt>
                    <dd className="font-mono text-[11px]">{step.input}</dd>
                  </>
                ) : null}
              </dl>

              {isCurrent ? (
                <div className="rounded-md border border-border bg-muted/40 px-3 py-3">
                  <StepForm run={run} step={step} onDone={() => router.refresh()} />
                </div>
              ) : (
                <p className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
                  {terminal
                    ? "This run is closed. No further steps can be executed."
                    : `Waiting for ${run.currentStep} to close before this step can run.`}
                </p>
              )}
            </div>
          </Panel>

          <Panel
            title="Coverage"
            description="Which domains the owning services report, and how fresh. Coverage is not quality."
          >
            <div className="px-4 py-4">
              <CoverageSection coverage={run.coverage} />
            </div>
          </Panel>

          <Panel title="Evidence" description="Recorded per step. Absence of evidence is reported, never inferred.">
            <div className="px-4 py-4">
              <EvidenceList step={step} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
