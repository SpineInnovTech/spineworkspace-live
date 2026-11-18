"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import type { WorkspaceTwinAnswer } from "@spineworkspace/contracts";
import type { ViewerFacts } from "@/components/shell/console-shell";
import { useBoardScope } from "@/lib/board-scope-context";
import { TwinApiError, readTwinSignals, submitTwinObjective } from "@/lib/twin-home-api";
import { ownsTwinRun } from "@/lib/twin-home-model";
import { TwinHomeView, type HistoryState, type HomeFilter } from "./twin-home-view";

const SESSION_NOTE = "Saved run history is retired. Answers confirmed in this session stay here until you leave.";

function sessionRun(question: string, answer: WorkspaceTwinAnswer, scope: { userId: string; tenantId: string; workspaceId: string }): IntelligenceRunRecord {
  return {
    runId: crypto.randomUUID(),
    workId: "session",
    tenantId: scope.tenantId,
    principalId: scope.userId,
    workspaceId: scope.workspaceId,
    intent: "chat",
    question,
    state: "completed",
    outcome: "answered",
    anchorIds: [],
    attempts: [],
    proposals: [],
    promptVersion: answer.version,
    policyVersion: "workspace-twin",
    persistence: "ephemeral",
    createdAt: new Date().toISOString(),
    result: {
      status: "answered",
      answer: answer.response,
      claims: answer.citations.filter((text) => text.trim()).map((text) => ({ text, evidenceIds: ["workspace-twin-citation"] })),
      uncertainty: "Not canonical authority. No external action was executed.",
      proposals: [],
    },
  };
}

export function TwinHomeClient({ viewer, links, authorityPanel, proposalPanel, canUseRuntime }: {
  viewer: ViewerFacts;
  links: Array<{ label: string; href: string }>;
  authorityPanel: ReactNode;
  proposalPanel?: ReactNode;
  canUseRuntime: boolean;
}) {
  const boardScope = useBoardScope();
  const [runs, setRuns] = useState<IntelligenceRunRecord[]>([]);
  const [selected, setSelected] = useState<IntelligenceRunRecord | null>(null);
  const [historyState, setHistoryState] = useState<HistoryState>("loading");
  const [historyMessage, setHistoryMessage] = useState("");
  const [entities, setEntities] = useState<Array<{ id: string; entityId: string; label: string }>>([]);
  const [entityId, setEntityId] = useState("");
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
  const { userId, tenantId, workspaceId, environment } = viewer;

  const refresh = useCallback(async () => {
    if (submitting.current) return;
    if (!canUseRuntime) {
      setHistoryState("denied");
      setHistoryMessage("Your current profile does not permit operational Twin reads.");
      setEntities([]);
      return;
    }
    if (!boardScope) {
      setHistoryState("error");
      setHistoryMessage("A current authorized workspace is required.");
      setEntities([]);
      return;
    }
    readAbort.current?.abort();
    const controller = new AbortController();
    readAbort.current = controller;
    const serial = ++readSerial.current;
    const epoch = scopeEpoch.current;
    setHistoryState((previous) => previous === "ready" ? "refreshing" : "loading");
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const data = await readTwinSignals(boardScope, controller.signal);
      if (serial !== readSerial.current || epoch !== scopeEpoch.current || controller.signal.aborted) return;
      setEntities(data.signals.map((row) => ({ id: row.id, entityId: row.entityId, label: `${row.label} · ${row.entityType}` })));
      setCheckedAt(new Date().toISOString());
      setHistoryState("ready");
      setHistoryMessage(data.signals.length ? SESSION_NOTE : `${SESSION_NOTE} No admitted records were returned in this workspace window.`);
    } catch (error) {
      if (serial !== readSerial.current || epoch !== scopeEpoch.current) return;
      setEntities([]);
      setCheckedAt(null);
      const kind = error instanceof TwinApiError ? error.kind : "error";
      setHistoryState(kind === "expired" || kind === "denied" ? kind : "error");
      setHistoryMessage(error instanceof TwinApiError ? error.message : "Admitted business records could not be verified.");
      if (kind === "expired" || kind === "denied") setRuns([]);
    } finally {
      clearTimeout(timeout);
    }
  }, [boardScope, canUseRuntime]);

  useEffect(() => {
    scopeEpoch.current++;
    setRuns([]); setSelected(null); setQuestion(""); setEvidence(""); setEntityId(""); setCheckedAt(null);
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
    if (submitting.current || !canUseRuntime || !boardScope || uncertain || historyState === "expired" || historyState === "denied") return;
    submitting.current = true;
    setBusy(true); setSubmissionMessage("");
    readSerial.current++;
    readAbort.current?.abort();
    const controller = new AbortController();
    writeAbort.current = controller;
    const epoch = scopeEpoch.current;
    const asked = question;
    const timeout = setTimeout(() => controller.abort(), 90_000);
    try {
      const answer = await submitTwinObjective(boardScope, question, evidence, controller.signal, undefined, entityId || undefined);
      if (epoch !== scopeEpoch.current) return;
      const record = sessionRun(asked, answer, { userId, tenantId, workspaceId });
      setRuns((current) => [record, ...current.filter((run) => ownsTwinRun({ userId, tenantId, workspaceId }, run))].slice(0, 20));
      setSelected(record); setFilter("all"); setQuestion(""); setEvidence("");
      setHistoryState("ready"); setHistoryMessage(SESSION_NOTE);
      setSubmissionMessage("Twin returned an answer. No external action was executed.");
    } catch (error) {
      if (epoch !== scopeEpoch.current) return;
      const issue = error instanceof TwinApiError ? error : null;
      setSubmissionMessage(issue?.message ?? "The request could not be validated.");
      setUncertain(issue?.kind === "unknown");
      if (issue?.kind === "expired" || issue?.kind === "denied") {
        setRuns([]); setSelected(null); setEntities([]); setCheckedAt(null); setHistoryState(issue.kind);
      }
    } finally {
      clearTimeout(timeout);
      if (epoch === scopeEpoch.current) { submitting.current = false; setBusy(false); }
    }
  }

  const scope = { userId, tenantId, workspaceId };
  return <TwinHomeView
    viewer={viewer} links={links} authorityPanel={authorityPanel} proposalPanel={proposalPanel}
    runs={runs.filter((run) => ownsTwinRun(scope, run))}
    selected={selected && ownsTwinRun(scope, selected) ? selected : null}
    historyState={historyState} historyMessage={historyMessage} durability="ephemeral" checkedAt={checkedAt}
    question={question} evidence={evidence} filter={filter} busy={busy}
    entities={entities} entityId={entityId} onEntity={setEntityId}
    businessContext={null}
    cursor={null} nextCursor={null} invalidCursor={false}
    permitted={canUseRuntime && Boolean(boardScope) && historyState !== "expired" && historyState !== "denied"}
    submissionMessage={submissionMessage} uncertain={uncertain}
    onQuestion={setQuestion} onEvidence={setEvidence} onFilter={setFilter} onSelect={setSelected}
    onRefresh={() => void refresh()} onSubmit={submit}
    onNewObjective={() => { setQuestion(""); setEvidence(""); setUncertain(false); setSubmissionMessage("The previous request still has an unconfirmed outcome. A new objective is a separate request, not a retry or cancellation."); }}
  />;
}
