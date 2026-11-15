"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, ConsoleSelect, ConsoleTextarea, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { CONTRIBUTOR_IDS, parseIntelligenceConsoleEvidence, type IntelligenceConsoleEvidence, type WorkspaceIntelligencePolicy } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
type Mode = "routing" | "playground" | "contributors" | "memory";
async function readEvidence([path, scope]: [string, string]): Promise<IntelligenceConsoleEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok) throw new Error("intelligence_evidence_unavailable");
  const body: unknown = await response.json(), decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(decoded) || !body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body)) throw new Error("intelligence_scope_unavailable");
  const [tenantId, workspaceId, principalId]: unknown[] = decoded;
  if (typeof tenantId !== "string" || typeof workspaceId !== "string" || typeof principalId !== "string") throw new Error("intelligence_scope_unavailable");
  const data = parseIntelligenceConsoleEvidence(body.data, { tenantId, workspaceId, principalId }); if (!data) throw new Error("intelligence_evidence_invalid"); return data;
}
function Settings({ data, mode, canManage, busy, save }: { data: IntelligenceConsoleEvidence; mode: Mode; canManage: boolean; busy: boolean; save: (policy: WorkspaceIntelligencePolicy) => Promise<void> }) {
  const [draft, setDraft] = useState<WorkspaceIntelligencePolicy>(() => structuredClone(data.control.policy));
  const disabled = !canManage || busy;
  return <Panel title={mode === "routing" ? "Workspace model route policy" : mode === "contributors" ? "Twin contributor enrollment" : "Workspace memory provider"} description="Changes are stored by the Intelligence owner and require independent readback before confirmation.">
    <div className="space-y-4">
      {mode === "routing" ? <>
        <label className="flex gap-2 text-sm leading-6"><input type="checkbox" checked={draft.routing.enabled} disabled={disabled} onChange={event => setDraft({ ...draft, routing: { ...draft.routing, enabled: event.target.checked } })} />Allow admitted model routes in this workspace</label>
        <p className="text-sm leading-6">Only routes backed by server-held credentials are listed. This policy restricts those routes; it does not create connections or prove provider availability.</p>
        {data.catalogState === "unavailable" ? <p role="alert" className="text-sm leading-6">The model catalog is unavailable. Route availability cannot be assessed.</p> : null}
        <label className="block max-w-lg text-sm leading-6">Route selection<ConsoleSelect disabled={disabled} value={draft.routing.allowedRouteIds.length ? "selected" : "all"} onChange={event => setDraft({ ...draft, routing: { ...draft.routing, allowedRouteIds: event.target.value === "all" ? [] : data.routes[0] ? [data.routes[0].id] : [] } })}><option value="all">All currently admitted routes</option><option value="selected" disabled={!data.routes.length}>Restrict to selected routes</option></ConsoleSelect></label>
        {!data.routes.length ? <p className="text-sm leading-6">No server-admitted model routes are currently available. Connect an approved model provider before expecting a model response.</p> : <div className="max-h-96 overflow-auto"><CoreTable><CoreTableHeader><CoreTableRow><CoreTableHead scope="col">Allowed</CoreTableHead><CoreTableHead scope="col">Provider / model</CoreTableHead><CoreTableHead scope="col">Catalog context limit</CoreTableHead></CoreTableRow></CoreTableHeader><CoreTableBody>{data.routes.map(route => <CoreTableRow key={route.id}><CoreTableCell><input aria-label={`Allow ${route.model}`} type="checkbox" disabled={disabled || !draft.routing.allowedRouteIds.length} checked={!draft.routing.allowedRouteIds.length || draft.routing.allowedRouteIds.includes(route.id)} onChange={event => { const ids = event.target.checked ? [...draft.routing.allowedRouteIds, route.id] : draft.routing.allowedRouteIds.filter(id => id !== route.id); if (ids.length) setDraft({ ...draft, routing: { ...draft.routing, allowedRouteIds: ids } }); }} /></CoreTableCell><CoreTableCell>{route.provider}<div>{route.model}</div><div className="text-sm leading-6 text-muted-foreground">{route.admitted ? "Allowed by current policy" : "Blocked by current policy"}</div></CoreTableCell><CoreTableCell>{route.contextWindow?.toLocaleString() ?? "Not reported"}</CoreTableCell></CoreTableRow>)}</CoreTableBody></CoreTable></div>}
        {data.routesTruncated ? <p className="text-sm leading-6">Only the first 200 routes are displayed. Existing restrictions outside this list are preserved.</p> : null}
      </> : mode === "contributors" ? <>
        <p className="text-sm leading-6">These read-only reasoning helpers are delegated by Twin. They receive only the acting user's workspace context; they cannot call tools, approve actions or write canonical records.</p>
        {CONTRIBUTOR_IDS.map(id => <label className="flex items-start gap-3 rounded-lg border border-border bg-card p-4 shadow-sm" key={id}><input type="checkbox" checked={draft.contributors.includes(id)} disabled={disabled} onChange={event => setDraft({ ...draft, contributors: event.target.checked ? [...draft.contributors, id] : draft.contributors.filter(item => item !== id) })} /><span><strong className={`block capitalize ${consoleRecordTitleClass}`}>{id}</strong><span className="text-sm leading-6">{id === "analyst" ? "Analyze supplied evidence and identify uncertainty." : id === "writer" ? "Draft text from supplied context." : "Propose steps; no actions are executed."}</span></span></label>)}
        <p className="text-sm leading-6 text-muted-foreground">Enrollment is a workspace permission. A usable model route is still required. Research and action-executing agents are not activated by this registry.</p>
      </> : <>
        <div><strong className={consoleRecordTitleClass}>Supermemory</strong><p className="text-sm leading-6">{data.memoryProvider.configured ? "A server credential is configured. Live provider readback has not been verified by this page." : "Provider setup is required before memory can be enabled."}</p></div>
        <label className="block max-w-lg text-sm leading-6">Memory access<ConsoleSelect value={draft.memory.mode} disabled={disabled} onChange={event => { const mode = event.target.value; if (mode === "disabled" || mode === "read_only" || mode === "read_write") setDraft({ ...draft, memory: { ...draft.memory, mode } }); }}><option value="disabled">Disabled</option><option value="read_only" disabled={!data.memoryProvider.configured}>Recall only</option><option value="read_write" disabled={!data.memoryProvider.configured}>Recall and capture Twin turns</option></ConsoleSelect></label>
        <label className="block text-sm leading-6">Maximum recalled records<ConsoleInput className="w-24" type="number" min="1" max="20" value={draft.memory.recallLimit} disabled={disabled} onChange={event => { const recallLimit = Number(event.target.value); if (Number.isInteger(recallLimit) && recallLimit >= 1 && recallLimit <= 20) setDraft({ ...draft, memory: { ...draft.memory, recallLimit } }); }} /></label>
        <p className="text-sm leading-6">Memory is isolated by tenant, workspace and user. Recalled text is contextual evidence and cannot become canonical business truth through this adapter.</p>
        <p className="text-sm leading-6 text-muted-foreground">Other memory backends require a supported owner adapter. Retention and deletion are not configurable through this connection.</p>
      </>}
      {canManage ? <Button disabled={busy} onClick={() => void save(draft)}>{busy ? "Verifying settings…" : "Save workspace settings"}</Button> : <p className="text-sm leading-6">A workspace owner or administrator can change these settings.</p>}
    </div>
  </Panel>;
}
function Playground({ data, busy, submit }: { data: IntelligenceConsoleEvidence; busy: boolean; submit: (prompt: string, context: string, contributor: typeof CONTRIBUTOR_IDS[number] | null) => Promise<void> }) {
  const [prompt, setPrompt] = useState(""), [context, setContext] = useState(""), [contributor, setContributor] = useState<typeof CONTRIBUTOR_IDS[number] | null>(null);
  return <div className="grid gap-4 lg:grid-cols-2"><Panel title="Prompt and context preflight" description="Inspect routing and enrollment without a model call or a provider write."><div className="space-y-3">
    <label className="block text-sm leading-6">Prompt<ConsoleTextarea className="min-h-28" maxLength={8000} value={prompt} onChange={event => setPrompt(event.target.value)} /></label>
    <label className="block text-sm leading-6">Supplied context<ConsoleTextarea className="min-h-36" maxLength={16000} value={context} onChange={event => setContext(event.target.value)} /></label>
    <label className="block max-w-lg text-sm leading-6">Reasoning route<ConsoleSelect value={contributor ?? "twin"} onChange={event => setContributor(CONTRIBUTOR_IDS.find(id => id === event.target.value) ?? null)}><option value="twin">Twin</option>{CONTRIBUTOR_IDS.map(id => <option value={id} key={id}>{id}</option>)}</ConsoleSelect></label>
    <p className="text-sm leading-6 text-muted-foreground">Only a prompt hash, character counts and the routing decision are retained. This preflight stores no prompt or context text, generates no model response and reports no inferred token usage or cost.</p>
    <Button disabled={busy || !prompt.trim()} onClick={() => void submit(prompt, context, contributor)}>{busy ? "Verifying preflight…" : "Run preflight"}</Button>
  </div></Panel><Panel title="Verified preflight history" description="Your latest 20 workspace results, independently read from the Intelligence owner."><div className="space-y-3">{!data.previews.length ? <p className="text-sm leading-6">No preflight has been recorded for your user in this workspace.</p> : data.previews.map(result => <article className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm" key={result.id}><strong className={consoleRecordTitleClass}>{result.disposition === "eligible" ? "Route eligible at preflight" : "Preflight blocked"}</strong><p>{result.reason}</p><p>{result.providerId && result.modelId ? `${result.providerId} · ${result.modelId}` : "No route selected"}</p><p className="text-sm leading-6 text-muted-foreground">Policy revision {result.policyRevision} · {result.promptCharacters} prompt characters · {result.contextCharacters} context characters · {new Date(result.createdAt).toLocaleString()}</p><p className="text-sm leading-6">No inference performed. Runtime checks current policy again before use.</p></article>)}</div></Panel></div>;
}
function IntelligenceSession({ scope, mode, canManage }: { scope: string; mode: Mode; canManage: boolean }) {
  const read = useSWR(["/api/v1/intelligence-console", scope], readEvidence, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
  const data = read.error ? undefined : read.data, sending = useRef(false);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState<string | null>(null);
  async function mutate(kind: "policy" | "previews", value: Record<string, unknown>) {
    if (!data || sending.current || kind === "policy" && !canManage) return;
    sending.current = true; setBusy(true); setMessage(null);
    try {
      const response = await fetch(`/api/v1/intelligence-console/${kind}`, { method: kind === "policy" ? "PUT" : "POST", cache: "no-store", headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope }, body: JSON.stringify({ ...value, revision: data.control.revision, requestKey: crypto.randomUUID() }) });
      if (!response.ok) throw new Error(response.status === 409 ? "conflict" : "unconfirmed");
      const ack: unknown = await response.json(); if (!ack || typeof ack !== "object" || !("accepted" in ack) || ack.accepted !== true) throw new Error("unconfirmed");
      const verified = await read.mutate();
      if (!verified || (kind === "policy" ? verified.control.revision !== data.control.revision + 1 || JSON.stringify(verified.control.policy) !== JSON.stringify(value.policy) : !("id" in ack) || !verified.previews.some(item => item.id === ack.id))) throw new Error("unconfirmed");
      setMessage(kind === "policy" ? "Workspace settings were independently verified." : "The preflight was independently verified. No model call was made.");
    } catch (error) { await read.mutate().catch(() => undefined); setMessage(error instanceof Error && error.message === "conflict" ? "The settings changed or provider setup is incomplete. Review the current state before trying again." : "The requested change could not be confirmed. Review the refreshed owner evidence before retrying."); }
    finally { sending.current = false; setBusy(false); }
  }
  return <div className="space-y-4"><nav aria-label="Intelligence controls" className="flex flex-wrap items-center gap-1 border-b border-border pb-3">{([
    ["routing", "/intelligence/routing", "Model routing"],
    ["playground", "/intelligence/playground", "Playground"],
    ["contributors", "/intelligence/twin/agents", "Contributors"],
    ["memory", "/context/memory-providers", "Memory providers"],
  ] as const).map(([id, href, label]) => <Button key={id} asChild variant={mode === id ? "default" : "ghost"} size="sm"><Link href={href} aria-current={mode === id ? "page" : undefined}>{label}</Link></Button>)}</nav>
    <div className="flex items-center justify-between gap-3"><p className="text-sm leading-6 text-muted-foreground">Workspace controls for the governed Twin runtime. Credentials stay with the server owner.</p><Button variant="outline" disabled={read.isValidating || busy} onClick={() => void read.mutate().catch(() => undefined)}>Refresh intelligence</Button></div>
    {read.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading workspace intelligence…</p> : null}
    {read.error ? <Banner variant="warning" title="Intelligence evidence unavailable">The current workspace could not be verified. Previous settings and results are hidden.</Banner> : null}
    {message && !read.error ? <p role="status" className={`${consoleRecordClass} text-sm leading-6`}>{message}</p> : null}
    {data ? <><p className="text-sm leading-6 text-muted-foreground">Intelligence owner · checked {new Date(data.observedAt).toLocaleString()} · revision {data.control.revision}{data.control.updatedAt ? ` · changed ${new Date(data.control.updatedAt).toLocaleString()} by ${data.control.updatedBy}` : " · default policy: routing, contributors and memory disabled"}</p>
      {mode === "playground" ? <Playground data={data} busy={busy} submit={(prompt, context, contributor) => mutate("previews", { prompt, context, contributor })} /> : <Settings key={data.control.revision} data={data} mode={mode} busy={busy || read.isValidating} canManage={canManage} save={policy => mutate("policy", { policy })} />}
    </> : null}
  </div>;
}
export function IntelligenceConsole({ mode, canManage }: { mode: Mode; canManage: boolean }) { const scope = useBoardScope(); return scope ? <IntelligenceSession key={scope} scope={scope} mode={mode} canManage={canManage} /> : <Banner variant="warning" title="Workspace required">Sign in and select a workspace to manage intelligence.</Banner>; }
