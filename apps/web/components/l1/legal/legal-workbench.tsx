/**
 * Legal Workbench — L1 contract-pipeline surface for legal.spineworkspace.com.
 *
 * Contract lens: renewal posture, risk level, and the next review transition
 * stay dominant. Expiry without a renewed record renders as at-risk — never
 * as a healthy active contract.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowLeft, Building2, CheckCircle2, ChevronRight,
  Clock, FileSignature, Scale, Search, ShieldAlert,
} from "lucide-react";
import { useLegalContracts, CONTRACT_STATUS_LABELS, contractBadgeClass, riskBadgeClass, type LegalContractRecord, type ContractStatus } from "./legal-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";

const FILTERS: { id: ContractStatus | "all" | "AT_RISK"; label: string }[] = [
  { id: "all", label: "All contracts" }, { id: "PENDING_REVIEW", label: "In review" }, { id: "ACTIVE", label: "Active" },
  { id: "AT_RISK", label: "At risk" }, { id: "DRAFT", label: "Draft" }, { id: "EXPIRED", label: "Expired" },
];

function isAtRisk(c: LegalContractRecord): boolean {
  if (c.risk_level === "HIGH" || c.risk_level === "CRITICAL") return true;
  if (!c.end_date) return false;
  const days = (new Date(c.end_date).getTime() - Date.now()) / 86400000;
  return c.status === "ACTIVE" && days < 60;
}

function nextActionFor(status: ContractStatus): { label: string; icon: typeof Scale; patch: Partial<LegalContractRecord>; description: string } | null {
  switch (status) {
    case "DRAFT": return { label: "Submit for review", icon: Scale, patch: { status: "PENDING_REVIEW" }, description: "Draft terms are ready for legal review." };
    case "PENDING_REVIEW": return { label: "Mark active", icon: CheckCircle2, patch: { status: "ACTIVE" }, description: "Review complete and signatures collected." };
    case "ACTIVE": return { label: "Flag for renewal", icon: Clock, patch: { status: "PENDING_REVIEW" }, description: "Open the renewal review before expiry." };
    case "EXPIRED": return { label: "Renew as active", icon: CheckCircle2, patch: { status: "ACTIVE" }, description: "Renewal agreed — restore active coverage." };
    case "TERMINATED": return null;
  }
}

function formatDate(v?: string | null) {
  if (!v) return "Not set";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(d);
}

function formatMoney(v: number | null) {
  if (v == null) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
}

export function LegalWorkbench() {
  const { contracts, isLoading, pendingSync, updateContract, logNote, notesFor, refetch } = useLegalContracts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [note, setNote] = useState("");
  const { publishContext } = useActiveContext();

  useEffect(() => { void refetch; }, [refetch]);
  useEffect(() => {
    publishContext({ route: "/workspace/work/legal", viewId: "legal", eventType: "view.opened", metadata: { workState: "pipeline" } });
  }, [publishContext]);

  const stats = useMemo(() => ({
    review: contracts.filter((c) => c.status === "PENDING_REVIEW").length,
    active: contracts.filter((c) => c.status === "ACTIVE").length,
    atRisk: contracts.filter(isAtRisk).length,
    expired: contracts.filter((c) => c.status === "EXPIRED").length,
  }), [contracts]);

  const filtered = useMemo(() => contracts.filter((c) => {
    if (filter === "AT_RISK") { if (!isAtRisk(c)) return false; }
    else if (filter !== "all" && c.status !== filter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return c.contract_name.toLowerCase().includes(q) || c.contract_type.toLowerCase().includes(q) || (c.account_name ?? "").toLowerCase().includes(q);
  }), [contracts, search, filter]);

  const selected = contracts.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    if (selected) publishContext({ route: "/workspace/work/legal", viewId: "legal", contextType: "contract", contextId: selected.id, entityId: selected.id, entityType: "contract", eventType: "entity.focused", metadata: { entityName: selected.contract_name, workState: selected.status } });
  }, [selected, publishContext]);

  const metrics = [
    { label: "In review", value: stats.review, icon: Scale },
    { label: "Active", value: stats.active, icon: CheckCircle2 },
    { label: "At risk", value: stats.atRisk, icon: AlertTriangle },
    { label: "Expired", value: stats.expired, icon: Clock },
  ];

  if (selected) {
    const action = nextActionFor(selected.status);
    const ActionIcon = action?.icon;
    const notes = notesFor(selected.id);
    return (
      <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
        <button type="button" onClick={() => setSelectedId(null)} className="inline-flex min-h-9 items-center gap-2 rounded-lg px-1 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />All contracts</button>
        <header className="flex flex-col gap-4 rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-iw-serif text-2xl leading-tight text-foreground sm:text-3xl">{selected.contract_name}</h1>
              <span className={`rounded-md px-2 py-1 text-xs font-semibold ${contractBadgeClass(selected.status)}`}>{CONTRACT_STATUS_LABELS[selected.status]}</span>
              {isAtRisk(selected) && <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-1 text-xs font-semibold text-red-600 dark:text-red-400"><ShieldAlert className="h-3.5 w-3.5" />At risk</span>}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground"><Building2 className="h-4 w-4 shrink-0" />{selected.contract_type} · {selected.account_name || "Account not linked"}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {pendingSync > 0 && <span className="text-[11px] font-medium text-muted-foreground">{pendingSync} pending sync</span>}
            {action && ActionIcon && (
              <button type="button" onClick={() => updateContract(selected.id, action.patch)} className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90">
                <ActionIcon className="h-3.5 w-3.5" />{action.label}
              </button>
            )}
          </div>
        </header>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.38fr)] lg:gap-6">
          <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 shadow-[var(--wb-shadow-card)] sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Review trail</p>
            <div className="mt-3 space-y-2.5">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No review entries yet.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-background/60 px-3 py-2.5">
                  <p className="text-sm text-foreground">{n.summary}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(n.ts)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a review note…" aria-label="Add a review note"
                onKeyDown={(e) => { if (e.key === "Enter" && note.trim()) { logNote(selected.id, note.trim()); setNote(""); } }}
                className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background/70 px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <button type="button" disabled={!note.trim()} onClick={() => { logNote(selected.id, note.trim()); setNote(""); }} className="h-10 shrink-0 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground disabled:opacity-40">Add</button>
            </div>
            {action && <p className="mt-3 text-xs leading-5 text-muted-foreground">Next: {action.description}</p>}
          </section>
          <div className="space-y-5">
            <section className="rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Terms</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Value</dt><dd className="font-semibold tabular-nums text-foreground">{formatMoney(selected.total_value)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Risk</dt><dd><span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${riskBadgeClass(selected.risk_level)}`}>{selected.risk_level || "Unassessed"}</span></dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Effective</dt><dd className="font-semibold text-foreground">{formatDate(selected.effective_date)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Ends</dt><dd className="font-semibold text-foreground">{formatDate(selected.end_date)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Renewal</dt><dd className="font-semibold text-foreground">{formatDate(selected.renewal_date)}{selected.auto_renew ? " · auto" : ""}</dd></div>
              </dl>
            </section>
            <TwinPlacement surface="legal" anchor="contract-detail" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[var(--wb-max-width)] space-y-5 py-1 sm:space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-iw-gold">Pipeline</p>
          <h1 className="mt-1 font-iw-serif text-3xl leading-none text-foreground sm:text-4xl">Legal</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Contracts by renewal posture — review, risk, and the next transition in one flow.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {pendingSync > 0 && <span className="inline-flex items-center gap-1.5 rounded-full border border-iw-gold/30 bg-iw-gold-pale/60 px-2.5 py-1 text-[11px] font-medium"><Clock className="h-3.5 w-3.5 text-iw-gold" />{pendingSync} pending sync</span>}
          <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{filtered.length} shown</span>
        </div>
      </header>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/70 shadow-[var(--wb-shadow-card)]">
        <div className="grid grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-4 sm:px-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
              <div><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <p className="mt-0.5 font-iw-mono text-xl font-semibold tabular-nums text-foreground">{value}</p></div>
            </div>
          ))}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-border bg-white border-[var(--iw-border)]/75 shadow-[var(--wb-shadow-card)]">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contract, type, or account…"
              aria-label="Search contracts"
              name="contracts-search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-border bg-background/70 py-2 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 lg:justify-end">
            {FILTERS.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${filter === item.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>{item.label}</button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-border">
          {isLoading && contracts.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Activity className="h-5 w-5 animate-pulse" /></span>
              <p className="text-sm font-semibold text-foreground">Loading the pipeline</p>
              <p className="mt-1 text-sm text-muted-foreground">Bringing in the latest contract context from Spine.</p>
            </div>
          )}
          {!isLoading && filtered.length === 0 && (
            <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"><FileSignature className="h-5 w-5" /></span>
              <p className="text-sm font-semibold text-foreground">No contracts in this view</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a different status or clear your search.</p>
            </div>
          )}
          {filtered.map((c) => (
            <button key={c.id} type="button" onClick={() => setSelectedId(c.id)} className="group grid w-full gap-3 px-4 py-4 text-left hover:bg-background/65 sm:px-5 xl:grid-cols-[minmax(0,1.8fr)_130px_120px_18px] xl:items-center xl:gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isAtRisk(c) ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-primary/10 text-primary"}`}>
                  {isAtRisk(c) ? <AlertTriangle className="h-4 w-4" /> : <FileSignature className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{c.contract_name}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.contract_type} · {c.account_name || "Account not linked"}</p>
                </div>
              </div>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${contractBadgeClass(c.status)}`}>{CONTRACT_STATUS_LABELS[c.status]}</span>
              <span className={`inline-flex w-fit rounded-md px-2 py-1 text-xs font-semibold ${riskBadgeClass(c.risk_level)}`}>{c.risk_level || "Unassessed"}</span>
              <ChevronRight className="hidden h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-foreground xl:block" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
