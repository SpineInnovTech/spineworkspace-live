"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUp, FileText, History, Info, LoaderCircle, Plus, RefreshCw, ShieldCheck, X } from "lucide-react";
import { Button, Panel, StatusPill, Textarea, type StatusTone } from "@spineworkspace/design-system";
import type { IntelligenceRunRecord } from "@spineworkspace/cloudflare-adapters";
import { describeTwinRun, summarizeTwinRuns, TWIN_EVIDENCE_LIMIT, TWIN_QUESTION_LIMIT } from "@/lib/twin-home-model";
import type { ViewerFacts } from "@/components/shell/console-shell";
import type { TwinContextSummary } from "@/lib/twin/context-record";
import styles from "./twin-home.module.css";

export type HomeFilter = "all" | "attention" | "progress" | "answers";
export type HistoryState = "loading" | "ready" | "refreshing" | "stale" | "error" | "expired" | "denied";
export interface TwinHomeViewProps {
  viewer: ViewerFacts;
  links: Array<{ label: string; href: string }>;
  authorityPanel: ReactNode;
  proposalPanel?: ReactNode;
  runs: IntelligenceRunRecord[];
  selected: IntelligenceRunRecord | null;
  historyState: HistoryState;
  historyMessage: string;
  durability: "durable" | "ephemeral" | null;
  checkedAt: string | null;
  question: string;
  evidence: string;
  entities?: Array<{ id: string; entityId: string; label: string }>;
  entityId?: string;
  onEntity?: (entityId: string) => void;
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
  onFilter: (filter: HomeFilter) => void;
  onSelect: (run: IntelligenceRunRecord | null) => void;
  onRefresh: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onNewObjective: () => void;
}

const FILTERS: Array<{ id: HomeFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "attention", label: "Attention" },
  { id: "progress", label: "In progress" },
  { id: "answers", label: "Answers" },
];

const FIXED_LINKS = [
  { label: "Model routing", href: "/intelligence/routing" },
  { label: "Knowledge", href: "/context/knowledge" },
  { label: "Contributors", href: "/intelligence/twin/agents" },
];

function time(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function suggestionLabel(item: IntelligenceRunRecord["proposals"][number]) {
  if (item.disposition === "rejected_destructive") return "Rejected: destructive effect. Not an approval.";
  if (item.proposal.effect === "read") return "Read-only suggestion. Not an approval.";
  return "Suggestion. Requires a governed action plan. Not an approval.";
}

function historyEmptyCopy(state: HistoryState) {
  if (state === "expired") return { title: "Sign in again to view history", detail: "Unavailable is not the same as empty." };
  if (state === "denied") return { title: "History is not available with this access", detail: "Unavailable is not the same as empty." };
  return { title: "History could not be loaded", detail: "Unavailable is not the same as empty." };
}

export function TwinHomeView(props: TwinHomeViewProps) {
  const { viewer, runs, selected, historyState, busy, permitted, question, evidence } = props;
  const [search, setSearch] = useState("");
  const counts = summarizeTwinRuns(runs);
  const hasHistory = historyState === "ready" || historyState === "refreshing" || historyState === "stale";
  const query = search.trim().toLowerCase();
  const filtered = runs.filter((run) => {
    const state = describeTwinRun(run);
    return props.filter === "all" || (props.filter === "attention" && state.attention) || (props.filter === "progress" && state.inProgress) || (props.filter === "answers" && run.state === "completed" && run.outcome === "answered");
  });
  const visible = filtered.filter((run) => !query || run.question.toLowerCase().includes(query) || run.workId.toLowerCase().includes(query));
  const canSend = permitted && !busy && !props.uncertain && question.trim().length >= 3 && question.trim().length <= TWIN_QUESTION_LIMIT && evidence.trim().length <= TWIN_EVIDENCE_LIMIT;
  const selectedState = selected ? describeTwinRun(selected) : null;
  const countFor = (filter: HomeFilter) => filter === "all" ? counts.loaded : filter === "attention" ? counts.attention : filter === "progress" ? counts.inProgress : counts.answers;
  const links = [...FIXED_LINKS, ...props.links].filter((link, index, all) => all.findIndex((item) => item.href === link.href) === index);

  return (
    <div className={styles.home}>
      <h1 className={styles.srOnly}>AI Home</h1>
      <div className={styles.shell}>
        <aside className={styles.chats} aria-label="Chats">
          <div className={styles.chatHead}>
            <button type="button" className={styles.newChat} onClick={() => props.onSelect(null)} disabled={busy}>
              <Plus size={15} aria-hidden="true" /> New chat
            </button>
            <button type="button" className={styles.iconButton} onClick={props.onRefresh} disabled={busy || historyState === "loading" || historyState === "refreshing"} aria-label="Refresh your recent Twin runs">
              <RefreshCw size={14} className={historyState === "refreshing" ? styles.spin : undefined} aria-hidden="true" />
            </button>
          </div>
          <label className={styles.searchLabel}>
            <span className={styles.srOnly}>Search loaded chats</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search loaded chats" disabled={!hasHistory} />
          </label>
          <p className={styles.searchNote}>Searches this loaded window only.</p>
          <div className={styles.filters} role="group" aria-label="Filter your recent Twin runs">
            {FILTERS.map((filter) => (
              <button type="button" key={filter.id} onClick={() => props.onFilter(filter.id)} aria-pressed={props.filter === filter.id}>
                {filter.label}{hasHistory ? ` ${countFor(filter.id)}` : ""}
              </button>
            ))}
          </div>
          <div className={styles.chatList} data-history-state={historyState}>
            {props.historyMessage ? <p role="status" className={styles.sourceIssue}>{props.historyMessage}</p> : null}
            {historyState === "loading" ? (
              <div className={styles.empty} role="status"><LoaderCircle size={18} className={styles.spin} aria-hidden="true" /><strong>Reading your recent runs</strong><span>No counts are assumed while the source is loading.</span></div>
            ) : !hasHistory ? (
              <div className={styles.empty}><History size={20} aria-hidden="true" /><strong>{historyEmptyCopy(historyState).title}</strong><span>{historyEmptyCopy(historyState).detail}</span></div>
            ) : visible.length === 0 ? (
              <div className={styles.empty}><History size={20} aria-hidden="true" /><strong>{query ? "No chats match this search in this session" : runs.length ? "No runs match this view" : "No answers in this session"}</strong><span>{query ? "Clear the search to see this session." : runs.length ? "Choose another filter to inspect this session." : "Start an objective. Saved run history is not loaded from the retired Twin route."}</span></div>
            ) : visible.map((run) => {
              const status = describeTwinRun(run);
              const current = selected?.runId === run.runId;
              return (
                <button type="button" key={run.runId} className={styles.chatRow} aria-current={current ? "true" : undefined} data-selected={current || undefined} onClick={() => props.onSelect(run)} aria-label={`Inspect run: ${run.question}`}>
                  <span>{run.question}</span>
                  <StatusPill tone={status.tone as StatusTone}>{status.label}</StatusPill>
                  <time dateTime={run.createdAt} title={run.createdAt}>{time(run.createdAt)}</time>
                </button>
              );
            })}
          </div>
          <footer className={styles.chatFoot}>
            <nav className={styles.pagination} aria-label="Twin history pages">
              {props.cursor || props.invalidCursor ? (
                busy ? <span aria-disabled="true">Newest runs</span> : <Link href="/intelligence/twin" prefetch={false}>Newest runs</Link>
              ) : null}
              {hasHistory && props.nextCursor ? (
                busy ? <span aria-disabled="true">Older runs</span> : <Link href={`/intelligence/twin?${new URLSearchParams({ cursor: props.nextCursor })}`} prefetch={false}>Older runs <ArrowRight size={13} aria-hidden="true" /></Link>
              ) : null}
            </nav>
            <div className={styles.sourceLine}><code>POST /api/v1/workspace-twin/ask</code><span>{props.checkedAt ? `Records checked ${time(props.checkedAt)}` : "Records not checked"}</span></div>
            {props.durability === "ephemeral" ? <p className={styles.sourceIssue}>Durable storage is not available. A response can be shown in this session, but saved history and cross-session continuity are not guaranteed.</p> : null}
          </footer>
        </aside>

        <section className={styles.thread} aria-label="Conversation">
          <header className={styles.threadBar}>
            <div className={styles.threadTitle}>
              <p className={styles.eyebrow}>AI Home</p>
              <h2 id="twin-objective-heading">{selected ? selected.question : "What should we work on?"}</h2>
            </div>
            <div className={styles.modelLine}>
              {selected?.route?.modelId ? (
                <p>This run used <code>{selected.route.modelId}</code>.</p>
              ) : (
                <p>{selected ? "This service did not report a model route." : "The workspace Twin service chooses the model route when you send."} <Link href="/intelligence/routing">Review model routing</Link></p>
              )}
              {selected ? <button type="button" className={styles.iconButton} onClick={() => props.onSelect(null)} aria-label="Close run details"><X size={16} aria-hidden="true" /></button> : null}
            </div>
          </header>

          <div className={styles.transcript} data-thread={selected ? "run" : "empty"}>
            {selected && selectedState ? (
              <>
                <article className={styles.userMsg}>
                  <p className={styles.msgRole}>You</p>
                  <p>{selected.question}</p>
                </article>
                <article className={styles.assistantMsg}>
                  <div className={styles.msgHead}>
                    <p className={styles.msgRole}>Twin</p>
                    <StatusPill tone={selectedState.tone}>{selectedState.label}</StatusPill>
                    <span>{selected.persistence === "durable" ? "Recorded durably" : "Session result only"}</span>
                  </div>
                  {selected.result ? (
                    <>
                      <p className={styles.answer}>{selected.result.answer}</p>
                      {selected.result.uncertainty ? <p className={styles.sourceIssue}>Uncertainty: {selected.result.uncertainty}</p> : null}
                    </>
                  ) : (
                    <p className={styles.answer}>{selected.blockedReason ? `This run did not return an answer: ${selected.blockedReason.replaceAll("_", " ")}.` : "This run has no confirmed answer yet. Refresh the history to inspect its current state."}</p>
                  )}
                  <p className={styles.metaLine}>{selected.workId === "session" ? <span>Session answer only</span> : <span>Work <code>{selected.workId}</code></span>}<span>Policy <code>{selected.policyVersion}</code></span></p>
                </article>
              </>
            ) : (
              <div className={styles.welcome}>
                <p>Start with an objective. Context, decisions, and evidence stay with the run.</p>
                <div className={styles.starters} aria-label="Objective starting points">
                  {["Summarize the context I provide", "Identify missing evidence", "Explain a blocked operation"].map((text) => (
                    <button type="button" key={text} onClick={() => props.onQuestion(text)} disabled={!permitted || busy}>{text}<ArrowRight size={13} aria-hidden="true" /></button>
                  ))}
                </div>
              </div>
            )}
            {!permitted ? <p role="status" className={styles.notice}>Your current access does not permit Twin requests. Review One Access for your effective permissions.</p> : null}
            {props.submissionMessage ? (
              <div role="status" aria-live="polite" className={styles.notice}>
                <Info size={15} aria-hidden="true" /><span>{props.submissionMessage}</span>
                {props.uncertain ? <Button type="button" variant="outline" size="sm" onClick={props.onNewObjective}>Start a separate objective</Button> : null}
              </div>
            ) : null}
          </div>

          <form onSubmit={props.onSubmit} className={styles.composer} aria-busy={busy}>
            <label className={styles.srOnly} htmlFor="twin-objective">Your objective for Twin</label>
            <Textarea
              id="twin-objective" value={question} onChange={(event) => props.onQuestion(event.target.value)}
              placeholder="Message Twin…"
              maxLength={TWIN_QUESTION_LIMIT} disabled={!permitted || busy} rows={2}
              aria-describedby="twin-request-scope twin-objective-length" className={styles.question}
            />
            <details className={styles.contextInput}>
              <summary><FileText size={14} aria-hidden="true" /> Add supporting context <span>Optional</span></summary>
              <label htmlFor="twin-evidence">Context supplied by you</label>
              <Textarea id="twin-evidence" value={evidence} onChange={(event) => props.onEvidence(event.target.value)}
                placeholder="Paste the evidence Twin should use. Do not include passwords or credentials."
                rows={3} maxLength={TWIN_EVIDENCE_LIMIT} disabled={!permitted || busy} />
              <p>Up to 4,000 characters of supporting text can accompany your selected business record.</p>
            </details>
            {props.entities ? (
              <label className={styles.entitySelect}>
                Admitted business record
                <select aria-label="Admitted business record" value={props.entityId ?? ""} onChange={(event) => props.onEntity?.(event.target.value)} disabled={!permitted || busy || props.uncertain}>
                  <option value="">No business record selected</option>
                  {props.entities.map((row) => <option key={row.id} value={row.entityId}>{row.label}</option>)}
                </select>
              </label>
            ) : null}
            <div className={styles.composerActions}>
              <span id="twin-objective-length" className={styles.length}>{question.length.toLocaleString()} / 2,000</span>
              <Button type="submit" disabled={!canSend} className={styles.send}>
                {busy ? <LoaderCircle size={15} className={styles.spin} aria-hidden="true" /> : <ArrowUp size={15} aria-hidden="true" />}
                {busy ? "Preparing a response" : "Ask Twin"}
              </Button>
            </div>
            <p id="twin-request-scope" className={styles.scopeNote}><ShieldCheck size={14} aria-hidden="true" /> Uses your server-resolved identity and eligible model route. Sending starts a separate request. An answer is not an external action.</p>
          </form>
        </section>

        <aside className={styles.rail} aria-label="Evidence and context">
          <Panel title="Evidence" description="Citations returned with the open chat.">
            {!selected ? <p className={styles.railCopy}>Evidence appears here after you open a chat.</p> : null}
            {selected && !selected.result ? <p className={styles.railCopy}>This run has no confirmed answer to cite.</p> : null}
            {selected?.result && selected.result.claims.length === 0 ? <p className={styles.railCopy}>This answer returned no supporting evidence.</p> : null}
            {selected?.result?.claims.length ? (
              <ul className={styles.evidence}>
                {selected.result.claims.map((claim, index) => <li key={index}><p>{claim.text}</p><code>{claim.evidenceIds.join(" · ")}</code></li>)}
              </ul>
            ) : null}
          </Panel>

          <Panel title="Business context" description="Assembled for this response only.">
            {props.businessContext ? (
              <div className={styles.businessContext}>
                <p>{props.businessContext.label}</p>
                <p>Source observed <time dateTime={props.businessContext.observedAt}>{time(props.businessContext.observedAt)}</time>{" · "}{props.businessContext.freshness}</p>
                <p>Context assembled <time dateTime={props.businessContext.assembledAt}>{time(props.businessContext.assembledAt)}</time></p>
              </div>
            ) : <p className={styles.railCopy}>{selected ? "No assembled business context was returned for this chat." : "No business context is attached to a new chat."}</p>}
          </Panel>

          <Panel title="Suggestions" description="A suggestion is not an approval or an executed action.">
            {selected?.proposals.length ? (
              <div className={styles.proposals} data-proposal-state="suggestion">
                {selected.proposals.map((item, index) => (
                  <div key={index}>
                    <p>{item.proposal.summary}</p>
                    <code>{item.proposal.capability}</code>
                    <span>{suggestionLabel(item)}</span>
                  </div>
                ))}
                <p>Exact-plan approval and verified execution remain separate.</p>
              </div>
            ) : <p className={styles.railCopy}>No suggestion is attached to this chat.</p>}
          </Panel>

          {props.proposalPanel ? (
            <section className={styles.proposal} aria-label="Saved proposal">
              <h3>Saved proposal</h3>
              <p>Preparing a proposal does not approve or execute it.</p>
              {props.proposalPanel}
            </section>
          ) : null}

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

          <Panel title="Related surfaces">
            <div className={styles.links}>{links.map((link) => <Link key={link.href} href={link.href}>{link.label}<ArrowRight size={14} aria-hidden="true" /></Link>)}</div>
          </Panel>
          <details className={styles.authority}><summary>Inspect authority and domain access</summary>{props.authorityPanel}</details>
        </aside>
      </div>
    </div>
  );
}
