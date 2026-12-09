"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CircleDashed, CircleHelp, LockKeyhole, Minus } from "lucide-react";
import { Button, consoleFieldLabelClass, StatusPill } from "@spineworkspace/design-system/primitives";
import { formatStamp } from "@/components/board/board-states";
import type { BoardRow } from "@/lib/board-client";
import { readAgeMs, STALE_AFTER_MS } from "./read-state";

export const LIFECYCLE_STAGES = [
  ["catalog", "Catalog", "Listed for discovery. Not a connection."],
  ["configured", "Configured", "Sign-in setup verified for this environment."],
  ["authorized", "Authorized", "Account authorization confirmed by a fresh owner read."],
  ["connected", "Connected", "Account access reported separately from data import."],
  ["healthy", "Healthy", "Owner-reported health on connection detail."],
  ["executable", "Executable", "Approved actions granted separately."],
  ["verified", "Verified", "Readback with evidence source and observation time."],
] as const;
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), intervalMs); return () => clearInterval(timer); }, [intervalMs]);
  return now;
}
export function ReadStamp({ asOf, source, now }: { asOf?: string; source?: string; now: number }) {
  const age = readAgeMs(asOf, now); const stale = age !== null && age > STALE_AFTER_MS;
  return <p className="flex flex-wrap items-center gap-x-2 font-mono text-xs leading-5 text-muted-foreground">
    <span>{asOf ? `As of ${formatStamp(asOf)}` : "Read time not reported"}</span>
    {source ? <><span aria-hidden>·</span><span>{source}</span></> : null}
    {stale ? <><span aria-hidden>·</span><span className="font-sans font-medium text-warning-text">Stale. Refresh to read the current state.</span></> : null}
  </p>;
}
export function LifecycleKey() {
  return <details className="rounded-lg border border-border bg-card shadow-sm">
    <summary className="cursor-pointer px-4 py-3 text-sm font-semibold leading-6">How each lifecycle stage is evidenced</summary>
    <ol aria-label="Connection lifecycle" className="grid gap-3 border-t p-4 sm:grid-cols-2 xl:grid-cols-4">
      {LIFECYCLE_STAGES.map(([id,label,evidence], index) => <li key={id} data-lifecycle-stage={id} className="flex gap-2.5">
        <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-semibold text-primary">{index+1}</span>
        <span><strong className="block text-sm leading-5">{label}</strong><span className="block text-xs leading-5 text-muted-foreground">{evidence}</span></span>
      </li>)}
    </ol>
  </details>;
}
const FACTS = [["connected","Account access"],["ingestible","Data import"],["executable","Approved actions"],["persistent","Data in Spine"]] as const;
function Fact({ value }: { value?: string }) {
  if (value === "yes") return <span className="inline-flex items-center gap-1.5 font-medium"><Check aria-hidden className="size-3.5 text-success"/>Confirmed</span>;
  if (value === "no") return <span className="inline-flex items-center gap-1.5 font-medium"><Minus aria-hidden className="size-3.5 text-muted-foreground"/>Not enabled</span>;
  return <span className="inline-flex items-center gap-1.5 font-medium"><CircleHelp aria-hidden className="size-3.5 text-muted-foreground"/>Not verified</span>;
}
function label(value?: string) { const v=value?.trim(); return v ? v.replace(/_/g," ").replace(/^./, c=>c.toUpperCase()) : "Not checked"; }
export function ConnectionRegistryTable({
  rows,
  selectedId,
  onSelect,
}: {
  rows: readonly BoardRow[];
  selectedId?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-lg border bg-card shadow-sm">
        <table className="w-full min-w-[56rem] text-sm leading-6">
          <caption className="sr-only">
            Governed connections. Authorization and every lifecycle fact are reported separately.
          </caption>
          <thead className="border-b bg-muted/40">
            <tr>
              <th className={`${consoleFieldLabelClass} px-3 py-2 text-left`}>Connection</th>
              <th className={`${consoleFieldLabelClass} px-3 py-2 text-left`}>Authorization</th>
              {FACTS.map(([key, name]) => (
                <th key={key} className={`${consoleFieldLabelClass} px-3 py-2 text-left`}>
                  {name}
                </th>
              ))}
              <th>
                <span className="sr-only">Review</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const name = row.cells.connection || row.id;
              const selected = selectedId === row.id;
              return (
                <tr
                  key={row.id}
                  className={`border-b align-top last:border-0 ${selected ? "bg-muted/50" : ""} ${onSelect ? "cursor-pointer" : ""}`}
                  onClick={onSelect ? () => onSelect(row.id) : undefined}
                  onKeyDown={
                    onSelect
                      ? (event) => {
                          if (event.target !== event.currentTarget) return;
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onSelect(row.id);
                          }
                        }
                      : undefined
                  }
                  tabIndex={onSelect ? 0 : undefined}
                  aria-selected={onSelect ? selected : undefined}
                >
                  <th scope="row" className="px-3 py-2.5 text-left font-normal">
                    <strong className="block">{name}</strong>
                    <span className="block text-xs text-muted-foreground">
                      {row.cells.provider || "Provider not reported"}
                    </span>
                    {row.cells.reference ? (
                      <span className="block font-mono text-[11px] text-muted-foreground">
                        {row.cells.reference}
                      </span>
                    ) : null}
                  </th>
                  <td className="px-3 py-2.5">
                    <StatusPill tone={row.tone ?? "neutral"} contrast="aa">
                      {label(row.cells.authorization)}
                    </StatusPill>
                  </td>
                  {FACTS.map(([key]) => (
                    <td key={key} className="px-3 py-2.5">
                      <Fact value={row.cells[key]} />
                    </td>
                  ))}
                  <td className="px-3 py-2.5">
                    <Button
                      asChild
                      variant="link"
                      className="h-auto px-0"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Link
                        href={row.href || `/integrate/connections/${encodeURIComponent(row.id)}`}
                        onKeyDown={(event) => event.stopPropagation()}
                      >
                        Review
                        <span className="sr-only"> {name}</span>
                        <ArrowUpRight aria-hidden className="size-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        Health, granted scopes, evidence source and observation time are reported on connection
        detail. This list does not infer them.
        {onSelect ? " Select a row to preview its reference." : null}
      </p>
    </div>
  );
}
export type EvidenceState = "confirmed"|"pending"|"blocked"|"unknown";
export interface ProviderLifecycleItem { stage: string; state: EvidenceState; value: string }
const ICON = { confirmed:[Check,"text-success"], pending:[CircleDashed,"text-muted-foreground"], blocked:[LockKeyhole,"text-muted-foreground"], unknown:[CircleHelp,"text-muted-foreground"] } as const;
export function ProviderLifecycle({ items }: { items: readonly ProviderLifecycleItem[] }) {
  return <dl className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-4">{items.map(item=>{const [Icon,cls]=ICON[item.state];return <div key={item.stage}><dt className={consoleFieldLabelClass}>{item.stage}</dt><dd className="mt-1 flex gap-1.5 text-sm leading-5"><Icon aria-hidden className={`mt-0.5 size-3.5 shrink-0 ${cls}`}/>{item.value}</dd></div>})}</dl>;
}
