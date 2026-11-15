"use client";

import Link from "next/link";
import type { FormEvent, ReactNode } from "react";
import { ArrowRight, ArrowUp, Check, Clock3, FileText, History, Info, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, X } from "lucide-react";
import { Button, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel, StatusPill, Textarea, type StatusTone } from "@spineworkspace/design-system/primitives";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import { describeTwinRun, summarizeTwinRuns, TWIN_EVIDENCE_LIMIT, TWIN_QUESTION_LIMIT } from "@/lib/twin-home-model";
import type { ViewerFacts } from "@/components/shell/console-shell";
import type { TwinContextRecordRef, TwinContextSummary } from "@/lib/twin/context-record";
import { TwinContextPicker } from "./twin-context-picker";
import styles from "./twin-home.module.css";

export type HomeFilter = "all" | "attention" | "progress" | "answers";
export type HistoryState = "loading" | "ready" | "refreshing" | "stale" | "error" | "expired" | "denied";
export interface TwinHomeViewProps {
  viewer: ViewerFacts;
  links: Array<{ label: string; href: string }>;
  authorityPanel: ReactNode;
  runs: IntelligenceRunRecord[];
  selected: IntelligenceRunRecord | null;
  historyState: HistoryState;
  historyMessage: string;
  durability: "durable" | "ephemeral" | null;
  checkedAt: string | null;
  question: string;
  evidence: string;
  contextRecord: TwinContextRecordRef | null;
  businessContext: TwinContextSummary | null;
  cursor: string | null;
  nextCursor: string | null;
  invalidCursor: boolean;
  filter: HomeFilter;
  busy: boolean;
  permitted: boolean;
  submissionMessage: string;
  uncertain: boolean;
  onQuestion: (value: string) => void;
  onEvidence: (value: string) => void;
  onContextRecord: (value: TwinContextRecordRef | null) => void;
  onFilter: (filter: HomeFilter) => void;
  onSelect: (run: IntelligenceRunRecord | null) => void;
  onRefresh: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onNewObjective: () => void;
}

const FILTERS: Array<{ id: HomeFilter; label: string }> = [
  { id: "all", label: "All recent" }, { id: "attention", label: "Needs attention" },
  { id: "progress", label: "In progress" }, { id: "answers", label: "Answers" },
];

function time(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function TwinHomeView(props: TwinHomeViewProps) {
  const { viewer, runs, selected, historyState, busy, permitted, question, evidence } = props;
  const counts = summarizeTwinRuns(runs);
  const hasHistory = historyState === "ready" || historyState === "refreshing" || historyState === "stale";
  const filtered = runs.filter((run) => {
    const state = describeTwinRun(run);
    return props.filter === "all" || (props.filter === "attention" && state.attention) || (props.filter === "progress" && state.inProgress) || (props.filter === "answers" && run.state === "completed" && run.outcome === "answered");
  });
  const canSend = permitted && !busy && !props.uncertain && question.trim().length >= 3 && question.trim().length <= TWIN_QUESTION_LIMIT && evidence.trim().length <= TWIN_EVIDENCE_LIMIT;
  const selectedState = selected ? describeTwinRun(selected) : null;

  return (
    <div className={styles.home}>
      <div className={styles.layout}>
        <div className={styles.primary}>
          <section className={styles.objective} aria-labelledby="twin-objective-heading">
            <div className={styles.eyebrow}><Sparkles size={15} aria-hidden="true" /> YOUR SHARED INTELLIGENCE</div>
            <h2 id="twin-objective-heading" className="font-display">What should we work on?</h2>
            <p className={styles.lead}>Start with an objective. Keep the context, decisions and evidence together.</p>
            <form onSubmit={props.onSubmit} className={styles.composer} aria-busy={busy}>
              <label className={styles.srOnly} htmlFor="twin-objective">Your objective for Twin</label>
              <Textarea
                id="twin-objective" value={question} onChange={(event) => props.onQuestion(event.target.value)}
                placeholder="Describe an objective, ask a question, or investigate an issue…"
                maxLength={TWIN_QUESTION_LIMIT} disabled={!permitted || busy} rows={3}
                aria-describedby="twin-request-scope twin-objective-length" className={styles.question}
              />
              <details className={styles.contextInput}>
                <summary><FileText size={14} aria-hidden="true" /> Add supporting context <span>Optional</span></summary>
                <label htmlFor="twin-evidence">Context supplied by you</label>
                <Textarea id="twin-evidence" value={evidence} onChange={(event) => props.onEvidence(event.target.value)}
                  placeholder="Paste the evidence Twin should use. Do not include passwords or credentials."
                  rows={4} maxLength={TWIN_EVIDENCE_LIMIT} disabled={!permitted || busy} />
                <p>Up to 4,000 characters of supporting text can accompany your selected business record.</p>
              </details>
              {permitted ? <TwinContextPicker
                key={JSON.stringify([viewer.tenantId, viewer.workspaceId, viewer.userId, viewer.profile])}
                value={props.contextRecord} onChange={props.onContextRecord} disabled={busy || props.uncertain}
              /> : null}
              <div className={styles.composerActions}>
                <span id="twin-objective-length" className={styles.length}>{question.length.toLocaleString()} / 2,000</span>
                <Button type="submit" disabled={!canSend} className={styles.send}>
                  {busy ? <LoaderCircle size={15} className={styles.spin} aria-hidden="true" /> : <ArrowUp size={15} aria-hidden="true" />}
                  {busy ? "Preparing a response" : "Ask Twin"}
                </Button>
              </div>
            </form>
            <p id="twin-request-scope" className={styles.scopeNote}><ShieldCheck size={14} aria-hidden="true" /> Uses your server-resolved identity and eligible model route. An answer is not an external action.</p>
            {!permitted ? <p role="status" className={styles.notice}>Your current access does not permit Twin requests. Review One Access for your effective permissions.</p> : null}
            {props.submissionMessage ? (
              <div role="status" aria-live="polite" className={styles.notice}>
                <Info size={15} aria-hidden="true" /><span>{props.submissionMessage}</span>
                {props.uncertain ? <Button type="button" variant="outline" size="sm" onClick={props.onNewObjective}>Start a separate objective</Button> : null}
              </div>
            ) : null}
            <div className={styles.starters} aria-label="Objective starting points">
              {["Summarize the context I provide", "Identify missing evidence", "Explain a blocked operation"].map((text) => (
                <Button type="button" variant="outline" size="sm" key={text} onClick={() => props.onQuestion(text)} disabled={!permitted || busy}>
                  {text}
                  <ArrowRight size={13} aria-hidden="true" />
                </Button>
              ))}
            </div>
          </section>

          <div className={styles.metrics} aria-label="Counts in the loaded history window">
            {([
              { label: "Recent runs", value: counts.loaded, icon: History, filter: "all" },
              { label: "Needs attention", value: counts.attention, icon: Info, filter: "attention" },
              { label: "In progress", value: counts.inProgress, icon: Clock3, filter: "progress" },
              { label: "Answers ready", value: counts.answers, icon: Check, filter: "answers" },
            ] as const).map((item) => (
              <button key={item.filter} type="button" className={styles.metric} onClick={() => props.onFilter(item.filter)} aria-pressed={props.filter === item.filter}>
                <span><item.icon size={15} aria-hidden="true" />{item.label}</span>
                <strong>{hasHistory ? item.value : "—"}</strong>
                <small>{hasHistory ? (historyState === "stale" ? "Last available window" : "Loaded window only") : historyState === "loading" ? "Loading source" : "Source unavailable"}</small>
              </button>
            ))}
          </div>

          <Panel title="Continue from recent work" description="Inspect the same Work reference and its latest available run. Opening a result does not replay it."
            actions={<Button type="button" variant="ghost" size="sm" onClick={props.onRefresh} disabled={busy || historyState === "loading" || historyState === "refreshing"} aria-label="Refresh your recent Twin runs"><RefreshCw size={14} className={historyState === "refreshing" ? styles.spin : undefined} aria-hidden="true" /> Refresh</Button>}>
            <div className={styles.filters} aria-label="Filter your recent Twin runs">
              {FILTERS.map((filter) => (
                <Button
                  type="button"
                  key={filter.id}
                  size="sm"
                  variant={props.filter === filter.id ? "default" : "ghost"}
                  onClick={() => props.onFilter(filter.id)}
                  aria-pressed={props.filter === filter.id}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
            {props.historyMessage ? <p role="status" className={styles.sourceIssue}>{props.historyMessage}</p> : null}
            {historyState === "loading" ? (
              <div className={styles.empty} role="status"><LoaderCircle size={20} className={styles.spin} aria-hidden="true" /><strong>Reading your recent runs</strong><span>No counts are assumed while the source is loading.</span></div>
            ) : !hasHistory ? (
              <div className={styles.empty}><History size={24} aria-hidden="true" /><strong>{historyState === "expired" ? "Sign in again to view history" : historyState === "denied" ? "History is not available with this access" : "History could not be loaded"}</strong><span>Unavailable is not the same as empty.</span></div>
            ) : filtered.length === 0 ? (
              <div className={styles.empty}><History size={24} aria-hidden="true" /><strong>{runs.length ? "No runs match this view" : "No runs for you in this history window"}</strong><span>{runs.length ? "Choose another filter to inspect the loaded records." : "Start an objective above. This is a recent window, not your complete Work history."}</span></div>
            ) : (
              <CoreTable className={styles.table}>
                <CoreTableHeader>
                  <CoreTableRow>
                    <CoreTableHead scope="col">Objective</CoreTableHead>
                    <CoreTableHead scope="col">State</CoreTableHead>
                    <CoreTableHead scope="col">Created</CoreTableHead>
                  </CoreTableRow>
                </CoreTableHeader>
                <CoreTableBody>
                  {filtered.map((run) => {
                    const status = describeTwinRun(run);
                    return (
                      <CoreTableRow key={run.runId} data-selected={selected?.runId === run.runId || undefined}>
                        <CoreTableCell>
                          <button type="button" onClick={() => props.onSelect(run)} aria-label={`Inspect run: ${run.question}`}>
                            <span>{run.question}</span>
                            <code>{run.workId}</code>
                          </button>
                        </CoreTableCell>
                        <CoreTableCell>
                          <StatusPill tone={status.tone as StatusTone}>{status.label}</StatusPill>
                        </CoreTableCell>
                        <CoreTableCell>
                          <time dateTime={run.createdAt} title={run.createdAt}>{time(run.createdAt)}</time>
                        </CoreTableCell>
                      </CoreTableRow>
                    );
                  })}
                </CoreTableBody>
              </CoreTable>
            )}
            <nav className={styles.pagination} aria-label="Twin history pages">
              {props.cursor || props.invalidCursor ? (
                busy ? <span aria-disabled="true">Newest runs</span> : <Link href="/intelligence/twin" prefetch={false}>Newest runs</Link>
              ) : null}
              {hasHistory && props.nextCursor ? (
                busy ? <span aria-disabled="true">Older runs</span> : <Link href={`/intelligence/twin?${new URLSearchParams({ cursor: props.nextCursor })}`} prefetch={false}>Older runs <ArrowRight size={13} aria-hidden="true" /></Link>
              ) : null}
            </nav>
            <div className={styles.sourceLine}><code>{hasHistory && !props.checkedAt ? "POST /api/v1/twin" : "GET /api/v1/twin"}</code><span>{props.checkedAt ? `History checked ${time(props.checkedAt)}` : hasHistory ? "Current response only" : "Not checked"}</span><span>Current principal · workspace history window</span></div>
            {props.durability === "ephemeral" ? <p className={styles.sourceIssue}>Durable storage is not available. A response can be shown in this session, but saved history and cross-session continuity are not guaranteed.</p> : null}
          </Panel>

          {selected && selectedState ? (
            <section className={styles.result} aria-labelledby="twin-result-title">
              <div className={styles.resultHeading}><div><span className={styles.eyebrow}>TWIN RESPONSE</span><h3 id="twin-result-title">{selected.question}</h3></div><Button type="button" variant="ghost" size="icon" onClick={() => props.onSelect(null)} aria-label="Close run details"><X size={16} /></Button></div>
              <div className={styles.resultMeta}><StatusPill tone={selectedState.tone}>{selectedState.label}</StatusPill><code>{selected.runId}</code><span>{selected.persistence === "durable" ? "Recorded durably" : "Session result only"}</span></div>
              {props.businessContext ? <div className={styles.businessContext}>
                <h4>Authorized business context</h4>
                <p>{props.businessContext.label}</p>
                <p>Source observed <time dateTime={props.businessContext.observedAt}>{time(props.businessContext.observedAt)}</time>{" · "}{props.businessContext.freshness}</p>
                <p>Context assembled <time dateTime={props.businessContext.assembledAt}>{time(props.businessContext.assembledAt)}</time></p>
              </div> : null}
              {selected.result ? <>
                <p className={styles.answer}>{selected.result.answer}</p>
                {selected.result.uncertainty ? <p className={styles.sourceIssue}>Uncertainty: {selected.result.uncertainty}</p> : null}
                {selected.result.claims.length ? <details className={styles.evidence}><summary>Inspect supporting evidence ({selected.result.claims.length})</summary><ul>{selected.result.claims.map((claim, index) => <li key={index}><p>{claim.text}</p><code>{claim.evidenceIds.join(" · ")}</code></li>)}</ul></details> : null}
              </> : <p className={styles.answer}>{selected.blockedReason ? `This run did not return an answer: ${selected.blockedReason.replaceAll("_", " ")}.` : "This run has no confirmed answer yet. Refresh the history to inspect its current state."}</p>}
              {selected.proposals.length ? <div className={styles.proposals}><h4>Suggested next steps</h4>{selected.proposals.map((item, index) => <div key={index}><p>{item.proposal.summary}</p><code>{item.proposal.capability}</code><span>{item.disposition === "rejected_destructive" ? "Rejected: destructive effect" : item.proposal.effect === "read" ? "Read-only suggestion" : "Requires a governed action plan"}</span></div>)}<p>Suggestions are not approvals or executed actions. Exact-plan approval and verified execution remain separate.</p></div> : null}
              <div className={styles.sourceLine}><span>Work <code>{selected.workId}</code></span><span>Policy <code>{selected.policyVersion}</code></span>{selected.route ? <span>Model <code>{selected.route.modelId}</code></span> : null}</div>
            </section>
          ) : null}
        </div>

        <aside className={styles.context} aria-label="Twin context and access">
          <Panel title="Acting context" description="Resolved by One Access, not by the browser.">
            <dl className={styles.facts}>
              <div><dt>Acting for</dt><dd>{viewer.userId}</dd></div>
              <div><dt>Organization</dt><dd>{viewer.tenantId}</dd></div>
              <div><dt>Workspace</dt><dd>{viewer.workspaceId}</dd></div>
              <div><dt>Environment</dt><dd>{viewer.environment}</dd></div>
              <div><dt>Profile</dt><dd>{viewer.profile}</dd></div>
            </dl>
            <div className={styles.accessNote}><ShieldCheck size={16} aria-hidden="true" /><p>One Twin. Authority narrows with delegation. No agent can grant itself more access.</p></div>
          </Panel>
          <Panel title="What is available here">
            <div className={styles.readinessItem}><strong>Objective requests</strong><span>Checked by the existing Twin runtime on each request.</span></div>
            <div className={styles.readinessItem}><strong>Business evidence</strong><span>Select an owned business record, supply supporting text, or use both. Access is rechecked when you submit.</span></div>
            <div className={styles.readinessItem}><strong>Domain roles</strong><StatusPill tone="neutral">Not yet bound</StatusPill><span>No domain permissions are assumed.</span></div>
            <div className={styles.readinessItem}><strong>External actions</strong><span>Not executed from this Home. A model response is not readback verification.</span></div>
          </Panel>
          {props.links.length ? <Panel title="Your platform"><div className={styles.links}>{props.links.map((link) => <Link key={link.href} href={link.href}>{link.label}<ArrowRight size={14} aria-hidden="true" /></Link>)}</div></Panel> : null}
          <details className={styles.authority}><summary>Inspect authority & domain access</summary>{props.authorityPanel}</details>
        </aside>
      </div>
    </div>
  );
}
