"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle, Circle, Loader } from "lucide-react";
import type { TenantRuntimeConfig } from "@/lib/config/tenant-runtime-config";
import { compileConfig, resolveRuntime } from "@/lib/config/wiring-resolver";
import type { OnboardingResult } from "./OnboardingFlow";

interface ConfigurationManagerProps {
  onboardingResult: OnboardingResult;
  tenantId: string;
  onConfigReady: (config: TenantRuntimeConfig) => void;
}

// ─── Compilation phase display model ─────────────────────────────────────────

interface CompilationPhase {
  id: string;
  domain: string;
  label: string;
  detail: string;
  status: "pending" | "compiling" | "done";
}

const PHASE_SEQUENCE: Omit<CompilationPhase, "status">[] = [
  { id: "identity",      domain: "Identity",      label: "Resolving identity provider",       detail: "Descope · JWT sessions" },
  { id: "connectivity",  domain: "Connectivity",  label: "Wiring connector adapters",         detail: "Integration Manager · Nango / MCP / Native" },
  { id: "spine",         domain: "Spine",          label: "Binding canonical store",           detail: "D1 · Durable Objects" },
  { id: "memory",        domain: "Memory",         label: "Configuring memory engines",        detail: "R2 · Vectorize · KV" },
  { id: "intelligence",  domain: "Intelligence",   label: "Selecting AI router & models",      detail: "IW-Cognition · GPT-4o / Claude / Gemini" },
  { id: "governance",    domain: "Governance",     label: "Applying governance profile",       detail: "Human-in-loop · Approval on writes & AI actions" },
  { id: "execution",     domain: "Execution",      label: "Setting execution runtime",         detail: "Cloudflare Workers · Cloudflare Queues" },
  { id: "workspace",     domain: "Workspace",      label: "Selecting workspace projection",    detail: "" },
  { id: "activation",    domain: "Activation",     label: "Building activation plan",          detail: "" },
];

// ─── Infra summary row ────────────────────────────────────────────────────────

interface InfraRow {
  domain: string;
  value: string;
  sub?: string;
}

function buildInfraSummary(config: TenantRuntimeConfig): InfraRow[] {
  return [
    { domain: "Identity",      value: config.identity.provider,              sub: config.identity.sessionStrategy },
    { domain: "Connectivity",  value: config.connectivity.manager,           sub: `${Object.keys(config.connectivity.providers).length} connectors wired` },
    { domain: "Spine",         value: config.spine.canonicalStore,           sub: config.spine.stateCoordination },
    { domain: "Memory",        value: config.memory.vectorStore,             sub: `${config.memory.objectStore} · ${config.memory.cache}` },
    { domain: "Intelligence",  value: config.intelligence.router,            sub: config.intelligence.providers.join(" · ") },
    { domain: "Governance",    value: config.governance.profile,             sub: config.governance.requireApprovalFor.join(" · ") },
    { domain: "Execution",     value: config.execution.runtime,              sub: config.execution.queue },
    { domain: "Workspace",     value: config.workspace.projection,           sub: config.workspace.domains.join(", ") },
  ];
}

// ─── Activation plan summary ──────────────────────────────────────────────────

const CLASS_LABELS: Record<string, string> = {
  ai_surface:    "AI Surface",
  knowledge:     "Knowledge",
  engineering:   "Engineering",
  crm:           "CRM",
  communication: "Communication",
  runtime:       "Runtime",
  automation:    "Automation",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function ConfigurationManager({ onboardingResult, tenantId, onConfigReady }: ConfigurationManagerProps) {
  const [phases, setPhases] = useState<CompilationPhase[]>(
    PHASE_SEQUENCE.map((p) => ({ ...p, status: "pending" }))
  );
  const [config, setConfig] = useState<TenantRuntimeConfig | null>(null);
  const [phase, setPhase] = useState<"compiling" | "review">("compiling");

  // Simulate phased compilation with short delays
  useEffect(() => {
    let cancelled = false;

    async function runCompilation() {
      for (let i = 0; i < PHASE_SEQUENCE.length; i++) {
        if (cancelled) return;

        // Mark current phase as compiling
        setPhases((prev) =>
          prev.map((p, idx) => ({
            ...p,
            status: idx === i ? "compiling" : idx < i ? "done" : "pending",
          }))
        );

        // Stagger each phase by 320ms
        await new Promise((r) => setTimeout(r, 320));
        if (cancelled) return;

        // Mark as done
        setPhases((prev) =>
          prev.map((p, idx) => ({
            ...p,
            status: idx <= i ? "done" : "pending",
          }))
        );
      }

      // Compile the real config after the animation completes
      const compiled = compileConfig(onboardingResult, tenantId);

      // Patch workspace label into last two phases
      setPhases((prev) =>
        prev.map((p) =>
          p.id === "workspace"
            ? { ...p, detail: compiled.workspace.projection, status: "done" }
            : p.id === "activation"
            ? { ...p, detail: `${compiled.activationPlan.length} connectors planned`, status: "done" }
            : p
        )
      );

      setConfig(compiled);
      setPhase("review");
    }

    runCompilation();
    return () => { cancelled = true; };
  }, [onboardingResult, tenantId]);

  const infraSummary = config ? buildInfraSummary(config) : [];
  const aiPlan = config?.activationPlan.filter((e) => e.connectorClass === "ai_surface") ?? [];
  const bizPlan = config?.activationPlan.filter((e) => e.connectorClass !== "ai_surface") ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-widest text-accent uppercase mb-3">Configuration Manager</p>
          <h1 className="text-3xl font-bold text-forest mb-2">
            {phase === "compiling" ? "Compiling your workspace" : "Your configuration is ready"}
          </h1>
          <p className="text-muted-foreground">
            {phase === "compiling"
              ? "Selecting infrastructure, wiring connectors, and resolving bindings."
              : "Review your compiled configuration before we connect your systems."}
          </p>
        </div>

        <div className="flex gap-8">

          {/* Left: Compilation phases */}
          <div className="w-72 shrink-0">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-4">Compilation</p>
            <div className="space-y-1">
              {phases.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-start gap-3 px-3 py-2 rounded-lg transition-colors ${
                    p.status === "compiling" ? "bg-accent/8" : ""
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {p.status === "done" ? (
                      <CheckCircle className="w-4 h-4 text-accent" />
                    ) : p.status === "compiling" ? (
                      <Loader className="w-4 h-4 text-accent animate-spin" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <div>
                    <p className={`text-sm font-medium leading-tight ${
                      p.status === "done" ? "text-forest" : p.status === "compiling" ? "text-accent" : "text-muted-foreground/60"
                    }`}>
                      {p.domain}
                    </p>
                    {p.status !== "pending" && (
                      <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{p.detail}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Config review (shown after compilation) */}
          {phase === "review" && config && (
            <div className="flex-1 min-w-0">

              {/* Infra table */}
              <div className="bg-paper border border-border rounded-lg overflow-hidden mb-6">
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Infrastructure Bindings</p>
                </div>
                <div className="divide-y divide-border">
                  {infraSummary.map((row) => (
                    <div key={row.domain} className="flex items-center px-4 py-3 gap-4">
                      <div className="w-28 shrink-0 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {row.domain}
                      </div>
                      <div className="font-mono text-sm text-forest font-medium">{row.value}</div>
                      {row.sub && (
                        <div className="ml-auto text-xs text-muted-foreground font-mono truncate">{row.sub}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Activation plan */}
              <div className="bg-paper border border-border rounded-lg overflow-hidden mb-8">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Activation Plan</p>
                  <span className="text-xs text-muted-foreground">{config.activationPlan.length} connectors</span>
                </div>

                {/* AI surfaces */}
                {aiPlan.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-accent/4 border-b border-border">
                      <p className="text-xs font-semibold text-accent uppercase tracking-wide">AI Surfaces — First</p>
                    </div>
                    <div className="divide-y divide-border">
                      {aiPlan.map((entry) => (
                        <div key={entry.connectorId} className="flex items-center px-4 py-3 gap-4">
                          <div className="w-28 shrink-0 font-medium text-sm text-forest">{entry.name}</div>
                          <div className="text-xs text-muted-foreground font-mono">
                            {entry.wiring.adapter} · {entry.wiring.authStrategy}
                          </div>
                          <div className="ml-auto text-xs text-muted-foreground">
                            {entry.requiredFor.join(", ")}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Business systems */}
                {bizPlan.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-background border-b border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Business Systems — After AI</p>
                    </div>
                    <div className="divide-y divide-border">
                      {bizPlan.map((entry) => (
                        <div key={entry.connectorId} className="flex items-center px-4 py-3 gap-4">
                          <div className="w-28 shrink-0 font-medium text-sm text-forest">{entry.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {CLASS_LABELS[entry.connectorClass] ?? entry.connectorClass}
                          </div>
                          <div className="text-xs text-muted-foreground font-mono ml-4">
                            {entry.wiring.adapter} · {entry.wiring.authStrategy}
                          </div>
                          <div className="ml-auto text-xs text-muted-foreground">
                            {entry.requiredFor.join(", ")}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Governance note */}
              <div className="flex items-start gap-3 px-4 py-3 bg-paper border border-border rounded-lg mb-8 text-sm text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                <span>
                  Governance profile: <span className="font-medium text-forest">{config.governance.profile}</span>.
                  Every write, external call, and AI action requires approval.
                  Infrastructure is replaceable — change the config, nothing downstream rewrites.
                </span>
              </div>

              {/* CTA */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Configuration compiled at {new Date(config.compiledAt).toLocaleTimeString()}
                </p>
                <button
                  onClick={() => onConfigReady(config)}
                  className="px-6 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent/90 transition-colors"
                >
                  Proceed to Activation Hub
                </button>
              </div>
            </div>
          )}

          {/* Right: Loading state */}
          {phase === "compiling" && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground text-sm">Resolving wiring bindings...</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
