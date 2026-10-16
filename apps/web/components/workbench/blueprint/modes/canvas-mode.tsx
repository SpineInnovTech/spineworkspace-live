"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  FileText,
  Share2,
  Presentation,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  User,
  ExternalLink,
  ChevronRight,
  Calendar,
  AlertTriangle,
  Download,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { resolveAccountRecord } from "../tenant-work-continuity";

export interface CanvasModeProps {
  selectedAccount?: string;
  onOpenGraph?: () => void;
  onOpenTwin?: () => void;
  className?: string;
}

interface ContactItem {
  id: string;
  name: string;
  role: string;
  health: "Strong" | "Neutral" | "At Risk";
  lastEngagement: string;
}

const CONTACTS: ContactItem[] = [
  {
    id: "c1",
    name: "Sarah Chen",
    role: "VP, IT",
    health: "Strong",
    lastEngagement: "2 days ago",
  },
  {
    id: "c2",
    name: "Michael Torres",
    role: "Director",
    health: "Neutral",
    lastEngagement: "5 days ago",
  },
  {
    id: "c3",
    name: "Priya Desai",
    role: "Head of Product",
    health: "Strong",
    lastEngagement: "Yesterday",
  },
];

export function CanvasMode({
  selectedAccount = "Acme Corp",
  onOpenGraph,
  onOpenTwin,
  className,
}: CanvasModeProps) {
  const [selectedContact, setSelectedContact] = useState<ContactItem | null>(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState<number>(2); // 0-indexed: Proposal is active

  const accountRecord = resolveAccountRecord(selectedAccount);
  const isDefaultAcme = accountRecord.account === "Acme Corp";

  const handleReviewContract = (contact: ContactItem) => {
    setSelectedContact(contact);
    setContractDialogOpen(true);
  };

  return (
    <div
      className={cn("space-y-6 p-6 max-w-5xl mx-auto w-full", className)}
      data-testid="canvas-mode"
    >
      {/* ── Document Top Navigation & Title Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground" data-testid="canvas-account-title">
              {accountRecord.account} — Renewal Plan
            </h1>
            <Badge variant="outline" className="text-xs font-mono uppercase bg-muted/60">
              Draft
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Editable document-style workbench with live components · Source: {accountRecord.sourceProvider} ({accountRecord.externalRecordId})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenGraph}
            className="h-8 text-xs font-medium gap-1.5"
            data-testid="btn-view-in-graph"
          >
            <Share2 className="size-3.5 text-primary" />
            <span>View in Graph</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs font-medium gap-1.5"
            data-testid="btn-share-canvas"
          >
            <Share2 className="size-3.5" />
            <span>Share</span>
          </Button>

          <Button
            size="sm"
            className="h-8 text-xs font-medium gap-1.5 bg-primary text-primary-foreground"
            data-testid="btn-present-canvas"
          >
            <Presentation className="size-3.5" />
            <span>Present</span>
          </Button>
        </div>
      </div>

      {/* ── Document Canvas Surface ── */}
      <div className="rounded-xl border border-border bg-card p-6 md:p-8 shadow-xs space-y-8">
        {/* 1. Hero Banner Component */}
        <div
          className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/30 border border-blue-500/20 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
          data-testid="canvas-hero"
        >
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-xl bg-blue-600/30 border border-blue-400/40 text-blue-300 font-bold text-xl tracking-wider shadow-inner">
              {accountRecord.account.slice(0, 4).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">{accountRecord.canonicalName}</h2>
                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[10px]">
                  Strategic Account
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isDefaultAcme
                  ? "$1.2M ARR · Enterprise Tier · Contract MSA-2024 · Dec 15, 2025 Renewal"
                  : `${accountRecord.arr} ARR · Enterprise Tier · ${accountRecord.contractClause} · ${accountRecord.renewal} Renewal`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenTwin}
              className="h-7 text-xs bg-background/80 hover:bg-background gap-1 text-indigo-500 border-indigo-500/30"
            >
              <Sparkles className="size-3" />
              <span>Ask Twin</span>
            </Button>
          </div>
        </div>

        {/* 2. Executive Summary Callout Box */}
        <div
          className="rounded-lg border-l-4 border-l-indigo-500 border border-border/80 bg-indigo-50/30 dark:bg-indigo-950/20 p-4 space-y-1"
          data-testid="canvas-exec-summary"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
            <FileText className="size-4" />
            <span>Executive Summary</span>
          </div>
          <p className="text-xs text-foreground/90 leading-relaxed font-medium">
            {isDefaultAcme
              ? "Acme Corp is a strategic customer with $1.2M ARR and 82 health score. 3 renewal risks identified with recommended interventions."
              : accountRecord.riskSummary}
          </p>
        </div>

        {/* 3. Account Details Live Component */}
        <div className="space-y-3" data-testid="canvas-account-details">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Building2 className="size-4 text-primary" />
              <span>Account Details</span>
            </h3>
            <span className="text-xs text-muted-foreground">3 Key Stakeholders</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-muted/40 text-muted-foreground border-b border-border/60">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Contact</th>
                  <th className="py-2.5 px-3 font-semibold">Role</th>
                  <th className="py-2.5 px-3 font-semibold">Health</th>
                  <th className="py-2.5 px-3 font-semibold">Last Engagement</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {CONTACTS.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-3 font-semibold text-foreground flex items-center gap-2">
                      <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] font-bold">
                        {c.name.slice(0, 1)}
                      </div>
                      <span>{c.name}</span>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">{c.role}</td>
                    <td className="py-3 px-3">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                          c.health === "Strong" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                          c.health === "Neutral" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                          c.health === "At Risk" && "bg-red-500/10 text-red-600 border-red-500/20"
                        )}
                      >
                        {c.health}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">{c.lastEngagement}</td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReviewContract(c)}
                        className="h-6 px-2 text-[11px] font-medium gap-1 text-primary border-primary/20 hover:bg-primary/10"
                        data-testid={`btn-review-contract-${c.id}`}
                      >
                        <span>Review contract</span>
                        <ChevronRight className="size-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Renewal Timeline Live Component */}
        <div className="space-y-4" data-testid="canvas-renewal-timeline">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
              <Calendar className="size-4 text-emerald-500" />
              <span>Renewal Timeline</span>
            </h3>
            <span className="text-xs text-muted-foreground">Target Completion: Feb 1, 2026</span>
          </div>

          <div className="rounded-lg border border-border/80 bg-muted/20 p-5">
            <div className="grid grid-cols-4 gap-2 relative">
              {/* Milestone 1 */}
              <div
                onClick={() => setActiveMilestone(0)}
                className={cn(
                  "flex flex-col items-center text-center p-2 rounded-lg cursor-pointer transition-all",
                  activeMilestone === 0 ? "bg-background shadow-xs ring-1 ring-border" : "hover:bg-background/50"
                )}
              >
                <div className="size-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 flex items-center justify-center mb-1.5">
                  <CheckCircle2 className="size-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Contract Review</span>
                <span className="text-[11px] text-muted-foreground">Oct 1</span>
                <Badge variant="outline" className="mt-1 text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                  Completed
                </Badge>
              </div>

              {/* Milestone 2 */}
              <div
                onClick={() => setActiveMilestone(1)}
                className={cn(
                  "flex flex-col items-center text-center p-2 rounded-lg cursor-pointer transition-all",
                  activeMilestone === 1 ? "bg-background shadow-xs ring-1 ring-border" : "hover:bg-background/50"
                )}
              >
                <div className="size-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-600 flex items-center justify-center mb-1.5">
                  <CheckCircle2 className="size-4" />
                </div>
                <span className="text-xs font-bold text-foreground">Customer Call</span>
                <span className="text-[11px] text-muted-foreground">Nov 15</span>
                <Badge variant="outline" className="mt-1 text-[9px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                  Completed
                </Badge>
              </div>

              {/* Milestone 3 (Active) */}
              <div
                onClick={() => setActiveMilestone(2)}
                className={cn(
                  "flex flex-col items-center text-center p-2 rounded-lg cursor-pointer transition-all",
                  activeMilestone === 2 ? "bg-background shadow-xs ring-1 ring-primary/40" : "hover:bg-background/50"
                )}
              >
                <div className="size-7 rounded-full bg-indigo-500/20 border border-indigo-500 text-indigo-600 flex items-center justify-center mb-1.5 ring-2 ring-indigo-500/30">
                  <Clock className="size-4 animate-spin text-indigo-600" />
                </div>
                <span className="text-xs font-bold text-foreground">Proposal</span>
                <span className="text-[11px] text-muted-foreground">Jan 10</span>
                <Badge variant="outline" className="mt-1 text-[9px] bg-indigo-500/10 text-indigo-600 border-indigo-500/20">
                  In Progress
                </Badge>
              </div>

              {/* Milestone 4 */}
              <div
                onClick={() => setActiveMilestone(3)}
                className={cn(
                  "flex flex-col items-center text-center p-2 rounded-lg cursor-pointer transition-all",
                  activeMilestone === 3 ? "bg-background shadow-xs ring-1 ring-border" : "hover:bg-background/50"
                )}
              >
                <div className="size-7 rounded-full bg-muted border border-border text-muted-foreground flex items-center justify-center mb-1.5">
                  <span className="size-2 rounded-full bg-muted-foreground" />
                </div>
                <span className="text-xs font-bold text-foreground">Close</span>
                <span className="text-[11px] text-muted-foreground">Feb 1</span>
                <Badge variant="outline" className="mt-1 text-[9px] text-muted-foreground">
                  Upcoming
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contract Review Dialog */}
      <Dialog open={contractDialogOpen} onOpenChange={setContractDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="size-4 text-emerald-500" />
              <span>Review Contract — Acme Corp</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Contract MSA-2024 with stakeholder {selectedContact?.name} ({selectedContact?.role})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div className="p-3 rounded-lg border border-border bg-muted/30 space-y-1.5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Contract ID:</span>
                <span className="font-mono font-medium">MSA-2024-ACME</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Term:</span>
                <span className="font-medium">24 Months</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Value:</span>
                <span className="font-bold text-foreground">$1,200,000</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Governed Clause 14.2:</span>
                <span className="text-emerald-600 font-semibold">Sovereignty Verified</span>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setContractDialogOpen(false)}>
              Close
            </Button>
            <Button
              size="sm"
              className="bg-primary text-primary-foreground"
              onClick={() => {
                setContractDialogOpen(false);
                onOpenTwin?.();
              }}
            >
              Analyze with Twin
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
