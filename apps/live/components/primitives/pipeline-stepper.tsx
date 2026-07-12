"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui/utils";

export interface PipelineStep {
  id: string;
  label: string;
  description?: string;
  status?: "pending" | "active" | "completed" | "error" | "skipped";
  timestamp?: string;
}

export interface PipelineStepperProps {
  steps: PipelineStep[];
  className?: string;
}

const statusClasses: Record<NonNullable<PipelineStep["status"]>, { pill: string; dot: string }> = {
  completed: {
    pill: "border border-[#3d7a50]/20 bg-[#3d7a50]/10 text-[#2d5a3d]",
    dot: "bg-[#3d7a50]",
  },
  active: {
    pill: "border border-[#b8943f]/25 bg-[#f0e0b0]/70 text-[#8c6d2b]",
    dot: "bg-[#b8943f]",
  },
  pending: {
    pill: "border border-[#d8d0c0] bg-white text-[#8a8580]",
    dot: "bg-[#c4baa8]",
  },
  error: {
    pill: "border border-[#8b2020]/20 bg-[#f5e0e0] text-[#8b2020]",
    dot: "bg-[#8b2020]",
  },
  skipped: {
    pill: "border border-[#d8d0c0] bg-[#f4f0e8] text-[#8a8580] line-through decoration-[#c4baa8]",
    dot: "bg-[#ebe5d8]",
  },
};

const safeStatus = (status?: PipelineStep["status"]) =>
  status && statusClasses[status] ? status : "pending";

export function PipelineStepper({ steps, className }: PipelineStepperProps) {
  return (
    <div className={cn("flex items-center gap-2 overflow-x-auto", className)}>
      {steps.map((step, index) => {
        const resolved = safeStatus(step.status);
        const config = statusClasses[resolved];
        const isLast = index === steps.length - 1;

        return (
          <div key={step.id} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  config.pill
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
                {step.label}
              </span>

              {step.description && (
                <span className="text-[10px] text-[#8a8580]">{step.description}</span>
              )}
              {step.timestamp && (
                <span className="text-[10px] text-[#8a8580] tabular-nums">{step.timestamp}</span>
              )}
            </div>

            {!isLast ? (
              <div className="h-px w-6 shrink-0 bg-[#d8d0c0]" aria-hidden="true" />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
