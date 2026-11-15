"use client";
import { useState } from "react";
import useSWR from "swr";
import { Banner, Button, CoreTable, CoreTableBody, CoreTableCell, CoreTableHead, CoreTableHeader, CoreTableRow, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput } from "@/components/console/console-fields";
import { parseOperatorReconciliation, type OperatorReconciliationEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
async function read([path, scope]: [string, string]): Promise<OperatorReconciliationEvidence> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" }); if (!response.ok) throw new Error("operator_read_unavailable");
  const body: unknown = await response.json(), decoded: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(decoded) || !body || typeof body !== "object" || !("scope" in body) || body.scope !== scope || !("data" in body)) throw new Error("operator_scope_invalid");
  const [tenantId, workspaceId, principalId]: unknown[] = decoded;
  if (typeof tenantId !== "string" || typeof workspaceId !== "string" || typeof principalId !== "string") throw new Error("operator_scope_invalid");
  const data = parseOperatorReconciliation(body.data, { tenantId, workspaceId, principalId }); if (!data) throw new Error("operator_evidence_invalid"); return data;
}
function ReconciliationSession({ scope }: { scope: string }) {
  const evidence = useSWR(["/api/v1/control-reconciliation", scope], read, { keepPreviousData: false, shouldRetryOnError: false, revalidateOnFocus: true, refreshInterval: 30_000 });
  const data = evidence.error ? undefined : evidence.data, [query, setQuery] = useState("");
  const rows = data?.failures.filter(row => `${row.tenantId} ${row.workspaceId} ${row.runId} ${row.correlationId} ${row.status} ${row.verificationState} ${row.reconciliationState}`.toLowerCase().includes(query.toLowerCase())) ?? [];
  return <div className="space-y-4"><div className="flex items-center justify-between gap-3"><p className="text-sm leading-6">Operational failure records · separate platform operator authorization</p><Button variant="outline" disabled={evidence.isValidating} onClick={() => void evidence.mutate().catch(() => undefined)}>Refresh operator evidence</Button></div>
    {evidence.isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Checking operator authority and current owner records…</p> : null}
    {evidence.error ? <Banner variant="warning" title="Operator evidence unavailable">An active operator grant and available owner records are required. Previous results are hidden.</Banner> : null}
    {data ? <Panel title="Reconciliation failures" description="Only operational identifiers, recorded states and timestamps are exposed. Customer Work titles, business data and raw errors are excluded.">
      <p className="text-sm leading-6 text-muted-foreground">Tenants verified {data.authority.role} access at {new Date(data.authority.verifiedAt).toLocaleString()} · Pipeline checked {new Date(data.observedAt).toLocaleString()} · {data.failures.length} records shown{data.truncated ? " · additional records exist outside this window" : ""}</p>
      {!data.failures.length ? <p className="mt-3 text-sm leading-6">No failed or mismatched records with current workspace evidence were returned by the owner.</p> : <>
        <label className="mt-3 block max-w-lg text-sm leading-6">Filter operational identifiers<ConsoleInput value={query} onChange={event => setQuery(event.target.value)} /></label>
        <div className="mt-3"><CoreTable><CoreTableHeader><CoreTableRow><CoreTableHead scope="col">Tenant / workspace</CoreTableHead><CoreTableHead scope="col">Run / correlation</CoreTableHead><CoreTableHead scope="col">Stage / status</CoreTableHead><CoreTableHead scope="col">Verification / reconciliation</CoreTableHead><CoreTableHead scope="col">Updated</CoreTableHead></CoreTableRow></CoreTableHeader><CoreTableBody>{rows.map(row => <CoreTableRow key={`${row.tenantId}:${row.runId}`}><CoreTableCell className="break-all">{row.tenantId}<div className="font-mono text-sm leading-6 text-muted-foreground">{row.workspaceId}</div></CoreTableCell><CoreTableCell className="break-all">{row.runId}<div className="font-mono text-sm leading-6 text-muted-foreground">{row.correlationId}</div></CoreTableCell><CoreTableCell>{row.stage}<div>{row.status}</div></CoreTableCell><CoreTableCell>{row.verificationState ?? "Not recorded"}<div>{row.reconciliationState ?? "Not recorded"}</div></CoreTableCell><CoreTableCell>{new Date(row.updatedAt).toLocaleString()}</CoreTableCell></CoreTableRow>)}</CoreTableBody></CoreTable></div>
        {!rows.length ? <p className="mt-3 text-sm leading-6">No shown records match this filter.</p> : null}
      </>}
    </Panel> : null}
  </div>;
}
export function OperatorReconciliationConsole() { const scope = useBoardScope(); return scope ? <ReconciliationSession key={scope} scope={scope} /> : <Banner variant="warning" title="Operator workspace required">Sign in with your operator workspace to inspect operational failures.</Banner>; }
