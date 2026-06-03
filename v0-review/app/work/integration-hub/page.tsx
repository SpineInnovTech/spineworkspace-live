"use client";

import { useState } from "react";
import { connectors } from "@/lib/mock-data";
import {
  Plug,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  PauseCircle,
  ExternalLink,
  Plus,
  Zap,
  Globe,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const allConnectors = [
  ...connectors,
  {
    id: "c11",
    name: "Zendesk",
    category: "Support",
    status: "live" as const,
    lastSync: "3 min ago",
    recordsLoaded: 1892,
  },
  {
    id: "c12",
    name: "Segment",
    category: "Analytics",
    status: "live" as const,
    lastSync: "7 min ago",
    recordsLoaded: 8234,
  },
  {
    id: "c13",
    name: "Linear",
    category: "Projects",
    status: "live" as const,
    lastSync: "2 min ago",
    recordsLoaded: 234,
  },
  {
    id: "c14",
    name: "Figma",
    category: "Design",
    status: "paused" as const,
    lastSync: "Paused",
    recordsLoaded: 0,
  },
  {
    id: "c15",
    name: "Webflow",
    category: "Website",
    status: "live" as const,
    lastSync: "5 min ago",
    recordsLoaded: 142,
  },
  {
    id: "c16",
    name: "Airtable",
    category: "Data",
    status: "live" as const,
    lastSync: "9 min ago",
    recordsLoaded: 567,
  },
  {
    id: "c17",
    name: "Apollo.io",
    category: "CRM",
    status: "live" as const,
    lastSync: "4 min ago",
    recordsLoaded: 3421,
  },
  {
    id: "c18",
    name: "Clearbit",
    category: "Enrichment",
    status: "live" as const,
    lastSync: "11 min ago",
    recordsLoaded: 981,
  },
  {
    id: "c19",
    name: "DocuSign",
    category: "Legal",
    status: "live" as const,
    lastSync: "14 min ago",
    recordsLoaded: 76,
  },
  {
    id: "c20",
    name: "QuickBooks",
    category: "Finance",
    status: "syncing" as const,
    lastSync: "Syncing...",
    recordsLoaded: 0,
  },
];

const statusIcon: Record<string, React.ReactNode> = {
  live: <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#2D6A4F" }} />,
  syncing: <RefreshCw className="h-3.5 w-3.5 animate-spin" style={{ color: "#1A3A2A" }} />,
  error: <AlertCircle className="h-3.5 w-3.5" style={{ color: "#C0392B" }} />,
  paused: <PauseCircle className="h-3.5 w-3.5" style={{ color: "#B8C8C0" }} />,
};

const statusLabel: Record<string, { bg: string; color: string; border: string; text: string }> = {
  live: { bg: "#E8F3ED", color: "#2D6A4F", border: "#C0D8CA", text: "live" },
  syncing: { bg: "#EAF0EC", color: "#1A3A2A", border: "#C0D4C8", text: "syncing" },
  error: { bg: "#FDECEA", color: "#C0392B", border: "#FACAC4", text: "error" },
  paused: { bg: "#F5F2EB", color: "#8A9E94", border: "#DDD8CE", text: "paused" },
};

const categories = [...new Set(allConnectors.map((c) => c.category))];

// Nango-powered connectors that can be added
const nangoAvailable = [
  "Salesforce",
  "HubSpot",
  "Slack",
  "Google Workspace",
  "Notion",
  "Jira",
  "Stripe",
  "GitHub",
  "Intercom",
  "Mixpanel",
  "Zendesk",
  "Linear",
];

export default function IntegrationHubPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showNangoModal, setShowNangoModal] = useState(false);

  const filtered = selectedCategory
    ? allConnectors.filter((c) => c.category === selectedCategory)
    : allConnectors;

  const liveCount = allConnectors.filter((c) => c.status === "live").length;
  const errorCount = allConnectors.filter((c) => c.status === "error").length;
  const pausedCount = allConnectors.filter((c) => c.status === "paused").length;
  const totalRecords = allConnectors.reduce((acc, c) => acc + c.recordsLoaded, 0);

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-xl font-bold"
            style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
          >
            Integration Hub
          </h1>
          <p className="text-sm mt-1" style={{ color: "#8A9E94" }}>
            20 connectors powered by Nango. Shared context flows through every tool.
          </p>
        </div>
        <button
          onClick={() => setShowNangoModal(true)}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          style={{ background: "#1A3A2A", color: "#FAF8F5" }}
        >
          <Plus className="h-4 w-4" />
          Connect via Nango
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total Connectors", value: allConnectors.length.toString(), sub: "configured" },
          { label: "Live", value: liveCount.toString(), sub: "syncing now", accent: "#2D6A4F" },
          {
            label: "Errors",
            value: errorCount.toString(),
            sub: "need attention",
            accent: errorCount > 0 ? "#C0392B" : undefined,
          },
          {
            label: "Records Loaded",
            value: totalRecords.toLocaleString(),
            sub: "across all tools",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
          >
            <p className="text-[10px] uppercase tracking-wide mb-1" style={{ color: "#8A9E94" }}>
              {stat.label}
            </p>
            <p
              className="text-2xl font-bold"
              style={{ fontFamily: "Georgia, serif", color: stat.accent ?? "#1A3A2A" }}
            >
              {stat.value}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: "#B8C8C0" }}>
              {stat.sub}
            </p>
          </div>
        ))}
      </div>

      {/* Nango banner */}
      <div
        className="flex items-center justify-between rounded-xl px-5 py-4"
        style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
      >
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5" style={{ color: "#1A3A2A" }} />
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "#1A3A2A", fontFamily: "Georgia, serif" }}
            >
              Powered by Nango
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#4A6458" }}>
              All external connections route through Nango&apos;s unified auth layer. OAuth tokens,
              credential refresh, and sync logs are managed automatically.
            </p>
          </div>
        </div>
        <a
          href="https://www.nango.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-medium shrink-0 ml-4 transition-colors"
          style={{ color: "#B8943F" }}
        >
          Nango docs <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className="text-xs font-medium rounded-full px-3 py-1 transition-colors"
          style={{
            background: selectedCategory === null ? "#1A3A2A" : "#F5F2EB",
            color: selectedCategory === null ? "#FAF8F5" : "#4A6458",
            border: "1px solid",
            borderColor: selectedCategory === null ? "#1A3A2A" : "#DDD8CE",
          }}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
            className="text-xs font-medium rounded-full px-3 py-1 transition-colors"
            style={{
              background: selectedCategory === cat ? "#1A3A2A" : "#F5F2EB",
              color: selectedCategory === cat ? "#FAF8F5" : "#4A6458",
              border: "1px solid",
              borderColor: selectedCategory === cat ? "#1A3A2A" : "#DDD8CE",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Connector grid */}
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((c) => {
          const badge = statusLabel[c.status];
          return (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{
                background: "#FFFFFF",
                border: `1px solid ${c.status === "error" ? "#FACAC4" : "#DDD8CE"}`,
              }}
            >
              <div
                className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "#F5F2EB" }}
              >
                <Plug className="h-4 w-4" style={{ color: "#1A3A2A" }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: "#1A3A2A" }}>
                  {c.name}
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: "#8A9E94" }}>
                  {c.category} · {c.lastSync}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5">
                  {statusIcon[c.status]}
                  <span
                    className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                    style={{
                      background: badge.bg,
                      color: badge.color,
                      border: `1px solid ${badge.border}`,
                    }}
                  >
                    {badge.text}
                  </span>
                </div>
                {c.recordsLoaded > 0 && (
                  <span className="text-[10px]" style={{ color: "#B8C8C0" }}>
                    {c.recordsLoaded.toLocaleString()} records
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Nango connect modal */}
      {showNangoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(14,34,24,0.4)" }}
        >
          <div
            className="w-[480px] rounded-2xl p-6 space-y-5"
            style={{ background: "#FAF8F5", border: "1px solid #DDD8CE" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <p
                  className="text-base font-bold"
                  style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
                >
                  Connect a new integration
                </p>
                <p className="text-xs mt-1" style={{ color: "#8A9E94" }}>
                  Powered by Nango — OAuth is handled automatically.
                </p>
              </div>
              <button
                onClick={() => setShowNangoModal(false)}
                className="text-[#8A9E94] hover:text-[#1A3A2A] transition-colors text-sm"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {nangoAvailable.map((name) => {
                const isConnected = allConnectors.some(
                  (c) => c.name === name && c.status !== "paused"
                );
                return (
                  <button
                    key={name}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-colors"
                    style={{
                      background: isConnected ? "#EAF0EC" : "#FFFFFF",
                      border: `1px solid ${isConnected ? "#C0D4C8" : "#DDD8CE"}`,
                    }}
                  >
                    <Plug
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: isConnected ? "#2D6A4F" : "#8A9E94" }}
                    />
                    <span
                      className="text-xs font-medium"
                      style={{ color: isConnected ? "#1A3A2A" : "#4A6458" }}
                    >
                      {name}
                    </span>
                    {isConnected && (
                      <CheckCircle2
                        className="h-3 w-3 ml-auto shrink-0"
                        style={{ color: "#2D6A4F" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3"
              style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
            >
              <Zap className="h-4 w-4 shrink-0" style={{ color: "#B8943F" }} />
              <p className="text-xs" style={{ color: "#8A6A2A" }}>
                Operator will route all approved playbook executions through the selected connector.
                Memory and context are shared automatically via Spine.
              </p>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                className="flex-1 text-sm font-semibold py-2.5 rounded-xl transition-colors"
                style={{ background: "#1A3A2A", color: "#FAF8F5" }}
              >
                Connect selected
              </button>
              <button
                onClick={() => setShowNangoModal(false)}
                className="flex-1 text-sm font-medium py-2.5 rounded-xl transition-colors"
                style={{ background: "transparent", color: "#4A6458", border: "1px solid #DDD8CE" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
