"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Clock,
  Database,
  Loader2,
  Plus,
  ShieldQuestion,
  Trash2,
  XCircle,
} from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Separator,
  StatusPill,
  Textarea,
  TwinContextAssembly,
  TwinInvocation,
  type AssemblySource,
  type StatusTone,
} from "@spineworkspace/design-system";

interface TwinAnswer {
  status: "answered" | "insufficient_evidence";
  answer: string;
  claims: Array<{ text: string; evidenceIds: string[] }>;
  uncertainty: string;
  proposals: Array<{ summary: string; capability: string; effect: "read" | "write" | "destructive" }>;
}

interface ProposalDisposition {
  proposal: { summary: string; capability: string; effect: "read" | "write" | "destructive" };
  disposition: "queued_for_approval" | "read_only_suggestion" | "rejected_destructive";
  note: string;
}

interface RunAttempt {
  attemptId: string;
  state: string;
  latencyMs?: number;
  usage: "unknown" | { inputTokens?: number; outputTokens?: number };
  error?: { reason: string; message: string };
}

interface IntelligenceRunRecord {
  runId: string;
  workId: string;
  intent: string;
  question: string;
  state: string;
  outcome: "answered" | "insufficient_evidence" | "blocked" | "failed";
  blockedReason?: string;
  message?: string;
  route?: { routeId: string; modelId: string; providerId: string; sourceKind: string; executionMode: string };
  contextVersion?: string;
  anchorIds: string[];
  attempts: RunAttempt[];
  result?: TwinAnswer;
  proposals: ProposalDisposition[];
  promptVersion: string;
  policyVersion: string;
  persistence: "durable" | "ephemeral";
  createdAt: string;
  completedAt?: string;
}

interface TwinResponse {
  record: IntelligenceRunRecord;
  blocked?: { reason: string; message: string };
  durability: "durable" | "ephemeral";
}

interface AnchorDraft {
  key: string;
  label: string;
  text: string;
  source: string;
}

const fetcher = async (url: string) => {
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
};

const OUTCOME_TONE: Record<string, StatusTone> = {
  answered: "success",
  insufficient_evidence: "warning",
  blocked: "warning",
  failed: "danger",
};

const DISPOSITION_TONE: Record<ProposalDisposition["disposition"], StatusTone> = {
  read_only_suggestion: "info",
  queued_for_approval: "warning",
  rejected_destructive: "danger",
};

const DISPOSITION_LABEL: Record<ProposalDisposition["disposition"], string> = {
  read_only_suggestion: "read-only suggestion",
  queued_for_approval: "queued for approval",
  rejected_destructive: "rejected — destructive",
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString();
}

function usageLabel(usage: RunAttempt["usage"]): string {
  if (usage === "unknown") return "usage unknown";
  const parts: string[] = [];
  if (usage.inputTokens !== undefined) parts.push(`${usage.inputTokens} in`);
  if (usage.outputTokens !== undefined) parts.push(`${usage.outputTokens} out`);
  return parts.length > 0 ? parts.join(" · ") : "usage unknown";
}

export function TwinWorkbench() {
  const [question, setQuestion] = useState("");
  const [anchors, setAnchors] = useState<AnchorDraft[]>([]);
  const [draft, setDraft] = useState({ label: "", text: "", source: "" });
  const [pending, setPending] = useState(false);
  const [response, setResponse] = useState<TwinResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, mutate, isLoading } = useSWR<{
    runs: IntelligenceRunRecord[];
    durability: "durable" | "ephemeral";
  }>("/api/v1/twin", fetcher, { revalidateOnFocus: false });

  const activeRun = response?.record ?? null;
  const durability = response?.durability ?? data?.durability;

  const assemblySources: AssemblySource[] = useMemo(
    () =>
      anchors.map((anchor) => ({
        id: anchor.key,
        label: anchor.label,
        detail: anchor.source || undefined,
      })),
    [anchors]
  );

  function addAnchor() {
    const label = draft.label.trim();
    if (!label) return;
    setAnchors((current) => [
      ...current,
      { key: `e${current.length + 1}`, label, text: draft.text.trim(), source: draft.source.trim() },
    ]);
    setDraft({ label: "", text: "", source: "" });
  }

  async function submit() {
    const trimmed = question.trim();
    if (trimmed.length < 3 || pending) return;

    setPending(true);
    setError(null);
    try {
      const result = await fetch("/api/v1/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          anchors: anchors.map((anchor) => ({
            id: anchor.key,
            label: anchor.label,
            text: anchor.text,
            source: anchor.source || "operator",
          })),
        }),
      });

      const payload = await result.json();
      if (!result.ok) {
        setError(typeof payload?.error === "string" ? payload.error : `Request failed (${result.status})`);
        return;
      }
      setResponse(payload as TwinResponse);
      await mutate();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The Twin request could not be completed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6 pb-24">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl text-foreground">Twin</h1>
          <StatusPill tone={durability === "durable" ? "success" : "warning"}>
            {durability === "durable" ? "Run history durable" : "Run history process-scoped"}
          </StatusPill>
        </div>
        <p className="max-w-2xl text-sm text-muted-foreground text-pretty">
          Ask a question against evidence you attach. The Twin resolves your current authority and a
          connected model route on the server, then returns a validated answer whose claims must cite
          that evidence. It cannot approve or execute anything.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Intent</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="twin-question">What should the Twin work on?</Label>
                <Textarea
                  id="twin-question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Summarize the open risks on this account and say what evidence is missing."
                  rows={3}
                  maxLength={2000}
                />
              </div>

              <Separator />

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <Label>Evidence</Label>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {anchors.length} attached
                  </span>
                </div>
                <p className="text-xs text-muted-foreground text-pretty">
                  Only what you attach here is sent to the model. Every claim must cite one of these ids,
                  and any number a claim states must appear in the evidence it cites.
                </p>

                {anchors.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {anchors.map((anchor) => (
                      <li
                        key={anchor.key}
                        className="flex items-start justify-between gap-3 rounded-md border bg-muted/40 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs text-foreground">{anchor.label}</p>
                          <p className="truncate font-mono text-[11px] text-muted-foreground">
                            {anchor.key} · {anchor.source || "operator"}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove evidence ${anchor.label}`}
                          onClick={() =>
                            setAnchors((current) => current.filter((entry) => entry.key !== anchor.key))
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="flex flex-col gap-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      value={draft.label}
                      onChange={(event) => setDraft((current) => ({ ...current, label: event.target.value }))}
                      placeholder="Evidence label"
                      aria-label="Evidence label"
                    />
                    <Input
                      value={draft.source}
                      onChange={(event) => setDraft((current) => ({ ...current, source: event.target.value }))}
                      placeholder="Source"
                      aria-label="Evidence source"
                    />
                  </div>
                  <Textarea
                    value={draft.text}
                    onChange={(event) => setDraft((current) => ({ ...current, text: event.target.value }))}
                    placeholder="Evidence text the Twin may cite"
                    aria-label="Evidence text"
                    rows={2}
                  />
                  <div className="flex justify-end">
                    <Button type="button" variant="outline" size="sm" onClick={addAnchor}>
                      <Plus className="size-3.5" />
                      Add evidence
                    </Button>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <TwinInvocation onAsk={submit} contextLabel="this question" />
                {pending ? (
                  <span className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
                    <Loader2 className="size-3.5 animate-spin" />
                    Resolving route and running the model
                  </span>
                ) : null}
              </div>

              {error ? (
                <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  <XCircle className="mt-0.5 size-3.5 shrink-0" />
                  {error}
                </p>
              ) : null}
            </CardContent>
          </Card>

          {activeRun ? (
            <RunResult run={activeRun} blocked={response?.blocked} sources={assemblySources} />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
                <ShieldQuestion className="size-5 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No run yet. Ask a question to see the answer, its evidence and its provenance.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-foreground">Run history</h2>
            <Button type="button" variant="ghost" size="sm" onClick={() => mutate()}>
              Refresh
            </Button>
          </div>

          {isLoading ? (
            <p className="text-xs text-muted-foreground" role="status">
              Loading runs
            </p>
          ) : null}

          {!isLoading && (data?.runs.length ?? 0) === 0 ? (
            <p className="rounded-md border border-dashed px-3 py-4 text-xs text-muted-foreground">
              No runs recorded for this tenant yet.
            </p>
          ) : null}

          <ul className="flex flex-col gap-2">
            {(data?.runs ?? []).map((run) => (
              <li key={run.runId}>
                <button
                  type="button"
                  onClick={() =>
                    setResponse({ record: run, durability: data?.durability ?? "ephemeral" })
                  }
                  className="w-full rounded-md border bg-card px-3 py-2 text-left transition-colors hover:bg-accent"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusPill tone={OUTCOME_TONE[run.outcome] ?? "neutral"}>{run.outcome.replace(/_/g, " ")}</StatusPill>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {run.attempts[0]?.latencyMs !== undefined ? `${run.attempts[0].latencyMs}ms` : "—"}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-foreground">{run.question}</p>
                  <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">
                    {run.route ? `${run.route.providerId}/${run.route.modelId}` : (run.blockedReason ?? "no route")}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}

function RunResult({
  run,
  blocked,
  sources,
}: {
  run: IntelligenceRunRecord;
  blocked?: { reason: string; message: string };
  sources: AssemblySource[];
}) {
  const attempt = run.attempts[0];
  const tone = OUTCOME_TONE[run.outcome] ?? "neutral";

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-sm">Result</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill tone={tone}>{run.outcome.replace(/_/g, " ")}</StatusPill>
          {run.route ? (
            <span className="font-mono text-[11px] text-muted-foreground">
              {run.route.providerId}/{run.route.modelId}
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {run.outcome === "blocked" || run.outcome === "failed" ? (
          <div className="flex flex-col gap-2 rounded-md border border-warning/40 bg-warning/10 px-3 py-3">
            <p className="flex items-center gap-2 text-sm font-medium text-warning">
              <Ban className="size-4" />
              {(blocked?.reason ?? run.blockedReason ?? "blocked").replace(/_/g, " ")}
            </p>
            <p className="text-xs text-foreground">{blocked?.message ?? run.message}</p>
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <ArrowRight className="mt-0.5 size-3 shrink-0" />
              {remediationFor(blocked?.reason ?? run.blockedReason)}
            </p>
          </div>
        ) : null}

        {run.result ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-foreground text-pretty">{run.result.answer}</p>

            {run.result.claims.length > 0 ? (
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Claims</h3>
                <ul className="flex flex-col gap-1.5">
                  {run.result.claims.map((claim, index) => (
                    <li key={index} className="flex items-start gap-2 text-xs text-foreground">
                      <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-success" />
                      <span>
                        {claim.text}
                        <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">
                          [{claim.evidenceIds.join(", ")}]
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {run.result.uncertainty ? (
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Uncertainty
                </h3>
                <p className="text-xs text-muted-foreground">{run.result.uncertainty}</p>
              </section>
            ) : null}

            {run.proposals.length > 0 ? (
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Proposals
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {run.proposals.map((entry, index) => (
                    <li
                      key={index}
                      className="flex flex-col gap-1 rounded-md border bg-muted/40 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-foreground">{entry.proposal.summary}</span>
                        <StatusPill tone={DISPOSITION_TONE[entry.disposition]}>
                          {DISPOSITION_LABEL[entry.disposition]}
                        </StatusPill>
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {entry.proposal.capability} · {entry.proposal.effect}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{entry.note}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-muted-foreground">
                  A proposal is not authority. Nothing here has been prepared, approved or executed.
                </p>
              </section>
            ) : null}

            {sources.length > 0 ? (
              <TwinContextAssembly
                sources={sources}
                summary={`Based on ${sources.length} attached evidence item${sources.length === 1 ? "" : "s"}`}
              />
            ) : null}
          </div>
        ) : null}

        <Separator />

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Run</dt>
            <dd className="truncate font-mono text-foreground">{run.runId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Work</dt>
            <dd className="truncate font-mono text-foreground">{run.workId}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Context version</dt>
            <dd className="font-mono text-foreground">{run.contextVersion ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Evidence</dt>
            <dd className="font-mono text-foreground">{run.anchorIds.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Usage</dt>
            <dd className="flex items-center gap-1 font-mono text-foreground">
              <Database className="size-3 text-muted-foreground" />
              {usageLabel(attempt?.usage ?? "unknown")}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Recorded</dt>
            <dd className="flex items-center gap-1 font-mono text-foreground">
              <Clock className="size-3 text-muted-foreground" />
              {formatTime(run.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Prompt / policy</dt>
            <dd className="truncate font-mono text-foreground">
              {run.promptVersion} · {run.policyVersion}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Persistence</dt>
            <dd className="font-mono text-foreground">{run.persistence}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Latency</dt>
            <dd className="font-mono text-foreground">
              {attempt?.latencyMs !== undefined ? `${attempt.latencyMs}ms` : "—"}
            </dd>
          </div>
        </dl>

        {attempt?.error ? (
          <p className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11px] text-destructive">
            <AlertTriangle className="mt-0.5 size-3 shrink-0" />
            {attempt.error.reason}: {attempt.error.message}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function remediationFor(reason?: string): string {
  switch (reason) {
    case "activation_required":
      return "Connect a model provider in Platform → Connectors and select a model on that connection.";
    case "credential_unavailable":
      return "The connection has no stored server credential. Reconnect the provider to restore it.";
    case "route_unavailable":
      return "No connected route currently satisfies this task. Check connection health and the selected model.";
    case "catalog_unavailable":
      return "The models.dev catalogue could not be reached. Retry shortly.";
    case "no_context":
      return "Attach at least one evidence item. The Twin will not answer without authorized evidence.";
    case "host_handoff_required":
      return "This route executes in the connected host. Continue the request there.";
    case "output_invalid":
    case "unsupported_citation":
      return "The model reply failed validation and was rejected. Retry, or attach clearer evidence.";
    case "provider_error":
      return "The provider call failed. Retry; if it persists, check the connection.";
    case "authorization_denied":
      return "This request has no verified principal or tenant. Sign in again.";
    default:
      return "Review the run record for the exact reason.";
  }
}
