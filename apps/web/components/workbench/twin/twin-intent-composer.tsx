"use client";

/**
 * Twin Intent Composer
 *
 * Full-width intent composer residing on the Spine Twin surface.
 * Allows human authority to set goals, attach bounded business context references
 * (Spine Accounts, 71 KPIs, Spine Entities, and Coda Canvas Blocks), and delegate
 * structured intents to the Twin Counterpart.
 *
 * Emits structured ContextRef tags directly into onAssignGoal / handleSendMessage.
 */

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Building2,
  BarChart3,
  Briefcase,
  LayoutGrid,
  Send,
  Sparkles,
  Database,
  Search,
  X,
  FileText,
  TrendingUp,
  Ticket,
  Scroll,
  Plus,
} from "lucide-react";

export interface ContextItemOption {
  id: string;
  label: string;
  secondary: string;
  category: "account" | "kpi" | "entity" | "canvas_block";
  tag: string;
}

// ─── CANONICAL ATTACHMENT CATALOGS ──────────────────────────────────────────────

export const CANONICAL_ACCOUNTS: ContextItemOption[] = [
  {
    id: "acc_acme_corp",
    label: "Acme Corporation",
    secondary: "Enterprise ARR $1.2M · Technology Anchor",
    category: "account",
    tag: "spine.account:acc_acme_corp",
  },
  {
    id: "acc_horizon_health",
    label: "Horizon Health",
    secondary: "Enterprise ARR $850k · Healthcare Domain",
    category: "account",
    tag: "spine.account:acc_horizon_health",
  },
  {
    id: "acc_stripe_global",
    label: "Stripe Global",
    secondary: "Strategic ARR $2.4M · Fintech Anchor",
    category: "account",
    tag: "spine.account:acc_stripe_global",
  },
  {
    id: "acc_cyberdyne",
    label: "Cyberdyne Systems",
    secondary: "Growth ARR $420k · Robotics Domain",
    category: "account",
    tag: "spine.account:acc_cyberdyne",
  },
  {
    id: "acc_stark_industries",
    label: "Stark Industries",
    secondary: "Enterprise ARR $3.1M · Manufacturing Anchor",
    category: "account",
    tag: "spine.account:acc_stark_industries",
  },
  {
    id: "acc_wayne_enterprises",
    label: "Wayne Enterprises",
    secondary: "Strategic ARR $1.8M · Defense / Tech",
    category: "account",
    tag: "spine.account:acc_wayne_enterprises",
  },
];

export const CANONICAL_KPIS: ContextItemOption[] = [
  {
    id: "arr",
    label: "Annual Recurring Revenue (ARR)",
    secondary: "Executive / Finance · $10.4M current",
    category: "kpi",
    tag: "kpi:arr",
  },
  {
    id: "nrr",
    label: "Net Revenue Retention (NRR)",
    secondary: "Executive / Customer Success · 118% target",
    category: "kpi",
    tag: "kpi:nrr",
  },
  {
    id: "mrr",
    label: "Monthly Recurring Revenue (MRR)",
    secondary: "Executive / Finance · $866k current",
    category: "kpi",
    tag: "kpi:mrr",
  },
  {
    id: "win_rate",
    label: "Opportunity Win Rate",
    secondary: "Sales Domain · 34.2% trailing 90d",
    category: "kpi",
    tag: "kpi:win_rate",
  },
  {
    id: "pipeline_velocity",
    label: "Sales Pipeline Velocity",
    secondary: "Sales / RevOps · $42k/day",
    category: "kpi",
    tag: "kpi:pipeline_velocity",
  },
  {
    id: "gross_retention",
    label: "Gross Revenue Retention (GRR)",
    secondary: "Customer Success · 94.8% SLA",
    category: "kpi",
    tag: "kpi:gross_retention",
  },
  {
    id: "account_health_score",
    label: "Account Health Index",
    secondary: "Customer Success · 84.1 average",
    category: "kpi",
    tag: "kpi:account_health_score",
  },
  {
    id: "csat",
    label: "Customer Satisfaction (CSAT)",
    secondary: "Support Domain · 4.7 / 5.0",
    category: "kpi",
    tag: "kpi:csat",
  },
  {
    id: "mttr",
    label: "Mean Time to Resolution (MTTR)",
    secondary: "Engineering / Support · 2.4 hours",
    category: "kpi",
    tag: "kpi:mttr",
  },
  {
    id: "deployment_frequency",
    label: "Deployment Frequency",
    secondary: "Engineering Domain · 8.2 deploys/day",
    category: "kpi",
    tag: "kpi:deployment_frequency",
  },
  {
    id: "burn_multiple",
    label: "Burn Multiple",
    secondary: "Finance / Executive · 1.1x capital efficiency",
    category: "kpi",
    tag: "kpi:burn_multiple",
  },
  {
    id: "forecast_accuracy",
    label: "Sales Forecast Accuracy",
    secondary: "RevOps Domain · 92% confidence",
    category: "kpi",
    tag: "kpi:forecast_accuracy",
  },
];

export const CANONICAL_SPINE_ENTITIES: ContextItemOption[] = [
  {
    id: "opp_enterprise_expansion_q4",
    label: "Horizon Enterprise Expansion",
    secondary: "Opportunity · $120k · Stage 4 Proposal",
    category: "entity",
    tag: "entity:opp_enterprise_expansion_q4",
  },
  {
    id: "opp_acme_renewal_2026",
    label: "Acme 3-Year Master Renewal",
    secondary: "Opportunity · $360k · Stage 5 Negotiation",
    category: "entity",
    tag: "entity:opp_acme_renewal_2026",
  },
  {
    id: "ticket_sev1_latency_spike",
    label: "SEV-1: APAC Ingress Latency Spike",
    secondary: "Support Ticket · Priority P0 · Open Incident",
    category: "entity",
    tag: "entity:ticket_sev1_latency_spike",
  },
  {
    id: "ticket_onboarding_escalation",
    label: "Cyberdyne SSO Provisioning Delay",
    secondary: "Support Ticket · Priority P1 · In Progress",
    category: "entity",
    tag: "entity:ticket_onboarding_escalation",
  },
  {
    id: "contract_master_msa_acme",
    label: "Acme Executed Master Service Agreement",
    secondary: "Legal Contract · R2 Stored · Active",
    category: "entity",
    tag: "entity:contract_master_msa_acme",
  },
  {
    id: "contract_sla_stark",
    label: "Stark Enterprise SLA Addendum",
    secondary: "Legal Contract · R2 Stored · 99.99% Commitment",
    category: "entity",
    tag: "entity:contract_sla_stark",
  },
];

export const CANONICAL_CANVAS_BLOCKS: ContextItemOption[] = [
  {
    id: "canvas_block_kpi_strip",
    label: "KPI Strip Block",
    secondary: "Coda Block · Interactive multi-metric score card",
    category: "canvas_block",
    tag: "canvas_block:kpi_strip",
  },
  {
    id: "canvas_block_signal_stream",
    label: "Signal Stream Block",
    secondary: "Coda Block · Live business deviation & alert feed",
    category: "canvas_block",
    tag: "canvas_block:signal_stream",
  },
  {
    id: "canvas_block_action_button",
    label: "Action Button Block",
    secondary: "Coda Block · Governed execution trigger",
    category: "canvas_block",
    tag: "canvas_block:action_button",
  },
  {
    id: "canvas_block_twin_work_session",
    label: "Twin Work Session Block",
    secondary: "Coda Block · Autonomous agent execution surface",
    category: "canvas_block",
    tag: "canvas_block:twin_work_session",
  },
  {
    id: "canvas_block_context_graph",
    label: "Context Graph Block",
    secondary: "Coda Block · Spine Fabric entity relationship map",
    category: "canvas_block",
    tag: "canvas_block:context_graph",
  },
  {
    id: "canvas_block_table",
    label: "Dynamic Projection Table",
    secondary: "Coda Block · Relational operational department view",
    category: "canvas_block",
    tag: "canvas_block:table",
  },
  {
    id: "canvas_block_document_vault",
    label: "Document Vault Block",
    secondary: "Coda Block · Governed agreement & evidence vault",
    category: "canvas_block",
    tag: "canvas_block:document_vault",
  },
];

export interface TwinIntentComposerProps {
  onAssignGoal?: (intent: string, tags: string[]) => void;
  focalContextRef?: string;
  className?: string;
}

export function TwinIntentComposer({
  onAssignGoal,
  focalContextRef,
  className,
}: TwinIntentComposerProps) {
  const [input, setInput] = useState("");
  const [attachedContexts, setAttachedContexts] = useState<string[]>(
    focalContextRef ? [focalContextRef] : []
  );

  // Popover search filters
  const [accountSearch, setAccountSearch] = useState("");
  const [kpiSearch, setKpiSearch] = useState("");
  const [entitySearch, setEntitySearch] = useState("");
  const [canvasSearch, setCanvasSearch] = useState("");

  // Custom Tag Input state
  const [customTag, setCustomTag] = useState("");
  const [isCustomOpen, setIsCustomOpen] = useState(false);

  const filteredAccounts = useMemo(() => {
    if (!accountSearch.trim()) return CANONICAL_ACCOUNTS;
    const q = accountSearch.toLowerCase();
    return CANONICAL_ACCOUNTS.filter(
      (a) => a.label.toLowerCase().includes(q) || a.secondary.toLowerCase().includes(q)
    );
  }, [accountSearch]);

  const filteredKpis = useMemo(() => {
    if (!kpiSearch.trim()) return CANONICAL_KPIS;
    const q = kpiSearch.toLowerCase();
    return CANONICAL_KPIS.filter(
      (k) => k.label.toLowerCase().includes(q) || k.secondary.toLowerCase().includes(q)
    );
  }, [kpiSearch]);

  const filteredEntities = useMemo(() => {
    if (!entitySearch.trim()) return CANONICAL_SPINE_ENTITIES;
    const q = entitySearch.toLowerCase();
    return CANONICAL_SPINE_ENTITIES.filter(
      (e) => e.label.toLowerCase().includes(q) || e.secondary.toLowerCase().includes(q)
    );
  }, [entitySearch]);

  const filteredCanvasBlocks = useMemo(() => {
    if (!canvasSearch.trim()) return CANONICAL_CANVAS_BLOCKS;
    const q = canvasSearch.toLowerCase();
    return CANONICAL_CANVAS_BLOCKS.filter(
      (b) => b.label.toLowerCase().includes(q) || b.secondary.toLowerCase().includes(q)
    );
  }, [canvasSearch]);

  const toggleAttachment = (tag: string) => {
    setAttachedContexts((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    if (!customTag.trim()) return;
    const formatted = customTag.trim();
    if (!attachedContexts.includes(formatted)) {
      setAttachedContexts((prev) => [...prev, formatted]);
    }
    setCustomTag("");
    setIsCustomOpen(false);
  };

  const handleSubmit = () => {
    if (!input.trim()) return;
    onAssignGoal?.(input, attachedContexts);
    setInput("");
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-indigo-500/30 bg-card/90 shadow-sm p-4 space-y-3 backdrop-blur",
        className
      )}
      data-testid="twin-intent-composer"
    >
      {/* Interactive Bounded Context Attachment Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* 1. Account Anchor Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 border-border hover:border-indigo-500/50"
                data-testid="attach-account-btn"
              >
                <Building2 className="h-3.5 w-3.5 text-blue-500" />
                <span>Account Anchor</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-3 space-y-2 bg-popover text-popover-foreground shadow-xl border border-border"
              align="start"
            >
              <div className="flex items-center gap-1.5 border-b border-border pb-2">
                <Building2 className="h-4 w-4 text-blue-500" />
                <span className="text-xs font-bold">Select Spine Account</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search accounts..."
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  className="w-full rounded-md border border-border bg-background pl-7 pr-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredAccounts.map((account) => {
                  const isSelected = attachedContexts.includes(account.tag);
                  return (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => toggleAttachment(account.tag)}
                      className={cn(
                        "w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between",
                        isSelected
                          ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                          : "hover:bg-muted text-foreground"
                      )}
                      data-testid={`select-account-${account.id}`}
                    >
                      <div>
                        <div>{account.label}</div>
                        <div className="text-[10px] text-muted-foreground font-normal">
                          {account.secondary}
                        </div>
                      </div>
                      {isSelected && <Badge variant="secondary" className="text-[9px]">Attached</Badge>}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* 2. KPI Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 border-border hover:border-emerald-500/50"
                data-testid="attach-kpi-btn"
              >
                <BarChart3 className="h-3.5 w-3.5 text-emerald-500" />
                <span>Attach KPI</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-3 space-y-2 bg-popover text-popover-foreground shadow-xl border border-border"
              align="start"
            >
              <div className="flex items-center gap-1.5 border-b border-border pb-2">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-bold">First-Class KPI Catalog (71)</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search KPIs across 13 domains..."
                  value={kpiSearch}
                  onChange={(e) => setKpiSearch(e.target.value)}
                  className="w-full rounded-md border border-border bg-background pl-7 pr-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredKpis.map((kpi) => {
                  const isSelected = attachedContexts.includes(kpi.tag);
                  return (
                    <button
                      key={kpi.id}
                      type="button"
                      onClick={() => toggleAttachment(kpi.tag)}
                      className={cn(
                        "w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between",
                        isSelected
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-semibold"
                          : "hover:bg-muted text-foreground"
                      )}
                      data-testid={`select-kpi-${kpi.id}`}
                    >
                      <div>
                        <div>{kpi.label}</div>
                        <div className="text-[10px] text-muted-foreground font-normal">
                          {kpi.secondary}
                        </div>
                      </div>
                      {isSelected && <Badge variant="secondary" className="text-[9px]">Attached</Badge>}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* 3. Spine Entity Mention Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 border-border hover:border-amber-500/50"
                data-testid="attach-entity-btn"
              >
                <Briefcase className="h-3.5 w-3.5 text-amber-500" />
                <span>Mention Entity</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-3 space-y-2 bg-popover text-popover-foreground shadow-xl border border-border"
              align="start"
            >
              <div className="flex items-center gap-1.5 border-b border-border pb-2">
                <Briefcase className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-bold">Spine Operational Entities</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search deals, tickets, contracts..."
                  value={entitySearch}
                  onChange={(e) => setEntitySearch(e.target.value)}
                  className="w-full rounded-md border border-border bg-background pl-7 pr-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredEntities.map((entity) => {
                  const isSelected = attachedContexts.includes(entity.tag);
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => toggleAttachment(entity.tag)}
                      className={cn(
                        "w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between",
                        isSelected
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-semibold"
                          : "hover:bg-muted text-foreground"
                      )}
                      data-testid={`select-entity-${entity.id}`}
                    >
                      <div>
                        <div>{entity.label}</div>
                        <div className="text-[10px] text-muted-foreground font-normal">
                          {entity.secondary}
                        </div>
                      </div>
                      {isSelected && <Badge variant="secondary" className="text-[9px]">Attached</Badge>}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* 4. Coda Canvas Block Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-medium flex items-center gap-1.5 border-border hover:border-purple-500/50"
                data-testid="attach-canvas-block-btn"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-purple-500" />
                <span>Canvas Block</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-3 space-y-2 bg-popover text-popover-foreground shadow-xl border border-border"
              align="start"
            >
              <div className="flex items-center gap-1.5 border-b border-border pb-2">
                <LayoutGrid className="h-4 w-4 text-purple-500" />
                <span className="text-xs font-bold">Coda Canvas Document Blocks</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search canvas blocks..."
                  value={canvasSearch}
                  onChange={(e) => setCanvasSearch(e.target.value)}
                  className="w-full rounded-md border border-border bg-background pl-7 pr-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {filteredCanvasBlocks.map((block) => {
                  const isSelected = attachedContexts.includes(block.tag);
                  return (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => toggleAttachment(block.tag)}
                      className={cn(
                        "w-full text-left p-2 rounded-lg text-xs transition-colors flex items-center justify-between",
                        isSelected
                          ? "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-semibold"
                          : "hover:bg-muted text-foreground"
                      )}
                      data-testid={`select-canvas-block-${block.id}`}
                    >
                      <div>
                        <div>{block.label}</div>
                        <div className="text-[10px] text-muted-foreground font-normal">
                          {block.secondary}
                        </div>
                      </div>
                      {isSelected && <Badge variant="secondary" className="text-[9px]">Attached</Badge>}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* 5. Custom Context Pill Popover */}
          <Popover open={isCustomOpen} onOpenChange={setIsCustomOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs font-medium flex items-center gap-1 text-muted-foreground hover:text-foreground"
                data-testid="attach-custom-ref-btn"
              >
                <Plus className="h-3 w-3" />
                <span>Custom Ref</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72 p-3 space-y-2 bg-popover border border-border shadow-xl">
              <span className="text-xs font-semibold">Attach Custom Context Ref</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="e.g. r2://docs/contract.pdf"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomTag();
                    }
                  }}
                  className="flex-1 rounded-md border border-border bg-background px-2 py-1 text-xs"
                  data-testid="custom-ref-input"
                />
                <Button size="sm" className="h-7 text-xs px-2" onClick={handleAddCustomTag} data-testid="add-custom-ref-btn">
                  Add
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          <span className="hidden sm:inline">Grounded in Spine Fabric</span>
        </div>
      </div>

      {/* Attached Context Pills */}
      {attachedContexts.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs" data-testid="attached-context-pills">
          <span className="text-[11px] font-semibold text-muted-foreground">Attached Context:</span>
          {attachedContexts.map((ctx) => {
            const isAccount = ctx.startsWith("spine.account");
            const isKpi = ctx.startsWith("kpi:");
            const isEntity = ctx.startsWith("entity:");
            const isCanvas = ctx.startsWith("canvas_block:");

            return (
              <Badge
                key={ctx}
                variant="secondary"
                className={cn(
                  "text-[11px] font-mono py-0.5 px-2 flex items-center gap-1 border",
                  isAccount && "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-500/20",
                  isKpi && "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
                  isEntity && "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-500/20",
                  isCanvas && "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-500/20",
                  !isAccount && !isKpi && !isEntity && !isCanvas && "bg-muted text-muted-foreground border-border"
                )}
                data-testid={`context-pill-${ctx}`}
              >
                {isAccount ? (
                  <Building2 className="h-3 w-3" />
                ) : isKpi ? (
                  <BarChart3 className="h-3 w-3" />
                ) : isEntity ? (
                  <Briefcase className="h-3 w-3" />
                ) : isCanvas ? (
                  <LayoutGrid className="h-3 w-3" />
                ) : (
                  <Database className="h-3 w-3" />
                )}
                <span className="truncate max-w-[200px]">{ctx}</span>
                <button
                  type="button"
                  className="ml-1 text-muted-foreground hover:text-foreground font-bold"
                  onClick={() => setAttachedContexts((prev) => prev.filter((c) => c !== ctx))}
                  data-testid={`remove-pill-${ctx}`}
                  aria-label={`Remove context ${ctx}`}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end gap-3">
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your objective, assign a goal, or ask Twin to synthesize business context..."
          className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          data-testid="composer-input"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        <Button
          size="sm"
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium flex items-center gap-2 rounded-xl shrink-0"
          disabled={!input.trim()}
          onClick={handleSubmit}
          data-testid="assign-goal-btn"
        >
          <span>Assign Goal</span>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
