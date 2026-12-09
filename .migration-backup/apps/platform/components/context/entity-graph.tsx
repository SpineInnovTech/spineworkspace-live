"use client";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, consoleFactMonoClass, consoleFactValueClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { parseContextGraphEvidence, parseWorkspaceCanonicalEntity, type ContextGraphEvidence, type WorkspaceCanonicalEntityEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
async function readGraph([path, scope]: [string, string]): Promise<ContextGraphEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok) throw new Error(response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "graph_read_unavailable");
  const body: unknown = await response.json(), identity: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(identity) || identity.length !== 3 || !identity.every(item => typeof item === "string") || !body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body)) throw new Error("graph_scope_unavailable");
  const [tenantId, workspaceId, principalId] = identity as string[];
  const data = parseContextGraphEvidence(body.data, { tenantId, workspaceId, principalId });
  if (!data) throw new Error("graph_evidence_unavailable");
  return data;
}
type CanonicalRecord =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; data: WorkspaceCanonicalEntityEvidence }
  | { status: "error"; message: string };

async function openCanonicalRecord([ref, scope]: [string, string]): Promise<WorkspaceCanonicalEntityEvidence | string> {
  const response = await fetch(`/api/v1/context-graph/entity?ref=${encodeURIComponent(ref)}`, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok) return response.status === 404 ? "The owner holds no current admitted record for this reference." : response.status === 401 ? "Sign in again to open canonical records." : "The canonical record could not be read.";
  const body: unknown = await response.json(), identity: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(identity) || identity.length !== 3 || !identity.every(item => typeof item === "string") || !body || typeof body !== "object" || !("data" in body)) return "The record evidence did not match this workspace.";
  const [tenantId, workspaceId, principalId] = identity as string[];
  return parseWorkspaceCanonicalEntity((body as { data: unknown }).data, { tenantId, workspaceId, principalId }, ref) ?? "The record evidence did not match this workspace.";
}

export function useWorkspaceGraph(scope: string) {
  return useSWR(["/api/v1/context-graph", scope], readGraph, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
}

function GraphSession({ scope }: { scope: string }) {
  const [query, setQuery] = useState(""), [selectedId, setSelectedId] = useState<string | null>(null);
  const [record, setRecord] = useState<CanonicalRecord>({ status: "idle" });
  useEffect(() => { setRecord({ status: "idle" }); }, [selectedId]);
  async function openRecord(ref: string) {
    setRecord({ status: "loading" });
    try {
      const result = await openCanonicalRecord([ref, scope]);
      setRecord(typeof result === "string" ? { status: "error", message: result } : { status: "ready", data: result });
    } catch {
      setRecord({ status: "error", message: "The canonical record could not be read." });
    }
  }
  const read = useWorkspaceGraph(scope);
  const data = read.error ? undefined : read.data;
  const matches = data?.nodes.filter(node => `${node.label} ${node.type} ${node.id}`.toLowerCase().includes(query.toLowerCase())) ?? [];
  const selected = data?.nodes.find(node => node.id === selectedId);
  const edges = selected ? data?.edges.filter(edge => edge.from === selected.id || edge.to === selected.id) ?? [] : [];
  const neighborIds = new Set(edges.flatMap(edge => [edge.from, edge.to])); neighborIds.delete(selectedId ?? "");
  const neighbors = data?.nodes.filter(node => neighborIds.has(node.id)) ?? [];
  const positions = neighbors.slice(0, 12).map((node, index, visible) => ({ node, x: 260 + 185 * Math.cos(index * 2 * Math.PI / visible.length), y: 190 + 130 * Math.sin(index * 2 * Math.PI / visible.length) }));
  return <div className="space-y-4">
    <div className="flex justify-between gap-4"><p className="text-sm leading-6 text-muted-foreground">Current canonical records admitted to this workspace. Both ends of every relationship require workspace admission evidence.</p><Button variant="outline" disabled={read.isValidating} onClick={() => void read.mutate().catch(() => undefined)}>Refresh graph</Button></div>
    {read.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading workspace graph…</p> : null}
    {read.error ? <Banner variant="warning" title="Entity graph unavailable">The owner could not verify the current workspace graph. Previous nodes and relationships are hidden.</Banner> : null}
    {data ? <>
      <p className="text-sm leading-6 text-muted-foreground">Canonical Pipeline owner · checked {new Date(data.observedAt).toLocaleString()} · {data.nodes.length} admitted nodes · {data.edges.length} relationships{data.truncated ? " · bounded to 100 nodes and 200 relationships; additional records are not shown" : ""}</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_2fr]">
        <Panel title="Workspace entities" description="Search the admitted records in this graph.">
          <label className="block text-sm leading-6" htmlFor="graph-search">Find an entity<ConsoleInput id="graph-search" value={query} onChange={event => setQuery(event.target.value)} /></label>
          {!data.nodes.length ? <p className="text-sm leading-6 text-muted-foreground">No current canonical records have workspace admission evidence yet. Tenant-wide legacy records are not included.</p> : !matches.length ? <p className="text-sm leading-6 text-muted-foreground">No matching entity in this graph.</p> : <ul className="max-h-[36rem] space-y-2 overflow-y-auto">{matches.map(node => <li key={node.id}><button type="button" aria-pressed={node.id === selectedId} onClick={() => setSelectedId(node.id)} className="group w-full rounded-lg border border-border bg-card p-4 text-left shadow-sm aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"><strong className={`block ${consoleRecordTitleClass} group-aria-pressed:text-background`}>{node.label}</strong><span className="text-sm leading-6 text-muted-foreground group-aria-pressed:text-background/75">{node.type} · version {node.version}</span></button></li>)}</ul>}
        </Panel>
        <Panel title={selected ? `${selected.label}: relationships` : "Inspect an entity"} description="The graph follows recorded directed relationships; it does not infer missing links.">
          {selected ? <div className="space-y-4">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2"><div><dt className={consoleFieldLabelClass}>Canonical identity</dt><dd className={consoleFactMonoClass}>{selected.id}</dd></div><div><dt className={consoleFieldLabelClass}>Source and admission</dt><dd className={consoleFactValueClass}>{selected.source ?? "Source not recorded"} · {new Date(selected.admittedAt).toLocaleString()}</dd></div><div><dt className={consoleFieldLabelClass}>Evidence reference</dt><dd className={consoleFactMonoClass}>{selected.evidenceRef}</dd></div></dl>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" disabled={record.status === "loading"} onClick={() => void openRecord(selected.id)}>Open canonical record</Button>
              <p className="text-sm leading-6 text-muted-foreground">Opens the admitted record and its source payload. Listing an entity grants nothing.</p>
            </div>
            {record.status === "error" ? <p role="status" className="text-sm leading-6 text-muted-foreground">{record.message}</p> : null}
            {record.status === "ready" ? <div className="min-w-0 space-y-2 rounded-lg border border-border bg-muted/20 p-4">
              <p className="text-sm leading-6 text-muted-foreground">Admitted record {record.data.entity.id} · version {record.data.entity.version} · {record.data.entity.source ?? "source not recorded"} · admitted {new Date(record.data.entity.admittedAt).toLocaleString("en-US")} · receipt {record.data.entity.evidenceRef}</p>
              <pre aria-label="Canonical record payload" className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(record.data.entity.data, null, 2)}</pre>
            </div> : null}
            {!edges.length ? <p className="text-sm leading-6 text-muted-foreground">No recorded relationships between this entity and other admitted nodes in the loaded graph.</p> : <>
              <svg viewBox="0 0 520 380" role="img" aria-label={`Recorded neighbors of ${selected.label}`} className="w-full rounded-lg border border-border bg-muted/20">
                {positions.map(({ node, x, y }) => <line key={`line:${node.id}`} x1="260" y1="190" x2={x} y2={y} stroke="currentColor" opacity="0.35" />)}
                <circle cx="260" cy="190" r="22" fill="currentColor" className="text-primary" /><text x="260" y="230" textAnchor="middle" fontSize="12">{selected.label.slice(0, 26)}</text>
                {positions.map(({ node, x, y }) => <g key={node.id}><circle cx={x} cy={y} r="14" fill="currentColor" className="text-muted-foreground" /><text x={x} y={y + 28} textAnchor="middle" fontSize="11">{node.label.slice(0, 20)}</text></g>)}
              </svg>
              {neighbors.length > 12 ? <p className="text-sm leading-6">The diagram shows the first 12 neighbors; the relationship list includes every loaded link.</p> : null}
              <ul className="space-y-2">{edges.map(edge => { const other = data.nodes.find(node => node.id === (edge.from === selected.id ? edge.to : edge.from)); return <li key={edge.id} className="rounded-lg border border-border bg-card p-4 text-sm leading-6 shadow-sm"><span>{data.nodes.find(node => node.id === edge.from)?.label} → {edge.relation} → {data.nodes.find(node => node.id === edge.to)?.label}</span><div className="text-sm leading-6 text-muted-foreground">Recorded {new Date(edge.observedAt).toLocaleString()}</div>{other ? <Button variant="link" className="mt-2 h-auto px-0" type="button" onClick={() => setSelectedId(other.id)}>Inspect {other.label}</Button> : null}</li>; })}</ul>
            </>}
          </div> : <p className="text-sm leading-6 text-muted-foreground">Select a workspace entity to inspect its provenance and recorded neighbors.</p>}
        </Panel>
      </div>
    </> : null}
  </div>;
}
export function EntityGraph() { const scope = useBoardScope(); return scope ? <GraphSession key={scope} scope={scope} /> : <Banner variant="warning" title="Workspace required">Sign in and select a workspace to inspect its graph.</Banner>; }
