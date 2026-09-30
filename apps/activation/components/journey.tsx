"use client";

import { useState } from "react";
import { Banner, Button, Panel } from "@spineworkspace/design-system";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { ACTIVATION_STEPS } from "../lib/fixtures";
import {
  DiscoveredSourceList,
  ReadinessStageList,
  useReadiness,
} from "./readiness-data";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Journey() {
  const [current, setCurrent] = useState(0);
  const readiness = useReadiness();
  const step = ACTIVATION_STEPS[current];
  const isFirst = current === 0;
  const isLast = current === ACTIVATION_STEPS.length - 1;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[260px_1fr] lg:px-6">
      {/* Milestone rail */}
      <nav aria-label="Activation steps" className="lg:sticky lg:top-20 lg:self-start">
        <ol className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {ACTIVATION_STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-current={active ? "step" : undefined}
                  className={cx(
                    "flex w-full min-w-[180px] items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors lg:min-w-0",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50"
                  )}
                >
                  <span
                    className={cx(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                      done
                        ? "border-primary bg-primary text-primary-foreground"
                        : active
                          ? "border-primary text-primary"
                          : "border-border"
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : s.index}
                  </span>
                  <span className="flex-1 truncate font-medium">{s.title}</span>
                  {s.optional ? (
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      Opt
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step workspace */}
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Step {step.index} of {ACTIVATION_STEPS.length}
          </p>
          <h1 className="mt-1 text-balance text-2xl font-semibold tracking-tight">{step.title}</h1>
          <p className="mt-1 text-pretty text-sm text-muted-foreground leading-6">
            {step.description}
          </p>
        </div>

        <StepBody stepId={step.id} readiness={readiness} />

        <div className="flex items-center justify-between border-t border-border pt-4">
          <Button
            variant="secondary"
            disabled={isFirst}
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Back
          </Button>
          <div className="flex items-center gap-2">
            {step.optional ? (
              <Button variant="ghost" onClick={() => setCurrent((c) => c + 1)}>
                Skip
              </Button>
            ) : null}
            <Button
              onClick={() => setCurrent((c) => Math.min(ACTIVATION_STEPS.length - 1, c + 1))}
              disabled={isLast}
            >
              {isLast ? "Done" : "Continue"}
              <ChevronRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepBody({
  stepId,
  readiness,
}: {
  stepId: string;
  readiness: ReturnType<typeof useReadiness>;
}) {
  switch (stepId) {
    case "welcome":
      return (
        <Panel>
          <div className="flex flex-col gap-3 text-sm leading-6">
            <p>
              This journey activates your tenant and workspace on the One Access Network. It works
              identically whether you arrived from SpineWorkspace Web, ChatGPT, Claude, an MCP
              client, or any approved host.
            </p>
            <Banner variant="info" title="Host context preserved">
              Your initiating host and return destination are carried through every step and shown
              again at completion.
            </Banner>
          </div>
        </Panel>
      );
    case "identity":
      return (
        <Panel title="Identity & organization">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" value="Jane Doe" />
            <Field label="Work email" value="jane@acme.com" />
            <Field label="Organization" value="Acme Corp" />
            <Field label="Tenant slug" value="acme" />
          </div>
        </Panel>
      );
    case "org-dna":
      return (
        <Panel title="Org DNA">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Industry" value="B2B SaaS" />
            <Field label="Company size" value="50–200" />
            <Field label="Products / services" value="Subscriptions, usage billing" />
            <Field label="Departments" value="Sales, RevOps, Finance, Support" />
          </div>
        </Panel>
      );
    case "goals":
      return (
        <Panel title="Goals & KPIs">
          <div className="flex flex-col gap-3">
            <Field label="Primary objective" value="Unify revenue data across tools" />
            <div className="flex flex-wrap gap-2">
              {["MRR", "NRR", "Churn", "Pipeline velocity", "ARPA"].map((k) => (
                <span
                  key={k}
                  className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium"
                >
                  {k}
                </span>
              ))}
            </div>
          </div>
        </Panel>
      );
    case "workspace":
      return (
        <Panel title="Workspace setup">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Workspace name" value="Production" />
            <Field label="Environment" value="production" />
            <Field label="Your role" value="Admin" />
            <Field label="Region" value="us-east" />
          </div>
        </Panel>
      );
    case "discovery":
      return (
        <Panel
          title="Discovered sources"
          description="Sources reported by your connected hosts and workspace."
        >
          {readiness.loading ? (
            <div className="flex flex-col gap-2">
              {[0, 1].map((i) => (
                <div key={i} className="h-12 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : (
            <DiscoveredSourceList sources={readiness.data.discoveredSources} />
          )}
        </Panel>
      );
    case "connectors":
      return (
        <Panel title="Connector selection">
          {readiness.data.discoveredSources.some((s) => s.status === "inherited") ? (
            <Banner variant="info" title="Shared access available">
              {readiness.data.discoveredSources.filter((s) => s.status === "inherited").length}{" "}
              connection(s) inherited from your workspace. You can add more connectors now or
              later from the Connector workspace.
            </Banner>
          ) : (
            <Banner variant="info" title="No inherited connections">
              No connections have been reported for this workspace yet. You can add connectors
              from the Connector workspace.
            </Banner>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {readiness.data.discoveredSources.length > 0 ? (
              readiness.data.discoveredSources.map((s) => (
                <span
                  key={s.id}
                  className="rounded-md border border-border bg-card px-3 py-1.5 text-sm"
                >
                  {s.name}
                </span>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">
                Nothing reported — this list fills when hosts and providers connect.
              </span>
            )}
          </div>
        </Panel>
      );
    case "readiness":
      return (
        <Panel
          title="Readiness checklist"
          description="Each stage reports persisted evidence before the workspace is operational."
        >
          {readiness.loading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : (
            <ReadinessStageList stages={readiness.data.stages} />
          )}
        </Panel>
      );
    case "invite":
      return (
        <Panel title="Invite teammates">
          <div className="flex flex-col gap-3">
            <Field label="Emails" value="marco@acme.com, priya@acme.com" />
            <Field label="Initial role" value="Member" />
          </div>
        </Panel>
      );
    case "complete":
      return (
        <Panel>
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <p className="text-lg font-semibold">Activation complete</p>
            <p className="max-w-md text-sm text-muted-foreground leading-6">
              Your workspace is ready. Return to your initiating host or open the Connector
              workspace to manage connections and capabilities.
            </p>
            <div className="mt-2 flex gap-2">
              <Button>Return to host</Button>
              <Button variant="secondary">Open Connector</Button>
            </div>
          </div>
        </Panel>
      );
    default:
      return null;
  }
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <input
        defaultValue={value}
        className="h-10 rounded-md border border-input bg-card px-3 text-sm text-foreground"
      />
    </label>
  );
}
