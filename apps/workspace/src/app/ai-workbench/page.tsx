"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, Check, X, AlertTriangle, Clock, Play, Pause, BarChart3, Settings, Cpu, Brain, FileText, History, Zap, CheckCircle, XCircle, RotateCcw, ChevronDown, ChevronUp, Wrench, Sparkles
} from "lucide-react";

const tabs = ["Proposals", "History", "Memory", "Workflows", "Performance", "Governance", "Models"] as const;

const sampleProposals = [
  { id: "1", title: "Acme Corp health dropped to 62. Escalate to VP?", confidence: 0.82, source: "Twin", time: "2h ago", status: "pending" as const, entity: "Acme Corp" },
  { id: "2", title: "Schedule QBR with Northwind for next week?", confidence: 0.91, source: "Twin", time: "5h ago", status: "pending" as const, entity: "Northwind" },
  { id: "3", title: "Draft follow-up email to Meridian's champion?", confidence: 0.76, source: "Twin", time: "1d ago", status: "pending" as const, entity: "Meridian" },
];

const sampleApproved = [
  { id: "4", title: "Escalated Acme Corp to VP CS", confidence: 0.82, source: "Twin", time: "2h ago", status: "approved" as const, entity: "Acme Corp", approver: "Sarah", outcome: "success" },
  { id: "5", title: "Scheduled Northwind QBR for 2026-07-10", confidence: 0.91, source: "Twin", time: "5h ago", status: "approved" as const, entity: "Northwind", approver: "Sarah", outcome: "success" },
];

export default function AIWorkbenchPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Proposals");
  const [proposals, setProposals] = useState(sampleProposals);
  const [approved, setApproved] = useState(sampleApproved);

  const handleApprove = (id: string) => {
    const p = proposals.find((p) => p.id === id);
    if (p) {
      setProposals(proposals.filter((p) => p.id !== id));
      setApproved([...approved, { ...p, status: "approved" as const, approver: "You", outcome: "success" }]);
    }
  };

  const handleDismiss = (id: string) => {
    setProposals(proposals.filter((p) => p.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Header */}
      <div className="px-6 py-5">
        <Link href="/" className="inline-flex items-center gap-1.5 text-[14px] text-[#6B7280] hover:text-[#374151] transition-colors mb-3">
          <ChevronLeft className="w-4 h-4" />
          Back to Workbench
        </Link>
        <h1 className="text-2xl font-bold text-[#1F2937]">AI Workbench</h1>
        <p className="text-[14px] text-[#6B7280] mt-1">Manage the AI's operations. Review proposals, explore memory, and tune behavior.</p>
      </div>

      {/* Sub Navigation */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-0">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-[14px] font-medium transition-colors relative ${
                activeTab === tab
                  ? "text-[#2563EB]"
                  : "text-[#6B7280] hover:text-[#374151]"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB] rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-8">
        {activeTab === "Proposals" && (
          <div className="flex flex-col gap-6">
            {/* Pending */}
            <div>
              <h2 className="text-[14px] font-semibold text-[#1F2937] mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                PENDING ({proposals.length})
              </h2>
              {proposals.length === 0 ? (
                <p className="text-[14px] text-[#9CA3AF] py-4">No pending proposals. The AI is watching.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {proposals.map((p) => (
                    <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                      <p className="text-[15px] font-medium text-[#1F2937] mb-2">{p.title}</p>
                      <div className="flex items-center gap-3 text-[12px] text-[#6B7280] mb-4">
                        <span>Confidence: <span className="font-medium text-[#1F2937]">{Math.round(p.confidence * 100)}%</span></span>
                        <span>·</span>
                        <span>Source: {p.source}</span>
                        <span>·</span>
                        <span>{p.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 text-[13px] font-medium text-[#6B7280] bg-[#F9FAFB] rounded-md hover:bg-[#F3F4F6] transition-colors">
                          View Context
                        </button>
                        <button
                          onClick={() => handleApprove(p.id)}
                          className="px-3 py-1.5 text-[13px] font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors"
                        >
                          Approve
                        </button>
                        <button className="px-3 py-1.5 text-[13px] font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F9FAFB] transition-colors">
                          Modify
                        </button>
                        <button
                          onClick={() => handleDismiss(p.id)}
                          className="px-3 py-1.5 text-[13px] font-medium text-[#6B7280] hover:text-[#EF4444] transition-colors"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Approved */}
            <div>
              <h2 className="text-[14px] font-semibold text-[#1F2937] mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                APPROVED ({approved.length})
              </h2>
              <div className="flex flex-col gap-3">
                {approved.map((p) => (
                  <div key={p.id} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                    <p className="text-[15px] font-medium text-[#1F2937] mb-2">{p.title}</p>
                    <div className="flex items-center gap-3 text-[12px] text-[#6B7280]">
                      <span>Confidence: <span className="font-medium text-[#1F2937]">{Math.round(p.confidence * 100)}%</span></span>
                      <span>·</span>
                      <span>Approved by: <span className="font-medium text-[#1F2937]">{p.approver}</span></span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-[#22C55E]">
                        <CheckCircle className="w-3 h-3" />
                        Outcome: {p.outcome}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "History" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-5 h-5 text-[#374151]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Actions History</h2>
            </div>
            <div className="flex flex-col gap-4">
              {[
                { time: "Today, 09:14 AM", action: "Escalated Acme Corp to VP CS", type: "execution", result: "success" },
                { time: "Today, 07:30 AM", action: "Scheduled Northwind QBR for 2026-07-10", type: "execution", result: "success" },
                { time: "Yesterday, 04:22 PM", action: "Enriched Acme Corp entity with 3 new contacts", type: "enrichment", result: "success" },
                { time: "Yesterday, 02:15 PM", action: "Twin analyzed Q2 churn pattern", type: "analysis", result: "read_only" },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 pb-4 border-b border-[#F3F4F6] last:border-0 last:pb-0">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-[#2563EB]" />
                  <div className="flex-1">
                    <p className="text-[13px] text-[#9CA3AF] mb-1">{item.time}</p>
                    <p className="text-[14px] text-[#374151]">{item.action}</p>
                    <span className={`inline-block mt-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      item.type === "execution" ? "bg-[#EFF6FF] text-[#2563EB]" :
                      item.type === "enrichment" ? "bg-[#F0FDF4] text-[#22C55E]" :
                      "bg-[#F9FAFB] text-[#6B7280]"
                    }`}>
                      {item.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Memory" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-5 h-5 text-[#7C3AED]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Memory Explorer</h2>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { content: "Acme Corp's CEO prefers phone calls over email", confidence: 0.95, source: "user input", tier: "permanent" },
                { content: "Health drops for Acme correlate with unresolved bugs", confidence: 0.89, source: "AI pattern", tier: "active" },
                { content: "Q1 churn pattern: health < 60 at renewal = 73% churn", confidence: 0.92, source: "AI pattern", tier: "cold" },
              ].map((mem, i) => (
                <div key={i} className="border border-[#E5E7EB] rounded-lg p-4">
                  <p className="text-[14px] text-[#374151] mb-2">{mem.content}</p>
                  <div className="flex items-center gap-3 text-[12px] text-[#6B7280]">
                    <span>Confidence: <span className="font-medium">{Math.round(mem.confidence * 100)}%</span></span>
                    <span>·</span>
                    <span>Source: {mem.source}</span>
                    <span>·</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      mem.tier === "permanent" ? "bg-[#EFF6FF] text-[#2563EB]" :
                      mem.tier === "active" ? "bg-[#F0FDF4] text-[#22C55E]" :
                      "bg-[#F9FAFB] text-[#6B7280]"
                    }`}>
                      {mem.tier}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Workflows" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Play className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Workflow Monitor</h2>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { name: "Daily Standup Summary", trigger: "Cron (daily 8:00 AM)", status: "running" as const, progress: "3/5" },
                { name: "Health Score Update", trigger: "Event (Salesforce update)", status: "running" as const, progress: "2/4" },
                { name: "Weekly Churn Analysis", trigger: "Cron (weekly, Monday 6:00 AM)", status: "scheduled" as const, next: "2026-07-07 06:00 AM" },
              ].map((wf, i) => (
                <div key={i} className="border border-[#E5E7EB] rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-semibold text-[#1F2937]">{wf.name}</h3>
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                      wf.status === "running" ? "bg-[#F0FDF4] text-[#22C55E]" :
                      "bg-[#EFF6FF] text-[#2563EB]"
                    }`}>
                      {wf.status === "running" ? "● Running" : "○ Scheduled"}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6B7280] mb-2">Trigger: {wf.trigger}</p>
                  {wf.status === "running" && (
                    <p className="text-[13px] text-[#6B7280]">Progress: {wf.progress} steps</p>
                  )}
                  {wf.status === "scheduled" && wf.next && (
                    <p className="text-[13px] text-[#6B7280]">Next run: {wf.next}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Performance" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Performance Dashboard</h2>
            </div>
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                { label: "Proposals", value: 47 },
                { label: "Accepted", value: 38, sub: "81%" },
                { label: "Rejected", value: 9, sub: "19%" },
                { label: "Accuracy", value: "81%", sub: "↑ 5%" },
              ].map((stat) => (
                <div key={stat.label} className="border border-[#E5E7EB] rounded-lg p-4">
                  <p className="text-[12px] text-[#6B7280] mb-1">{stat.label}</p>
                  <p className="text-[24px] font-bold text-[#1F2937]">{stat.value}</p>
                  {stat.sub && <p className="text-[12px] text-[#22C55E]">{stat.sub}</p>}
                </div>
              ))}
            </div>
            <div className="border border-[#E5E7EB] rounded-lg p-4">
              <h3 className="text-[14px] font-semibold text-[#1F2937] mb-3">Capability Breakdown</h3>
              <div className="flex flex-col gap-2">
                {[
                  { capability: "Health Scoring", proposals: 12, accepted: 11, accuracy: "92%" },
                  { capability: "QBR Scheduling", proposals: 8, accepted: 7, accuracy: "88%" },
                  { capability: "Churn Prediction", proposals: 15, accepted: 11, accuracy: "73%" },
                ].map((cap) => (
                  <div key={cap.capability} className="flex items-center justify-between py-2 border-b border-[#F3F4F6] last:border-0">
                    <span className="text-[14px] text-[#374151]">{cap.capability}</span>
                    <div className="flex items-center gap-4 text-[13px] text-[#6B7280]">
                      <span>{cap.proposals} proposals</span>
                      <span>{cap.accepted} accepted</span>
                      <span className="font-medium text-[#1F2937]">{cap.accuracy}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Governance" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-[#374151]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Governance Settings</h2>
            </div>
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-[14px] font-semibold text-[#1F2937] mb-3">Confidence Thresholds</h3>
                <div className="flex flex-col gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13px] text-[#374151]">Auto-approve proposals with confidence ≥</span>
                      <span className="text-[13px] font-medium text-[#1F2937]">85%</span>
                    </div>
                    <div className="h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div className="h-full bg-[#2563EB] rounded-full" style={{ width: "85%" }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[13px] text-[#374151]">Queue for review: 70% — Discard below:</span>
                      <span className="text-[13px] font-medium text-[#1F2937]">70%</span>
                    </div>
                    <div className="h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
                      <div className="h-full bg-[#F59E0B] rounded-full" style={{ width: "70%" }} />
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-[#1F2937] mb-3">AI Scope</h3>
                <div className="flex flex-col gap-2">
                  {[
                    { label: "Read entity data", enabled: true },
                    { label: "Propose actions", enabled: true },
                    { label: "Send notifications", enabled: true },
                    { label: "Execute actions without approval (DANGER)", enabled: false, danger: true },
                    { label: "Enrich entity data (auto-approved)", enabled: true },
                    { label: "Access sensitive data (PII, financials)", enabled: false },
                    { label: "Delete entity data", enabled: false },
                  ].map((scope) => (
                    <div key={scope.label} className="flex items-center justify-between py-2">
                      <span className={`text-[14px] ${scope.danger ? "text-[#EF4444]" : "text-[#374151]"}`}>{scope.label}</span>
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${scope.enabled ? "bg-[#2563EB]" : "bg-[#E5E7EB]"}`}>
                        <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${scope.enabled ? "left-5" : "left-0.5"}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Models" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-5 h-5 text-[#374151]" />
              <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Model Management</h2>
            </div>
            <div className="border border-[#E5E7EB] rounded-lg p-4 mb-4">
              <h3 className="text-[14px] font-semibold text-[#1F2937] mb-2">Default Model</h3>
              <p className="text-[14px] text-[#374151]">GPT-4o Mini (via OpenRouter)</p>
              <p className="text-[13px] text-[#6B7280]">Cost: $0.15 / 1M tokens</p>
            </div>
            <div className="border border-[#E5E7EB] rounded-lg p-4">
              <h3 className="text-[14px] font-semibold text-[#1F2937] mb-3">Per-Capability Assignment</h3>
              <div className="flex flex-col gap-2">
                {[
                  { capability: "Health Scoring", model: "GPT-4o Mini", cost: "$0.02/week" },
                  { capability: "QBR Scheduling", model: "GPT-4o Mini", cost: "$0.01/week" },
                  { capability: "Churn Prediction", model: "Claude 3.5", cost: "$0.12/week" },
                  { capability: "Email Drafting", model: "GPT-4o Mini", cost: "$0.03/week" },
                ].map((cap) => (
                  <div key={cap.capability} className="flex items-center justify-between py-2 border-b border-[#F3F4F6] last:border-0">
                    <span className="text-[14px] text-[#374151]">{cap.capability}</span>
                    <div className="flex items-center gap-4 text-[13px] text-[#6B7280]">
                      <span>{cap.model}</span>
                      <span>{cap.cost}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
