"use client";
import { Clock, FileText, Link2, ShieldCheck } from "lucide-react";
export interface EvidenceItem { id: string; label: string; source: string; timestamp: string; href?: string; }
export interface AuditEntry { id: string; actor: string; action: string; timestamp: string; detail?: string; }
interface EvidenceAndAuditPanelProps { evidence?: EvidenceItem[]; audit?: AuditEntry[]; receiptId?: string; }
export function EvidenceAndAuditPanel({ evidence, audit, receiptId }: EvidenceAndAuditPanelProps) {
  return (
    <div className="space-y-6">
      {evidence && evidence.length > 0 ? (<section><h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><FileText className="size-3.5" />Evidence & sources</h3><ul className="space-y-2">{evidence.map((item) => (<li key={item.id} className="flex items-start gap-2 rounded-md border border-border bg-muted/30 px-3 py-2"><Link2 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" /><div className="min-w-0 flex-1">{item.href ? <a href={item.href} className="text-xs font-medium text-primary hover:underline">{item.label}</a> : <p className="text-xs font-medium text-foreground">{item.label}</p>}<p className="text-[11px] text-muted-foreground">{item.source} · {item.timestamp}</p></div></li>))}</ul></section>) : null}
      {audit && audit.length > 0 ? (<section><h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><Clock className="size-3.5" />Audit trail</h3><ol className="space-y-2">{audit.map((entry) => (<li key={entry.id} className="flex gap-2 border-l-2 border-border pl-3"><div className="min-w-0 flex-1"><p className="text-xs text-foreground"><span className="font-medium">{entry.actor}</span> {entry.action}</p>{entry.detail ? <p className="text-xs text-muted-foreground">{entry.detail}</p> : null}<p className="font-mono text-[10px] text-muted-foreground">{entry.timestamp}</p></div></li>))}</ol></section>) : null}
      {receiptId ? <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/5 px-3 py-2"><ShieldCheck className="size-4 shrink-0 text-success" /><p className="font-mono text-xs text-success">Receipt: {receiptId}</p></div> : null}
      {!evidence?.length && !audit?.length && !receiptId ? <p className="text-xs text-muted-foreground">No evidence or audit entries for this record.</p> : null}
    </div>
  );
}
