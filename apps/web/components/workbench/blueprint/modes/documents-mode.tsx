"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, FileCode, ShieldCheck, Download, Plus, ArrowRight } from "lucide-react";

export interface DocumentsModeProps {
  onOpenCanvas?: () => void;
  className?: string;
}

const DOCS = [
  { id: "d1", title: "Acme Corp — 2026 Customer Renewal Strategy", type: "Canvas Document", status: "Active", updated: "2h ago" },
  { id: "d2", title: "Master Services Agreement (MSA-2024)", type: "Governed Contract", status: "Verified", updated: "Yesterday" },
  { id: "d3", title: "Q3 Business Review & Telemetry Deck", type: "Presentation", status: "Final", updated: "3 days ago" },
  { id: "d4", title: "Sovereign Clause 14.2 Compliance Audit", type: "Legal Evidence", status: "Signed", updated: "1 week ago" },
];

export function DocumentsMode({ onOpenCanvas, className }: DocumentsModeProps) {
  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="documents-mode">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Governed Documents & Contracts
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Living canvas documents, master agreements, and cryptographic verification evidence
          </p>
        </div>
        <Button size="sm" onClick={onOpenCanvas} className="h-8 text-xs gap-1 bg-primary text-primary-foreground">
          <Plus className="size-3" />
          <span>New Canvas Document</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {DOCS.map((doc) => (
          <Card
            key={doc.id}
            onClick={onOpenCanvas}
            className="p-5 bg-card/60 border-border/80 hover:border-primary/40 cursor-pointer transition-all space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <FileText className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{doc.title}</h3>
                  <span className="text-[11px] text-muted-foreground">{doc.type}</span>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                {doc.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs text-muted-foreground">
              <span>Updated {doc.updated}</span>
              <span className="text-primary font-medium flex items-center gap-1">
                Open Document <ArrowRight className="size-3" />
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
