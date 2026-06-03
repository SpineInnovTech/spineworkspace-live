"use client";

/**
 * Curation Queue — AI-Proposed Entities Awaiting Human Judgment
 *
 * Shows continuity_objects in 'proposed' or 'triaged' state.
 * Users can approve, reject, or edit each proposal.
 * This is the HITL surface for SDAI.
 * Additive SDAI surface — does not modify existing architecture.
 */

import {
  useCurationQueue,
  useApproveCuration,
  useRejectCuration,
  type CurationItem,
} from "@/hooks/use-sdai-pipeline";
import { CheckCircle2, XCircle, Edit3, Brain, AlertCircle, Clock } from "lucide-react";
import { useState } from "react";

function getTypeColor(type: string): string {
  const map: Record<string, string> = {
    doctrine: "bg-[#4154A3]/10 text-[#4154A3]",
    architecture: "bg-[#475578]/10 text-[#475578]",
    workflow: "bg-[#10B981]/10 text-[#10B981]",
    campaign: "bg-[#EB4379]/10 text-[#EB4379]",
    entity_update: "bg-[#F59E0B]/10 text-[#F59E0B]",
    escalation: "bg-[#F54476]/10 text-[#F54476]",
    approval: "bg-[#10B981]/10 text-[#10B981]",
    insight: "bg-[#4154A3]/10 text-[#4154A3]",
    continuity_gap: "bg-[#F59E0B]/10 text-[#F59E0B]",
    deployment: "bg-[#475578]/10 text-[#475578]",
    governance_event: "bg-[#F54476]/10 text-[#F54476]",
  };
  return map[type] || "bg-[#F0F2F7] text-[#5F6E93]";
}

function getSourceIcon(source: string) {
  const icons: Record<string, string> = {
    manus: "🤖",
    spark: "⚡",
    hermes: "📬",
    gmail: "📧",
    slack: "💬",
    n8n: "🔀",
    ops_board: "📋",
    manual: "✍️",
  };
  return icons[source] || "🤖";
}

function CurationCard({ item }: { item: CurationItem }) {
  const approve = useApproveCuration();
  const reject = useRejectCuration();
  const [expanded, setExpanded] = useState(false);

  const isProcessing = approve.isPending || reject.isPending;

  return (
    <div className="p-4 rounded-xl border border-[#E8ECF2] hover:border-[#D5DAE5] hover:shadow-sm transition-all bg-white">
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-base">{getSourceIcon(item.source)}</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${getTypeColor(item.continuity_type)}`}
          >
            {item.continuity_type}
          </span>
          {item.hitl_required && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F54476]/10 text-[#F54476]">
              <AlertCircle className="w-3 h-3" />
              HITL
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-[#7B8AAD]">
          <Clock className="w-3 h-3" />
          {new Date(item.created_at).toLocaleDateString()}
        </div>
      </div>

      {/* Content */}
      <div className="mb-3">
        <p
          className={`text-[13px] text-[#1B2544] leading-relaxed ${expanded ? "" : "line-clamp-3"}`}
        >
          {item.content}
        </p>
        {item.content.length > 200 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-[#4154A3] font-medium mt-1 hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {/* Entity refs */}
      {item.entity_refs.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {item.entity_refs.map((ref, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-md bg-[#F0F2F7] text-[10px] font-medium text-[#5F6E93]"
            >
              {ref.type}: {ref.name || ref.id.slice(0, 8)}
            </span>
          ))}
        </div>
      )}

      {/* Weight indicator */}
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-1.5 rounded-full bg-[#F0F2F7] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              item.continuity_weight >= 8
                ? "bg-[#F54476]"
                : item.continuity_weight >= 5
                  ? "bg-[#F59E0B]"
                  : "bg-[#10B981]"
            }`}
            style={{ width: `${item.continuity_weight * 10}%` }}
          />
        </div>
        <span className="text-[10px] font-bold text-[#5F6E93] w-6 text-right">
          {item.continuity_weight}/10
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => approve.mutate(item.id)}
          disabled={isProcessing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10B981]/10 text-[#10B981] text-[11px] font-semibold hover:bg-[#10B981]/20 transition-colors disabled:opacity-50"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Approve
        </button>
        <button
          onClick={() => reject.mutate(item.id)}
          disabled={isProcessing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F54476]/10 text-[#F54476] text-[11px] font-semibold hover:bg-[#F54476]/20 transition-colors disabled:opacity-50"
        >
          <XCircle className="w-3.5 h-3.5" />
          Reject
        </button>
        <button
          disabled={isProcessing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F2F7] text-[#5F6E93] text-[11px] font-semibold hover:bg-[#E8ECF2] transition-colors disabled:opacity-50"
        >
          <Edit3 className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>
    </div>
  );
}

export function CurationQueue() {
  const { data: items = [], isLoading } = useCurationQueue({ limit: 20 });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin w-6 h-6 border-2 border-[#4154A3] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-[#4154A3]" />
          <h4 className="text-[13px] font-bold text-[#1B2544]">AI Curation Queue</h4>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-[#4154A3]/10 text-[#4154A3] text-[10px] font-bold">
          {items.length} pending
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 rounded-xl border border-dashed border-[#D5DAE5] bg-[#F8FAFC]">
          <CheckCircle2 className="w-8 h-8 text-[#10B981] mb-3" />
          <div className="text-[13px] font-semibold text-[#5F6E93]">All caught up</div>
          <div className="text-[11px] text-[#7B8AAD] mt-1">
            No AI-proposed items awaiting review
          </div>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {items.map((item) => (
            <CurationCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
