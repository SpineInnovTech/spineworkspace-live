"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Code2,
  FolderKanban,
  Settings2,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import { Button } from "@spineworkspace/design-system";
import { GlassPanel, GlassReadableWell } from "@/components/glass/liquid-glass";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    index: "01",
    label: "Connect",
    title: "Authorize the sources and capabilities that matter.",
    description:
      "An administrator selects business tools and the access scopes available to the account team. Context stays bounded to the current tenant and role.",
    record:
      "Northwind Traders · CRM account NW-104 · Read account context; task creation requires approval.",
    state: "Authorized sources",
    Icon: Settings2,
  },
  {
    index: "02",
    label: "Understand",
    title: "Assemble entities, signals, relationships and evidence.",
    description:
      "Account records, support events, and onboarding milestones connect around the same customer story with visible provenance attached.",
    record:
      "Account NW-104 · Support case SUP-218: integration setup blocked · Milestone NW-SETUP pending.",
    state: "Shared business context",
    Icon: Building2,
  },
  {
    index: "03",
    label: "Work",
    title: "Coordinate the work in role-aware views and Canvas.",
    description:
      "The account owner sees the unresolved integration blocker alongside the onboarding goal in Application or Canvas mode without reconstructing spreadsheets.",
    record:
      "Goal: Complete integration onboarding · Owner: Maya Chen · Next coordination unit: technical review.",
    state: "Work in context",
    Icon: FolderKanban,
  },
  {
    index: "04",
    label: "Propose",
    title: "Twin prepares a bounded, inspectable next step.",
    description:
      "Twin proposes creating a technical review task with the supporting support case and milestone cited so a person can inspect the reasoning.",
    record:
      "Proposal PROP-031 · Create technical review task · Evidence: SUP-218 + NW-SETUP · Awaiting policy check.",
    state: "Draft proposal",
    Icon: Workflow,
  },
  {
    index: "05",
    label: "Approve",
    title: "People review consequential actions before execution.",
    description:
      "Policy checks tenant, role, and action boundaries. An authorized person approves or declines the exact proposed scope before anything is dispatched.",
    record:
      "Approval APR-031 · Approved PROP-031 for task creation only · No account-field mutations authorized.",
    state: "Human authority",
    Icon: ShieldCheck,
  },
  {
    index: "06",
    label: "Verify",
    title: "Read back, reconcile and retain evidence of what changed.",
    description:
      "Provider execution sends an idempotency key, reads back the resulting provider record, and reconciles the observed outcome into ongoing continuity.",
    record:
      "Execution EXEC-031 → Readback TASK-642 · Observed state matches PROP-031 · Continuity updated.",
    state: "Verified outcome",
    Icon: BarChart3,
  },
] as const;

export function GovernedWalkthrough() {
  const [activeStep, setActiveStep] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const step = STEPS[activeStep]!;

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % STEPS.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + STEPS.length) % STEPS.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = STEPS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    setActiveStep(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Governed cycle steps"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {STEPS.map((item, index) => {
          const isSelected = activeStep === index;
          return (
            <button
              key={item.index}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              aria-pressed={isSelected}
              onKeyDown={(event) => handleKeyDown(event, index)}
              onClick={() => setActiveStep(index)}
              className={cn(
                "flex min-h-14 flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-readable text-foreground hover:border-primary/35 hover:bg-primary/5"
              )}
            >
              <span
                className={cn(
                  "font-mono text-xs font-semibold",
                  isSelected ? "text-primary-foreground" : "text-link"
                )}
              >
                {item.index}
              </span>
              <span className="mt-1 text-sm font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>

      <GlassPanel aria-live="polite" className="grid gap-6 p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <span className="inline-flex size-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-link">
            <step.Icon className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-link">
            Step {step.index} of 06 · {step.label}
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {step.title}
          </h3>
          <GlassReadableWell className="mt-4 p-4 text-sm font-medium leading-relaxed text-muted-foreground">
            {step.description}
          </GlassReadableWell>
        </div>

        <GlassReadableWell className="flex flex-col justify-between rounded-xl p-5 sm:p-6">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Code2 className="size-4 text-link" aria-hidden="true" />
              Conceptual cycle · sample trace
            </p>
            <p className="mt-4 text-base font-semibold text-foreground">{step.state}</p>
            <p className="mt-3 border-l-2 border-primary pl-4 font-mono text-xs leading-relaxed text-foreground sm:text-sm">
              {step.record}
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-border pt-4">
            <span className="text-xs font-medium text-muted-foreground">
              Sample data only · no external system contacted
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Previous workflow step"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((prev) => Math.max(0, prev - 1))}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Next workflow step"
                disabled={activeStep === STEPS.length - 1}
                onClick={() => setActiveStep((prev) => Math.min(STEPS.length - 1, prev + 1))}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </GlassReadableWell>
      </GlassPanel>

      <div className="flex items-center justify-center gap-3 rounded-xl border border-border bg-readable p-4 text-center">
        <CircleDot className="size-5 shrink-0 text-link" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">
          A Twin proposal is not canonical business truth. Approval, execution verification and
          reconciliation remain separate governed steps.
        </p>
      </div>
    </div>
  );
}
