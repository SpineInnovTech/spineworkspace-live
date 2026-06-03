"use client";

import { useState } from "react";

export type L2Tab =
  | "spine"
  | "context"
  | "knowledge"
  | "entity360"
  | "think"
  | "act"
  | "trust"
  | "memory";

interface L2DrawerProps {
  open: boolean;
  onToggle: () => void;
}

export default function L2Drawer({ open, onToggle }: L2DrawerProps) {
  const [activeTab, setActiveTab] = useState<L2Tab>("spine");

  return (
    <>
      {/* Handle */}
      <button
        onClick={onToggle}
        className="fixed left-1/2 -translate-x-1/2 z-50 px-5 py-1.5 rounded-t-lg text-[11px] font-semibold border-t border-x transition-all hover:py-2"
        style={{
          bottom: open ? 320 : 0,
          background: "var(--card)",
          borderColor: "var(--border)",
          color: "var(--ink-muted)",
        }}
      >
        {open
          ? "✨ Cognitive Workspace (L2) — Click to close"
          : "✨ Cognitive Workspace (L2) — Click or press ⌘J"}
      </button>

      {/* Drawer */}
      <div
        className="fixed left-56 right-0 z-40 border-t transition-all duration-300 ease-out flex flex-col"
        style={{
          bottom: 0,
          height: open ? 320 : 0,
          background: "var(--card)",
          borderColor: "var(--border)",
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
        }}
      >
        {open && (
          <>
            {/* Tabs */}
            <div
              className="flex gap-1 px-4 pt-3 pb-0 border-b"
              style={{ borderColor: "var(--border)" }}
            >
              {(
                [
                  { id: "spine", label: "Spine", icon: "🧠" },
                  { id: "context", label: "Context", icon: "🔍" },
                  { id: "knowledge", label: "Knowledge", icon: "📚" },
                  { id: "entity360", label: "Entity 360", icon: "◎" },
                  { id: "think", label: "Think", icon: "💭" },
                  { id: "act", label: "Act", icon: "⚡" },
                  { id: "trust", label: "Trust", icon: "🛡️" },
                  { id: "memory", label: "Memory", icon: "📝" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className="px-3 py-2 text-[11px] font-medium rounded-t-lg transition-colors border-b-2"
                  style={{
                    background: activeTab === t.id ? "var(--paper-dark)" : "transparent",
                    color: activeTab === t.id ? "var(--forest)" : "var(--ink-muted)",
                    borderColor: activeTab === t.id ? "var(--gold)" : "transparent",
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5">
              {activeTab === "spine" && <SpinePanel />}
              {activeTab === "context" && <ContextPanel />}
              {activeTab === "knowledge" && <KnowledgePanel />}
              {activeTab === "entity360" && <Entity360Panel />}
              {activeTab === "think" && <ThinkPanel />}
              {activeTab === "act" && <ActPanel />}
              {activeTab === "trust" && <TrustPanel />}
              {activeTab === "memory" && <L2MemoryPanel />}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{children}</div>;
}

function StatCard({
  title,
  value,
  sub,
  color = "var(--forest)",
}: {
  title: string;
  value: string;
  sub: string;
  color?: string;
}) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
    >
      <p
        className="text-[10px] font-medium uppercase tracking-wide mb-1"
        style={{ color: "var(--ink-muted)" }}
      >
        {title}
      </p>
      <p className="text-xl font-bold" style={{ color }}>
        {value}
      </p>
      <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
        {sub}
      </p>
    </div>
  );
}

function SpinePanel() {
  return (
    <div className="space-y-4">
      <CardGrid>
        <StatCard
          title="Spine Health"
          value="98.4%"
          sub="All systems operational"
          color="var(--health-green)"
        />
        <StatCard
          title="Projection Coverage"
          value="94%"
          sub="16 of 17 entity types mapped"
          color="var(--forest-light)"
        />
        <StatCard
          title="Connectors Active"
          value="8/8"
          sub="Salesforce, HubSpot, NetSuite, Zendesk..."
          color="var(--gold)"
        />
        <StatCard title="Last Sync" value="2m ago" sub="Next: real-time streaming" />
      </CardGrid>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
          Continuity Substrate
        </p>
        <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          Session state, user preferences, and org knowledge persist across model switches and
          provider changes. No data loss on failover. Vector index:{" "}
          <strong style={{ color: "var(--forest)" }}>12.4M embeddings</strong>.
        </p>
      </div>
    </div>
  );
}

function ContextPanel() {
  return (
    <div className="space-y-4">
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
          Active Context Window
        </p>
        <div className="space-y-2">
          {[
            {
              source: "Account Success",
              items: "Acme Corp, MedCore Health, Vantage Telecom",
              tokens: "4,230",
            },
            {
              source: "BizOps",
              items: "Q2 OKRs, Marketing ROI, Engineering Velocity",
              tokens: "2,891",
            },
            {
              source: "Spine Projection",
              items: "Canonical Account Node 1, Deal Node 3",
              tokens: "1,204",
            },
          ].map((ctx) => (
            <div
              key={ctx.source}
              className="flex items-center justify-between py-1.5 border-b last:border-0"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <p className="text-[11px] font-medium" style={{ color: "var(--forest)" }}>
                  {ctx.source}
                </p>
                <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                  {ctx.items}
                </p>
              </div>
              <span
                className="text-[10px] px-2 py-0.5 rounded"
                style={{ background: "var(--card)", color: "var(--ink-muted)" }}
              >
                {ctx.tokens} tokens
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function KnowledgePanel() {
  return (
    <div className="space-y-4">
      <p
        className="text-[10px] font-bold uppercase tracking-widest"
        style={{ color: "var(--ink-muted)" }}
      >
        Knowledge Panel — semantic search, topics, and recent articles from the org memory.
      </p>
      <div className="grid grid-cols-3 gap-3">
        {[
          { topic: "Renewal Playbooks", articles: 12, last: "2 days ago" },
          { topic: "API Migration Guide", articles: 8, last: "1 week ago" },
          { topic: "Competitive Intel", articles: 24, last: "3 days ago" },
          { topic: "QBR Templates", articles: 6, last: "1 month ago" },
          { topic: "Churn Signals", articles: 18, last: "5 days ago" },
          { topic: "Expansion Tactics", articles: 9, last: "2 weeks ago" },
        ].map((k) => (
          <div
            key={k.topic}
            className="rounded-lg p-3"
            style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
              {k.topic}
            </p>
            <p className="text-[10px] mt-1" style={{ color: "var(--ink-muted)" }}>
              {k.articles} articles · {k.last}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Entity360Panel() {
  return (
    <div className="space-y-4">
      <CardGrid>
        <StatCard title="Active Spine Nodes" value="1,247" sub="CTX_BIZOPS scope" />
        <StatCard
          title="Normalization Health"
          value="98.4%"
          sub="Sectorizer active · 0 collisions"
          color="var(--health-green)"
        />
        <StatCard title="Entity Deduplication" value="99.1%" sub="3 merges pending review" />
        <StatCard title="Identity Resolution" value="94%" sub="Cross-connector matching" />
      </CardGrid>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
          Convergence Point — Entity 360
        </p>
        <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          All three data flows meet here: Connector ingestion, AI-generated insights, and user
          actions. Every entity has a canonical node, a confidence score, and a full lineage graph.
        </p>
      </div>
    </div>
  );
}

function ThinkPanel() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
            💭 Think Queue
          </p>
          <div className="space-y-2">
            {[
              "Renewal discount approval — Acme Corp",
              "TechFlow escalation to executive sponsor",
              "GlobalRetail upsell proposal draft",
            ].map((item) => (
              <p key={item} className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                • {item}
              </p>
            ))}
          </div>
        </div>
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
            🎯 Predictions
          </p>
          <div className="space-y-2">
            <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              <span className="font-medium" style={{ color: "var(--forest)" }}>
                89%
              </span>{" "}
              chance Acme renews (with intervention)
            </p>
            <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              <span className="font-medium" style={{ color: "var(--forest)" }}>
                72%
              </span>{" "}
              chance GlobalRetail expands
            </p>
            <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
              <span className="font-medium" style={{ color: "var(--forest)" }}>
                34%
              </span>{" "}
              chance Vantage churns without action
            </p>
          </div>
        </div>
      </div>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--forest)", border: "1px solid var(--forest-light)" }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--gold)" }}>
          ✦ Workspace → User Think
        </p>
        <p className="text-[11px] mt-1" style={{ color: "var(--paper-dark)" }}>
          The system observes user patterns, builds a think model per workspace, and surfaces
          predictions before the user asks. Journey notes are auto-generated from session context.
        </p>
      </div>
    </div>
  );
}

function ActPanel() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-wide mb-1"
            style={{ color: "var(--ink-muted)" }}
          >
            Pending Approvals
          </p>
          <p className="text-2xl font-bold" style={{ color: "var(--health-amber)" }}>
            2
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
            Awaiting your review
          </p>
        </div>
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-wide mb-1"
            style={{ color: "var(--ink-muted)" }}
          >
            Actions Executed Today
          </p>
          <p className="text-2xl font-bold" style={{ color: "var(--health-green)" }}>
            14
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
            8 auto, 6 approved
          </p>
        </div>
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-wide mb-1"
            style={{ color: "var(--ink-muted)" }}
          >
            Workflows Running
          </p>
          <p className="text-2xl font-bold" style={{ color: "var(--forest-light)" }}>
            34
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
            n8n + Hermes powered
          </p>
        </div>
      </div>
      <div className="space-y-2">
        {[
          {
            action: "Extend renewal discount — Acme Corp",
            impact: "-$67K",
            confidence: 89,
            status: "Pending",
          },
          {
            action: "Escalate TechFlow to executive sponsor",
            impact: "Medium",
            confidence: 89,
            status: "Pending",
          },
        ].map((a) => (
          <div
            key={a.action}
            className="rounded-lg p-3 flex items-center justify-between"
            style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
          >
            <div>
              <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
                {a.action}
              </p>
              <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
                Impact: {a.impact} · Confidence: {a.confidence}%
              </p>
            </div>
            <div className="flex gap-2">
              <button
                className="text-[10px] px-3 py-1.5 rounded-md font-medium"
                style={{ background: "var(--health-green)", color: "white" }}
              >
                Approve
              </button>
              <button
                className="text-[10px] px-3 py-1.5 rounded-md font-medium border"
                style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrustPanel() {
  return (
    <div className="space-y-4">
      <CardGrid>
        <StatCard
          title="Governance Queue"
          value="2"
          sub="Approvals pending"
          color="var(--health-amber)"
        />
        <StatCard
          title="Policy Check"
          value="Pass"
          sub="All actions within policy bounds"
          color="var(--health-green)"
        />
        <StatCard
          title="Drift Protection"
          value="Active"
          sub="Last scan: 4m ago"
          color="var(--health-green)"
        />
        <StatCard title="Audit Trail" value="100%" sub="All actions logged & verifiable" />
      </CardGrid>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
          AI Drift Protection
        </p>
        <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
          Continuous monitoring for model drift, hallucination patterns, and confidence degradation.
          When drift exceeds 5%, the system auto-switches to a fallback model and alerts the trust
          team. Self-evolving system updates are gated behind human approval.
        </p>
      </div>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
      >
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
          Triage Bot Activity
        </p>
        <div className="flex gap-3 text-[11px]" style={{ color: "var(--ink-muted)" }}>
          <span>🤖 24 signals triaged today</span>
          <span>✓ 18 auto-resolved</span>
          <span>👤 6 escalated to human</span>
          <span>⚡ 0 false positives</span>
        </div>
      </div>
    </div>
  );
}

function L2MemoryPanel() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
            📝 Work Memory
          </p>
          <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Recent context:
            <br />
            • Acme renewal discussion (CS)
            <br />
            • API SLA breach analysis (TAM)
            <br />• GlobalRetail expansion planning
          </p>
        </div>
        <div
          className="rounded-xl p-4"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--forest)" }}>
            👤 Personal Memory
          </p>
          <p className="text-[11px] leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            Your preferences:
            <br />
            • Default lens: Account Success
            <br />
            • Morning briefing: enabled
            <br />• Alert threshold: medium+
          </p>
        </div>
      </div>
      <div
        className="rounded-xl p-4"
        style={{ background: "var(--forest)", border: "1px solid var(--forest-light)" }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--gold)" }}>
          ✦ Folder Watcher
        </p>
        <p className="text-[11px] mt-1" style={{ color: "var(--paper-dark)" }}>
          3 folders monitored: /QBRs, /Contracts, /Product-Updates. New files are auto-ingested,
          summarized, and promoted to org memory based on relevance scoring.
        </p>
      </div>
    </div>
  );
}
