"use client";

import { useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderKanban,
  House,
  LayoutGrid,
  List,
  LockKeyhole,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@spineworkspace/design-system";
import { GlassPanel, GlassReadableWell } from "@/components/glass/liquid-glass";
import { ViewTransition } from "@/components/glass/page-transition";
import Link from "@/components/marketing-link";
import { cn } from "@/lib/utils";

const scenarios = {
  success: {
    label: "Customer Success",
    role: "Account owner",
    title: "A clear next step for every account.",
    kpis: [
      ["Accounts in focus", "12"],
      ["Reviews to prepare", "03"],
      ["Open decisions", "02"],
    ],
    rows: [
      {
        name: "Northwind Traders",
        detail: "Integration onboarding needs a technical review",
        status: "Needs review",
        tone: "border-amber-300 bg-[#FFF3DA] text-[#7A4600]",
        initial: "NT",
      },
      {
        name: "Harbor Supply",
        detail: "Success plan ready for the account conversation",
        status: "In progress",
        tone: "border-blue-200 bg-[#E8F1FF] text-[#0453C4]",
        initial: "HS",
      },
      {
        name: "Acme Robotics",
        detail: "Next milestone and owner are aligned",
        status: "On track",
        tone: "border-emerald-200 bg-[#E5F5EE] text-[#08634F]",
        initial: "AR",
      },
    ],
    proposal: "Prepare a technical review for Northwind Traders",
    evidence:
      "An open support case and an incomplete onboarding milestone point to the same integration issue.",
  },
  sales: {
    label: "Sales & Pipeline",
    role: "Sales manager",
    title: "Your pipeline, with the whole story.",
    kpis: [
      ["Opportunities", "18"],
      ["Next conversations", "05"],
      ["Open decisions", "03"],
    ],
    rows: [
      {
        name: "Acme Robotics",
        detail: "Expansion scope is ready for a team review",
        status: "Needs review",
        tone: "border-amber-300 bg-[#FFF3DA] text-[#7A4600]",
        initial: "AR",
      },
      {
        name: "Northwind Traders",
        detail: "Connect the renewal discussion to onboarding",
        status: "In progress",
        tone: "border-blue-200 bg-[#E8F1FF] text-[#0453C4]",
        initial: "NT",
      },
      {
        name: "Harbor Supply",
        detail: "Discovery notes are attached to the account",
        status: "On track",
        tone: "border-emerald-200 bg-[#E5F5EE] text-[#08634F]",
        initial: "HS",
      },
    ],
    proposal: "Bring the account context into the next renewal review",
    evidence:
      "The sample renewal record, discovery notes, and support history share the same account reference.",
  },
  operations: {
    label: "Operations",
    role: "Operations lead",
    title: "Keep the handoff moving.",
    kpis: [
      ["Active workflows", "08"],
      ["Handoffs to review", "04"],
      ["Open decisions", "02"],
    ],
    rows: [
      {
        name: "Integration handoff",
        detail: "A technical owner needs to confirm the next step",
        status: "Needs review",
        tone: "border-amber-300 bg-[#FFF3DA] text-[#7A4600]",
        initial: "IH",
      },
      {
        name: "Account onboarding",
        detail: "Shared milestones are ready for the team",
        status: "In progress",
        tone: "border-blue-200 bg-[#E8F1FF] text-[#0453C4]",
        initial: "AO",
      },
      {
        name: "Weekly planning",
        detail: "Owners and dependencies have been recorded",
        status: "On track",
        tone: "border-emerald-200 bg-[#E5F5EE] text-[#08634F]",
        initial: "WP",
      },
    ],
    proposal: "Resolve the blocked integration handoff",
    evidence:
      "The sample onboarding task has an unresolved dependency and needs an authorized owner to review it.",
  },
} as const;

type ScenarioKey = keyof typeof scenarios;
const SCENARIO_KEYS = Object.keys(scenarios) as ScenarioKey[];

export function InteractiveWorkbenchConcept() {
  const [scenario, setScenario] = useState<ScenarioKey>("success");
  const [mode, setMode] = useState<"application" | "canvas">("application");
  const [showProposalNote, setShowProposalNote] = useState(false);
  const active = scenarios[scenario];

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Sample role scenarios"
        className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-xl border border-border bg-readable p-1"
      >
        {SCENARIO_KEYS.map((key) => {
          const isSelected = key === scenario;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setScenario(key);
                setShowProposalNote(false);
              }}
              className={cn(
                "min-h-10 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
              )}
            >
              {scenarios[key].label}
            </button>
          );
        })}
      </div>

      <GlassPanel
        aria-label={`${active.label} conceptual preview`}
        className="overflow-hidden rounded-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border bg-readable px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="size-2 rounded-full bg-primary/35" />
            <span className="size-2 rounded-full bg-primary/20" />
            <span className="mr-2 size-2 rounded-full bg-border" />
            <LockKeyhole className="hidden size-3 sm:block" aria-hidden="true" />
            <span>SpineWorkspace</span>
            <ChevronRight className="size-3" aria-hidden="true" />
            <span className="truncate font-semibold text-foreground">{active.label}</span>
          </div>
          <span className="rounded-md border border-border bg-surface px-2 py-1 font-mono text-xs font-semibold text-foreground">
            Illustrative workspace · sample data
          </span>
        </div>

        <div className="grid md:grid-cols-5">
          <div className="hidden border-r border-border bg-readable p-4 md:block">
            <div className="flex items-center gap-2.5 rounded-lg border border-border p-3">
              <span className="flex size-7 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-link">
                S
              </span>
              <span className="min-w-0 flex-1 text-xs font-semibold text-foreground">
                Sample workspace
              </span>
              <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="mt-5 flex items-center gap-2 px-2 text-xs text-muted-foreground">
              <Search className="size-3.5" aria-hidden="true" /> Your work, connected
            </div>
            <p className="mt-6 px-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Workbench
            </p>
            <ul className="mt-3 space-y-1">
              {[
                { Icon: House, label: "Home", selected: true },
                { Icon: FolderKanban, label: "My work", selected: false },
                { Icon: Users, label: "Business context", selected: false },
                { Icon: CheckCheck, label: "Tasks & approvals", selected: false },
                { Icon: FileText, label: "Documents", selected: false },
              ].map(({ Icon, label, selected }) => (
                <li
                  key={label}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium",
                    selected ? "bg-primary/10 font-semibold text-link" : "text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" /> {label}
                </li>
              ))}
            </ul>
            <div className="mt-10 border-t border-border px-2 pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <ShieldCheck className="size-4 text-link" aria-hidden="true" /> {active.role}
              </div>
              <p className="mt-2 leading-relaxed">A role-aware view of shared business context.</p>
            </div>
          </div>

          <div className="min-w-0 p-5 sm:p-7 md:col-span-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Role-aware work surface
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                  {active.title}
                </h3>
              </div>
              <div
                className="flex items-center gap-1 rounded-lg border border-border bg-readable p-1"
                role="group"
                aria-label="Sample Workbench mode"
              >
                <button
                  type="button"
                  aria-pressed={mode === "application"}
                  onClick={() => setMode("application")}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                    mode === "application"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <List className="size-3.5" aria-hidden="true" /> Application
                </button>
                <button
                  type="button"
                  aria-pressed={mode === "canvas"}
                  onClick={() => setMode("canvas")}
                  className={cn(
                    "inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors",
                    mode === "canvas"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="size-3.5" aria-hidden="true" /> Canvas
                </button>
              </div>
            </div>

            <ViewTransition viewKey={`${scenario}-${mode}`} kind="dashboard" className="mt-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {active.kpis.map(([label, value]) => (
                  <GlassReadableWell key={label} className="rounded-xl p-3.5">
                    <p className="text-xs font-semibold text-muted-foreground">{label}</p>
                    <p className="mt-2 font-mono text-2xl font-semibold text-foreground sm:text-3xl">
                      {value}
                    </p>
                  </GlassReadableWell>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">Your priorities</p>
                <span className="text-xs font-medium text-muted-foreground">3 sample records</span>
              </div>

              <div
                className={cn(
                  "mt-3 gap-3",
                  mode === "canvas" ? "grid sm:grid-cols-3" : "flex flex-col"
                )}
              >
                {active.rows.map((row) => (
                  <div
                    key={row.name}
                    className={cn(
                      "rounded-xl border border-border bg-readable p-4",
                      mode === "application" && "flex items-center gap-3"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-xs font-semibold text-foreground",
                        mode === "canvas" && "mb-3"
                      )}
                    >
                      {row.initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground">{row.name}</p>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-muted-foreground">
                        {row.detail}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-md border px-2.5 py-1 text-xs font-semibold",
                        row.tone,
                        mode === "canvas" ? "mt-3 inline-flex" : "hidden sm:inline-flex"
                      )}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-primary/25 bg-readable p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <BrainCircuit className="size-5 text-link" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-link">
                      <Sparkles className="size-3.5" aria-hidden="true" /> Twin proposal · sample
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{active.proposal}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-expanded={showProposalNote}
                    onClick={() => setShowProposalNote((prev) => !prev)}
                  >
                    {showProposalNote ? "Hide rationale" : "Inspect rationale"}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>

                {showProposalNote ? (
                  <div className="mt-4 border-t border-border pt-4 text-xs font-medium leading-relaxed text-muted-foreground">
                    <p className="text-foreground">{active.evidence}</p>
                    <p className="mt-2">
                      This conceptual preview does not approve, execute, or verify a provider
                      action. In the governed workflow, an authorized person reviews the exact
                      action before execution and provider readback.
                    </p>
                    <Link
                      href="/platform/workbench"
                      className="mt-3 inline-flex items-center gap-1.5 font-semibold text-link hover:underline"
                    >
                      Explore the Human Workbench{" "}
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                ) : null}
              </div>
            </ViewTransition>
          </div>
        </div>

        <p className="border-t border-border bg-readable px-5 py-3 text-center text-xs font-medium leading-relaxed text-muted-foreground">
          Interactive conceptual preview. Northwind Traders, Harbor Supply, and Acme Robotics are
          fictional sample records—no external provider is contacted.
        </p>
      </GlassPanel>
    </div>
  );
}
