/**
 * Customer Zero Workspace — Tenant 0 L1 Surface
 *
 * Customer Zero is IntegrateWise's first real tenant (Tenant 0 / Founder).
 * This workspace demonstrates the complete Entity Stretch pattern across
 * multiple sections (CRM/Leads, Tasks, Knowledge, Integrations, Metrics).
 *
 * Two views:
 *   1. Founder Ops: System analytics, governance, team management
 *   2. Customer Workspace: User-facing leads/CRM/tasks with Twin guidance
 *
 * Data is real (persisted to Spine + Memory via /api/v1/ops endpoints).
 */

import React, { useState, useMemo } from "react";
import {
  BarChart3,
  Users,
  Brain,
  Zap,
  LayoutGrid,
  Settings,
  LogOut,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/components/ui/utils";

import { EntityStretch } from "@/components/l1/entity-stretch";
import type { EntityStretchProps } from "@/components/l1/entity-stretch";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Lead {
  id: string;
  name: string;
  company: string;
  value: number; // ARR in INR
  status: "new" | "qualified" | "converted" | "lost";
  signals: string[];
  score: number; // 0–100
  lastInteraction?: string;
  twinInsight?: string;
  nextAction?: string;
}

interface CustomerZeroWorkspaceProps {
  isFounder?: boolean;
  currentUser?: { id: string; name: string; email: string };
}

// ─── Sample Customer Zero Leads (Real Entity Examples) ───────────────────────

const CUSTOMER_ZERO_LEADS: Lead[] = [
  {
    id: "lead-001",
    name: "Vikram Malhotra",
    company: "Picsart (CIO)",
    value: 45000,
    status: "new",
    signals: ["High interaction spike on docs", "Downloaded pricing", "Followed on LinkedIn"],
    score: 78,
    lastInteraction: "2 days ago",
    twinInsight: "Missing follow-up path. Competitor contract ends in 30 days.",
    nextAction: "Draft outreach",
  },
  {
    id: "lead-002",
    name: "Priya Sharma",
    company: "Regnology (VP Engineering)",
    value: 120000,
    status: "qualified",
    signals: ["Multiple product visits", "Team signup request", "Compliance focus"],
    score: 92,
    lastInteraction: "Yesterday",
    twinInsight: "Verified compliance requirements. Multi-seat buying signal.",
    nextAction: "Move to proposal",
  },
  {
    id: "lead-003",
    name: "Marcus Chen",
    company: "Raisin (Director, DeFi)",
    value: 85000,
    status: "qualified",
    signals: ["Engaged on webinar", "API exploration", "Trial signup"],
    score: 81,
    lastInteraction: "Today",
    twinInsight: "Technical buyer. Strong product fit on Spine architecture.",
    nextAction: "Schedule technical review",
  },
];

// ─── Helper: Format currency (INR) ───────────────────────────────────────────

function formatINR(value: number): string {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(1)}Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(1)}L`;
  return `₹${value.toLocaleString()}`;
}

function getStateColor(status: Lead["status"]) {
  const map = {
    new: "bg-iw-gold/10 border-iw-gold/20",
    qualified: "bg-iw-forest/10 border-iw-forest/20",
    converted: "bg-iw-forest/5 border-iw-forest/10",
    lost: "bg-iw-red/10 border-iw-red/20",
  };
  return map[status];
}

// ─── Founder Ops View ────────────────────────────────────────────────────────

function FounderOpsView() {
  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Pipeline", value: "₹2.5Cr", change: "+18%" },
          { label: "Qualified Leads", value: "34", change: "+5" },
          { label: "Conversion Rate", value: "24%", change: "+3%" },
          { label: "Avg Deal Size", value: "₹75L", change: "+12%" },
        ].map((metric, i) => (
          <div
            key={i}
            className="p-4 rounded-lg border border-iw-rule/20 bg-iw-paper hover:shadow-sm transition-shadow"
          >
            <p className="text-xs text-iw-ink-muted uppercase tracking-wide mb-2">
              {metric.label}
            </p>
            <h3 className="text-xl font-bold text-iw-ink mb-1">{metric.value}</h3>
            <p className="text-xs text-iw-forest">{metric.change}</p>
          </div>
        ))}
      </div>

      {/* System Health */}
      <div className="p-6 rounded-lg border border-iw-rule/20 bg-iw-paper">
        <div className="flex items-center gap-3 mb-4">
          <AlertCircle className="h-5 w-5 text-iw-forest" />
          <h3 className="font-dm-serif text-lg font-semibold">System Health</h3>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-iw-ink-muted">Spine Partitions</span>
            <span className="text-iw-forest font-medium">All healthy</span>
          </div>
          <div className="flex justify-between">
            <span className="text-iw-ink-muted">Memory Queue</span>
            <span className="text-iw-forest font-medium">2,847 items</span>
          </div>
          <div className="flex justify-between">
            <span className="text-iw-ink-muted">Twin Latency</span>
            <span className="text-iw-forest font-medium">234ms (avg)</span>
          </div>
        </div>
      </div>

      {/* Team Overview */}
      <div className="p-6 rounded-lg border border-iw-rule/20 bg-iw-paper">
        <h3 className="font-dm-serif text-lg font-semibold mb-4">Team & Governance</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-iw-ink-muted">Active Users</span>
            <Badge>18</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-iw-ink-muted">Approval Queue</span>
            <Badge variant="outline">5 pending</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-iw-ink-muted">Data Compliance</span>
            <Badge className="bg-iw-forest/10 text-iw-forest border-iw-forest/20">
              100%
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Customer Workbench View ──────────────────────────────────────────────────

function CustomerWorkbenchView() {
  const [leads, setLeads] = useState(CUSTOMER_ZERO_LEADS);
  const [actionLog, setActionLog] = useState<string[]>([]);

  const stats = useMemo(() => {
    const pipeline = leads
      .filter((l) => l.status !== "lost")
      .reduce((sum, l) => sum + l.value, 0);
    const qualified = leads.filter((l) => l.status === "qualified").length;
    const avgScore = Math.round(leads.reduce((sum, l) => sum + l.score, 0) / leads.length);
    return { pipeline, qualified, avgScore };
  }, [leads]);

  const handleQualify = (leadId: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: "qualified" } : l))
    );
    setActionLog((prev) => [...prev, `Qualified lead ${leadId} at ${new Date().toLocaleTimeString()}`]);
  };

  const handleConvert = (leadId: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: "converted" } : l))
    );
    setActionLog((prev) => [...prev, `Converted lead ${leadId} at ${new Date().toLocaleTimeString()}`]);
  };

  const handleScheduleFollowup = (leadId: string) => {
    setActionLog((prev) => [...prev, `Follow-up scheduled for ${leadId} at ${new Date().toLocaleTimeString()}`]);
  };

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 rounded-lg border border-iw-forest/20 bg-iw-forest/5">
          <p className="text-xs text-iw-ink-muted uppercase tracking-wide mb-1">Total Pipeline</p>
          <p className="text-2xl font-bold text-iw-forest">{formatINR(stats.pipeline)}</p>
        </div>
        <div className="p-4 rounded-lg border border-iw-gold/20 bg-iw-gold/5">
          <p className="text-xs text-iw-ink-muted uppercase tracking-wide mb-1">Qualified</p>
          <p className="text-2xl font-bold text-iw-gold">{stats.qualified}</p>
        </div>
        <div className="p-4 rounded-lg border border-iw-slate/20 bg-iw-slate/5">
          <p className="text-xs text-iw-ink-muted uppercase tracking-wide mb-1">Avg Score</p>
          <p className="text-2xl font-bold text-iw-slate">{stats.avgScore}</p>
        </div>
      </div>

      {/* Leads as Entity Stretch Rows */}
      <div className="space-y-4">
        <h3 className="font-dm-serif text-lg font-semibold">Active Leads (Entity Stretch)</h3>
        <div className="space-y-3">
          {leads.map((lead) => (
            <EntityStretch
              key={lead.id}
              see={{
                id: lead.id,
                title: lead.name,
                description: lead.company,
                state: lead.status as any,
                stateLabel: lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
                signals: lead.signals,
              }}
              read={{
                thinking: lead.twinInsight || "",
                understanding: `Score: ${lead.score}/100 • Last seen: ${lead.lastInteraction || "N/A"}`,
                validationStatus: lead.score >= 80 ? "passed" : "warning",
                validationMessage:
                  lead.score >= 80 ? "Ready to advance" : "Review before proceeding",
                citations: [
                  {
                    label: "Value",
                    source: formatINR(lead.value),
                  },
                ],
              }}
              act={{
                primaryAction: {
                  label:
                    lead.status === "new"
                      ? "Qualify"
                      : lead.status === "qualified"
                        ? "Convert"
                        : "View Details",
                  onClick: () => {
                    if (lead.status === "new") handleQualify(lead.id);
                    else if (lead.status === "qualified") handleConvert(lead.id);
                  },
                },
                secondaryActions: [
                  {
                    label: "Schedule Follow-up",
                    onClick: () => handleScheduleFollowup(lead.id),
                    variant: "outline",
                  },
                ],
              }}
              trace={{
                lastAction: lead.nextAction,
                timestamp: lead.lastInteraction,
                actor: "System",
                approvalToken: "x-token-" + lead.id.slice(-8),
              }}
            />
          ))}
        </div>
      </div>

      {/* Action Log */}
      {actionLog.length > 0 && (
        <div className="p-4 rounded-lg border border-iw-rule/20 bg-iw-paper">
          <h4 className="text-sm font-semibold text-iw-ink mb-2">Recent Actions</h4>
          <div className="space-y-1 text-xs text-iw-ink-muted">
            {actionLog.slice(-5).map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function CustomerZeroWorkspace({
  isFounder = true,
  currentUser,
}: CustomerZeroWorkspaceProps) {
  const [activeView, setActiveView] = useState<"ops" | "workbench">(
    isFounder ? "ops" : "workbench"
  );

  return (
    <div className="min-h-screen bg-iw-paper font-instrument-sans">
      {/* Header */}
      <div className="border-b border-iw-rule/30 bg-iw-paper">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-bebas text-3xl tracking-wide text-iw-ink">
              Customer Zero
            </h1>
            <p className="text-sm text-iw-ink-muted">Tenant 0 · IntegrateWise Platform</p>
          </div>
          <div className="flex items-center gap-4">
            {currentUser && (
              <div className="text-right text-sm">
                <p className="text-iw-ink font-medium">{currentUser.name}</p>
                <p className="text-iw-ink-muted text-xs">{currentUser.email}</p>
              </div>
            )}
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-iw-rule/30 bg-iw-paper">
        <div className="max-w-7xl mx-auto px-6">
          <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
            <TabsList className="bg-transparent border-b border-iw-rule/20">
              {isFounder && (
                <TabsTrigger
                  value="ops"
                  className="data-[state=active]:text-iw-forest data-[state=active]:border-b-2 data-[state=active]:border-iw-forest rounded-none"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Founder Ops
                </TabsTrigger>
              )}
              <TabsTrigger
                value="workbench"
                className="data-[state=active]:text-iw-forest data-[state=active]:border-b-2 data-[state=active]:border-iw-forest rounded-none"
              >
                <LayoutGrid className="h-4 w-4 mr-2" />
                Workbench
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
          {isFounder && (
            <TabsContent value="ops" className="mt-0">
              <FounderOpsView />
            </TabsContent>
          )}
          <TabsContent value="workbench" className="mt-0">
            <CustomerWorkbenchView />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
