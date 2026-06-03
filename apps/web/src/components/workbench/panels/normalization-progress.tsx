"use client";

/**
 * Normalization Progress — 8-Stage Pipeline Visualization
 *
 * Shows S1 → S8 pipeline status with record counts per stage.
 * Highlights quarantined records and active stages.
 * Additive SDAI surface — does not modify existing architecture.
 */

import { usePipelineStageSummary } from "@/hooks/use-sdai-pipeline";
import { CheckCircle2, Circle, AlertTriangle, Loader2 } from "lucide-react";

const STAGE_META = [
  { stage: "S1", label: "Analyze", description: "Detect entity type, resolve schema" },
  { stage: "S2", label: "Classify", description: "Assign priority" },
  { stage: "S3", label: "Filter", description: "Reject if not in tenant schema" },
  { stage: "S4", label: "Refine", description: "Normalize field names to canonical" },
  { stage: "S5", label: "Extract", description: "Keep only schema-allowed fields" },
  { stage: "S6", label: "Validate", description: "Type checks, required fields" },
  { stage: "S7", label: "Sanity", description: "Business rules, score ≥ 70" },
  { stage: "S7.5", label: "Identity", description: "Cross-source duplicate detection" },
  { stage: "S8", label: "Sectorize", description: "Route to department table, write to Spine" },
];

export function NormalizationProgress() {
  const { stages, checkpoints } = usePipelineStageSummary();
  const hasActiveSync = checkpoints?.some((cp) => cp.status === "in_progress");

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-[13px] font-bold text-[#1B2544]">8-Stage Pipeline</h4>
          <p className="text-[11px] text-[#7B8AAD]">Schema-Driven AI Integration</p>
        </div>
        {hasActiveSync && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4154A3]/10">
            <Loader2 className="w-3 h-3 text-[#4154A3] animate-spin" />
            <span className="text-[10px] font-semibold text-[#4154A3]">Active</span>
          </div>
        )}
      </div>

      {/* Pipeline stages */}
      <div className="space-y-2">
        {STAGE_META.map((meta, i) => {
          const live = stages.find((s) => s.stage === meta.stage);
          const status = live?.status || "idle";
          const isComplete = status === "complete";
          const isActive = status === "active";
          const isError = status === "error";
          const recordsIn = live?.records_in || 0;
          const recordsOut = live?.records_out || 0;
          const quarantined = live?.records_quarantined || 0;

          return (
            <div
              key={meta.stage}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                isActive
                  ? "border-[#4154A3]/30 bg-[#4154A3]/5"
                  : isError
                    ? "border-[#F54476]/20 bg-[#F54476]/5"
                    : isComplete
                      ? "border-[#10B981]/20 bg-[#10B981]/5"
                      : "border-[#E8ECF2] bg-white"
              }`}
            >
              {/* Stage indicator */}
              <div className="shrink-0">
                {isComplete ? (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                ) : isError ? (
                  <AlertTriangle className="w-5 h-5 text-[#F54476]" />
                ) : isActive ? (
                  <Loader2 className="w-5 h-5 text-[#4154A3] animate-spin" />
                ) : (
                  <Circle className="w-5 h-5 text-[#D5DAE5]" />
                )}
              </div>

              {/* Stage info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#1B2544] w-8">{meta.stage}</span>
                  <span className="text-[12px] font-semibold text-[#1B2544]">{meta.label}</span>
                </div>
                <div className="text-[10px] text-[#7B8AAD] ml-10">{meta.description}</div>
              </div>

              {/* Metrics */}
              <div className="flex items-center gap-3 shrink-0">
                {recordsIn > 0 && (
                  <div className="text-right">
                    <div className="text-[10px] text-[#7B8AAD]">In</div>
                    <div className="text-[11px] font-semibold text-[#1B2544]">
                      {recordsIn.toLocaleString()}
                    </div>
                  </div>
                )}
                {recordsOut > 0 && (
                  <div className="text-right">
                    <div className="text-[10px] text-[#7B8AAD]">Out</div>
                    <div className="text-[11px] font-semibold text-[#10B981]">
                      {recordsOut.toLocaleString()}
                    </div>
                  </div>
                )}
                {quarantined > 0 && (
                  <div className="text-right">
                    <div className="text-[10px] text-[#F54476]">Quarantine</div>
                    <div className="text-[11px] font-semibold text-[#F54476]">{quarantined}</div>
                  </div>
                )}
              </div>

              {/* Connector line */}
              {i < STAGE_META.length - 1 && (
                <div className="absolute left-[26px] mt-[46px] w-0.5 h-3 bg-[#E8ECF2]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
