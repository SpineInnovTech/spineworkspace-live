"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Share2,
  Building2,
  User,
  FileText,
  Calendar,
  Activity,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Filter,
  Layers,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

import { resolveAccountRecord } from "../tenant-work-continuity";

export interface GraphModeProps {
  selectedAccount?: string;
  onOpenCanvas?: () => void;
  onOpenTwin?: (entityName: string) => void;
  className?: string;
}

interface GraphNode {
  id: string;
  category: "customer" | "people" | "documents" | "renewals" | "health" | "support" | "opportunities";
  label: string;
  sublabel: string;
  x: number; // percentage in SVG viewBox 0..100
  y: number;
  color: string;
  borderColor: string;
  fillColor: string;
  icon: React.ComponentType<{ className?: string }>;
  details: {
    title: string;
    description: string;
    metrics?: { label: string; value: string }[];
  };
}

const NODES: GraphNode[] = [
  {
    id: "hub",
    category: "customer",
    label: "Acme Corp",
    sublabel: "$1.2M ARR",
    x: 50,
    y: 50,
    color: "#2563eb",
    borderColor: "#3b82f6",
    fillColor: "rgba(59, 130, 246, 0.15)",
    icon: Building2,
    details: {
      title: "Acme Corporation",
      description: "Primary enterprise anchor customer with active multi-year contract and high strategic significance.",
      metrics: [
        { label: "ARR", value: "$1,200,000" },
        { label: "Tier", value: "Strategic Enterprise" },
        { label: "Status", value: "Active / Governed" },
      ],
    },
  },
  {
    id: "people",
    category: "people",
    label: "Sarah Chen",
    sublabel: "VP, IT",
    x: 50,
    y: 16,
    color: "#9333ea",
    borderColor: "#a855f7",
    fillColor: "rgba(168, 85, 247, 0.15)",
    icon: User,
    details: {
      title: "Sarah Chen",
      description: "VP of Information Technology and executive sponsor for the SpineWorkspace deployment.",
      metrics: [
        { label: "Role", value: "VP, IT" },
        { label: "Engagement", value: "High (2 days ago)" },
        { label: "Sentiment", value: "Champion" },
      ],
    },
  },
  {
    id: "renewals",
    category: "renewals",
    label: "Renewal",
    sublabel: "Dec 15, 2025",
    x: 82,
    y: 28,
    color: "#e11d48",
    borderColor: "#f43f5e",
    fillColor: "rgba(244, 63, 94, 0.15)",
    icon: Calendar,
    details: {
      title: "Renewal Operations",
      description: "Upcoming $1.2M contract renewal scheduled for Dec 15, 2025. Proposal currently drafted.",
      metrics: [
        { label: "Date", value: "Dec 15, 2025" },
        { label: "Target ARR", value: "$1.44M (+20%)" },
        { label: "Stage", value: "Proposal Preparation" },
      ],
    },
  },
  {
    id: "health",
    category: "health",
    label: "Health Score",
    sublabel: "82 (Strong)",
    x: 80,
    y: 72,
    color: "#059669",
    borderColor: "#10b981",
    fillColor: "rgba(16, 185, 129, 0.15)",
    icon: Activity,
    details: {
      title: "Customer Health Telemetry",
      description: "Composite health score computed from daily product usage, support tickets, and stakeholder sentiment.",
      metrics: [
        { label: "Score", value: "82 / 100" },
        { label: "Trend", value: "+5 pts this month" },
        { label: "Rating", value: "Strong" },
      ],
    },
  },
  {
    id: "support",
    category: "support",
    label: "5 Support Tickets",
    sublabel: "2 critical",
    x: 50,
    y: 84,
    color: "#ea580c",
    borderColor: "#f97316",
    fillColor: "rgba(249, 115, 22, 0.15)",
    icon: AlertTriangle,
    details: {
      title: "Support Operations",
      description: "5 total open tickets, 2 flagged high-priority around data export and custom webhooks.",
      metrics: [
        { label: "Total Open", value: "5 Tickets" },
        { label: "Critical", value: "2 High Severity" },
        { label: "Avg Resolution", value: "4.2 Hours" },
      ],
    },
  },
  {
    id: "opportunities",
    category: "opportunities",
    label: "3 Open Opportunities",
    sublabel: "$2.4M",
    x: 18,
    y: 72,
    color: "#16a34a",
    borderColor: "#22c55e",
    fillColor: "rgba(34, 197, 94, 0.15)",
    icon: TrendingUp,
    details: {
      title: "Expansion Opportunities",
      description: "3 qualified expansion pipelines across Engineering and Operations business units.",
      metrics: [
        { label: "Total Value", value: "$2,400,000" },
        { label: "Deals", value: "3 Units" },
        { label: "Expected Close", value: "Q1 2026" },
      ],
    },
  },
  {
    id: "documents",
    category: "documents",
    label: "Contract",
    sublabel: "MSA-2024",
    x: 18,
    y: 32,
    color: "#0284c7",
    borderColor: "#0ea5e9",
    fillColor: "rgba(14, 165, 233, 0.15)",
    icon: FileText,
    details: {
      title: "Master Services Agreement",
      description: "Master agreement governing enterprise terms, uptime SLA (99.9%), and sovereign execution parameters.",
      metrics: [
        { label: "Contract ID", value: "MSA-2024-ACME" },
        { label: "Clause 14.2", value: "Governed Verified" },
        { label: "Term", value: "24 Months" },
      ],
    },
  },
];

const CATEGORIES = [
  { id: "customer", label: "Customer", color: "bg-blue-500" },
  { id: "people", label: "People", color: "bg-purple-500" },
  { id: "documents", label: "Documents", color: "bg-sky-500" },
  { id: "opportunities", label: "Opportunities", color: "bg-green-500" },
  { id: "support", label: "Support", color: "bg-orange-500" },
  { id: "renewals", label: "Renewals", color: "bg-red-500" },
];

export function GraphMode({
  selectedAccount = "Acme Corp",
  onOpenCanvas,
  onOpenTwin,
  className,
}: GraphModeProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>("hub");
  const [activeFilters, setActiveFilters] = useState<string[]>(CATEGORIES.map((c) => c.id));

  const accountRecord = resolveAccountRecord(selectedAccount);
  const isDefaultAcme = accountRecord.account === "Acme Corp";

  const dynamicNodes: GraphNode[] = NODES.map((node) => {
    if (node.id === "hub") {
      return {
        ...node,
        label: accountRecord.account,
        sublabel: isDefaultAcme ? "$1.2M ARR" : `${accountRecord.arr} ARR`,
        details: {
          title: accountRecord.canonicalName,
          description: isDefaultAcme
            ? "Primary enterprise anchor customer with active multi-year contract and high strategic significance."
            : accountRecord.riskSummary,
          metrics: [
            { label: "ARR", value: accountRecord.arr },
            { label: "Health", value: `${accountRecord.healthScore} (${accountRecord.health})` },
            { label: "Source ID", value: accountRecord.externalRecordId },
          ],
        },
      };
    }
    return node;
  });

  const selectedNode = dynamicNodes.find((n) => n.id === selectedNodeId) ?? dynamicNodes[0];

  const toggleFilter = (catId: string) => {
    setActiveFilters((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const hubNode = dynamicNodes[0];
  const radialNodes = dynamicNodes.slice(1).filter((n) => activeFilters.includes(n.category));

  return (
    <div
      className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="graph-mode"
    >
      {/* ── Title Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground" data-testid="graph-account-title">
              {accountRecord.account} — Context Graph
            </h1>
            <Badge variant="outline" className="text-xs bg-muted/60">
              Interactive Relationship Lineage
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Visual relationship graph with business context and cross-domain connections · Source: {accountRecord.sourceProvider}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenCanvas}
            className="h-8 text-xs font-medium gap-1.5"
            data-testid="btn-open-canvas-from-graph"
          >
            <FileText className="size-3.5 text-primary" />
            <span>Open in Canvas</span>
          </Button>

          <Button
            size="sm"
            onClick={() => onOpenTwin?.(selectedNode.label)}
            className="h-8 text-xs font-medium gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white"
            data-testid="btn-ask-twin-graph"
          >
            <Sparkles className="size-3.5" />
            <span>Analyze with Twin</span>
          </Button>
        </div>
      </div>

      {/* ── Main Graph Surface & Legend Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Interactive SVG Radial Graph (3 Columns) */}
        <div className="lg:col-span-3">
          <Card className="p-4 bg-card/70 border-border/80 shadow-xs relative overflow-hidden min-h-[520px] flex items-center justify-center">
            {/* SVG Visual Canvas */}
            <svg
              viewBox="0 0 100 100"
              className="w-full h-[480px] max-w-2xl select-none"
              preserveAspectRatio="xMidYMid meet"
              data-testid="context-graph-svg"
            >
              {/* Radial Links to Center Hub */}
              {radialNodes.map((node) => {
                const isSelected = selectedNodeId === node.id || selectedNodeId === "hub";
                return (
                  <line
                    key={`link-${node.id}`}
                    x1={hubNode.x}
                    y1={hubNode.y}
                    x2={node.x}
                    y2={node.y}
                    stroke={isSelected ? node.borderColor : "currentColor"}
                    strokeOpacity={isSelected ? 0.6 : 0.15}
                    strokeWidth={isSelected ? 0.6 : 0.3}
                    strokeDasharray={node.category === "renewals" ? "1, 1" : undefined}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* Connecting Radial Nodes */}
              {radialNodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer group"
                    transform={`translate(${node.x}, ${node.y})`}
                    data-testid={`node-${node.id}`}
                  >
                    {/* Pulsing ring on selection */}
                    {isSelected && (
                      <circle
                        r="7"
                        fill="none"
                        stroke={node.borderColor}
                        strokeWidth="0.4"
                        strokeOpacity="0.5"
                        className="animate-ping"
                      />
                    )}

                    {/* Node circle */}
                    <circle
                      r="5"
                      fill={node.fillColor}
                      stroke={node.borderColor}
                      strokeWidth={isSelected ? "0.8" : "0.5"}
                      className="transition-all duration-200 group-hover:scale-110"
                    />

                    {/* Node Labels */}
                    <text
                      y="7.5"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="2.4"
                      fontWeight="bold"
                      className="fill-foreground font-sans pointer-events-none"
                    >
                      {node.label}
                    </text>
                    <text
                      y="10.2"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="1.9"
                      className="fill-muted-foreground font-sans pointer-events-none"
                    >
                      {node.sublabel}
                    </text>
                  </g>
                );
              })}

              {/* Center Hub Node (Acme Corp) */}
              <g
                onClick={() => setSelectedNodeId("hub")}
                className="cursor-pointer group"
                transform={`translate(${hubNode.x}, ${hubNode.y})`}
                data-testid="node-hub"
              >
                {selectedNodeId === "hub" && (
                  <circle
                    r="9.5"
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="0.5"
                    strokeOpacity="0.4"
                    className="animate-pulse"
                  />
                )}
                <circle
                  r="7.5"
                  fill="rgba(59, 130, 246, 0.2)"
                  stroke="#3b82f6"
                  strokeWidth={selectedNodeId === "hub" ? "1.2" : "0.8"}
                  className="transition-all duration-200 group-hover:scale-105"
                />
                <text
                  y="-0.5"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="2.8"
                  fontWeight="bold"
                  className="fill-foreground font-sans pointer-events-none"
                >
                  Acme Corp
                </text>
                <text
                  y="2.5"
                  textAnchor="middle"
                  fill="#3b82f6"
                  fontSize="2.2"
                  fontWeight="600"
                  className="font-sans pointer-events-none"
                >
                  $1.2M ARR
                </text>
              </g>
            </svg>
          </Card>
        </div>

        {/* Right Sidebar: Legend & Selected Node Inspector (1 Column) */}
        <div className="space-y-6">
          {/* Legend & Filter Card */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
              <Filter className="size-3 text-primary" />
              <span>Legend & Filters</span>
            </h3>
            <div className="space-y-1.5 text-xs">
              {CATEGORIES.map((cat) => {
                const isActive = activeFilters.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleFilter(cat.id)}
                    className={cn(
                      "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md transition-colors text-left",
                      isActive ? "bg-muted/40 text-foreground font-medium" : "text-muted-foreground/60 opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className={cn("size-2 rounded-full", cat.color)} />
                      <span>{cat.label}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {isActive ? "Visible" : "Hidden"}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Node Inspector Card */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs space-y-3" data-testid="node-inspector">
            <div className="flex items-center gap-2 pb-2 border-b border-border/60">
              <div
                className="size-7 rounded-lg flex items-center justify-center text-white"
                style={{ backgroundColor: selectedNode.color }}
              >
                <selectedNode.icon className="size-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-foreground">{selectedNode.details.title}</h4>
                <span className="text-[10px] text-muted-foreground uppercase">{selectedNode.category}</span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              {selectedNode.details.description}
            </p>

            {selectedNode.details.metrics && (
              <div className="space-y-1.5 pt-2 border-t border-border/60 text-xs">
                {selectedNode.details.metrics.map((m) => (
                  <div key={m.label} className="flex justify-between">
                    <span className="text-muted-foreground text-[11px]">{m.label}:</span>
                    <span className="font-semibold text-foreground text-[11px]">{m.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex flex-col gap-1.5">
              <Button
                size="sm"
                variant="outline"
                onClick={onOpenCanvas}
                className="w-full h-7 text-xs font-medium gap-1 text-primary"
              >
                <span>View Details in Canvas</span>
                <ChevronRight className="size-3" />
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
