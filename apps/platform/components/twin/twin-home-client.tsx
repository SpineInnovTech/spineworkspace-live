"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import type { ViewerFacts } from "@/components/shell/console-shell";
import { TwinApiError, readTwinHistory, submitTwinObjective } from "@/lib/twin-home-api";
import { ownsTwinRun } from "@/lib/twin-home-model";
import { TwinHomeView, type HistoryState, type HomeFilter } from "./twin-home-view";

export function TwinHomeClient({ viewer, links, authorityPanel, canUseRuntime }: {
  viewer: ViewerFacts;
  links: Array<{ label: string; href: string }>;
  authorityPanel: ReactNode;
  canUseRuntime: boolean;
}) {
  const [runs, setRuns] = useState<IntelligenceRunRecord[]>([]);
  const [selected, setSelected] = useState<IntelligenceRunRecord | null>(null);
  const [historyState, setHistoryState] = useState<HistoryState>("loading");
  const [historyMessage, setHistoryMessage] = useState("");
  const [durability, setDurability] = useState<"durable" | "ephemeral" | null>(null);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [evidence, setEvidence] = useState("");
  const [filter, setFilter] = useState<HomeFilter>("all");
  const [busy, setBusy] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const readAbort = useRef<AbortController | null>(null);
  const writeAbort = useRef<AbortController | null>(null);
  const readSerial = useRef(0);
  const scopeEpoch = useRef(0);
  const submitting = useRef(false);
  const { userId, tenantId, environment } = viewer;

  const refresh = useCallback(async () => {
    if (submitting.current) return;
    if (!canUseRuntime) {
      setHistoryState("denied");
      setHistoryMessage("Your current profile does not permit operational Twin reads.");
      return;
    }
    readAbort.current?.abort();
    const controller = new AbortController();
    readAbort.current = controller;
    const serial = ++readSerial.current;
    const epoch = scopeEpoch.current;
    setHistoryState((previous) => previous === "ready" ? "refreshing" : "loading");
    setHistoryMessage("");
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const data = await readTwinHistory({ userId, tenantId }, controller.signal);
      if (serial !== readSerial.current || epoch !== scopeEpoch.current || controller.signal.aborted) return;
      setRuns(data.runs);
      setDurability(data.durability);
      setCheckedAt(new Date().toISOString());
      setHistoryState("ready");
      setSelected((previous) => previous ? data.runs.find((run) => run.runId === previous.runId) ?? null : null);
    } catch (error) {
      if (serial !== readSerial.current || epoch !== scopeEpoch.current) return;
      setRuns([]);
      setSelected(null);
      setCheckedAt(null);
      setDurability(null);
      setHistoryState(error instanceof TwinApiError && (error.kind === "expired" || error.kind === "denied") ? error.kind : "error");
      setHistoryMessage(error instanceof TwinApiError ? error.message : "History did not respond. Refresh to retry this read; no empty result has been assumed.");
    } finally {
      clearTimeout(timeout);
    }
  }, [userId, tenantId, canUseRuntime]);

  useEffect(() => {
    scopeEpoch.current++;
    setRuns([]); setSelected(null); setQuestion(""); setEvidence(""); setCheckedAt(null);
    setSubmissionMessage(""); setUncertain(false); setBusy(false); submitting.current = false;
    void refresh();
    return () => {
      scopeEpoch.current++;
      readSerial.current++;
      readAbort.current?.abort();
      writeAbort.current?.abort();
    };
  }, [refresh, environment]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !canUseRuntime || uncertain || historyState === "expired" || historyState === "denied") return;
    submitting.current = true;
    setBusy(true); setSubmissionMessage("");
    // An older GET must never overwrite the response to this newer submission.
    readSerial.current++;
    readAbort.current?.abort();
    const controller = new AbortController();
    writeAbort.current = controller;
    const epoch = scopeEpoch.current;
    const timeout = setTimeout(() => controller.abort(), 60_000);
    try {
      const record = await submitTwinObjective({ userId, tenantId }, question, evidence, controller.signal);
      if (epoch !== scopeEpoch.current) return;
      setRuns((previous) => [record, ...previous.filter((run) => run.runId !== record.runId && ownsTwinRun({ userId, tenantId }, run))].slice(0, 20));
      setSelected(record); setFilter("all"); setDurability(record.persistence); setHistoryState("ready");
      setHistoryMessage(""); setQuestion(""); setEvidence("");
      setSubmissionMessage(record.outcome === "answered" ? "Twin returned an answer. No external action was executed." : "Twin returned an explicit result. Inspect its state and evidence below.");
    } catch (error) {
      if (epoch !== scopeEpoch.current) return;
      const issue = error instanceof TwinApiError ? error : null;
      setSubmissionMessage(issue?.message ?? (error instanceof Error ? error.message : "The request could not be validated."));
      setUncertain(issue?.kind === "unknown");
      if (issue?.kind === "expired" || issue?.kind === "denied") {
        setRuns([]); setSelected(null); setCheckedAt(null); setDurability(null); setHistoryState(issue.kind);
      } else {
        setHistoryState((previous) => previous === "loading" || previous === "refreshing" ? "error" : previous);
      }
    } finally {
      clearTimeout(timeout);
      if (epoch === scopeEpoch.current) { submitting.current = false; setBusy(false); }
    }
  }

  return <TwinHomeView
    viewer={viewer} links={links} authorityPanel={authorityPanel}
    runs={runs.filter((run) => ownsTwinRun({ userId, tenantId }, run))}
    selected={selected && ownsTwinRun({ userId, tenantId }, selected) ? selected : null}
    historyState={historyState} historyMessage={historyMessage} durability={durability} checkedAt={checkedAt}
    question={question} evidence={evidence} filter={filter} busy={busy}
    permitted={canUseRuntime && historyState !== "expired" && historyState !== "denied"}
    submissionMessage={submissionMessage} uncertain={uncertain}
    onQuestion={setQuestion} onEvidence={setEvidence} onFilter={setFilter} onSelect={setSelected}
    onRefresh={() => void refresh()} onSubmit={submit}
    onNewObjective={() => { setQuestion(""); setEvidence(""); setUncertain(false); setSubmissionMessage("The previous request still has an unconfirmed outcome. A new objective is a separate request, not a retry or cancellation."); }}
  />;
}
