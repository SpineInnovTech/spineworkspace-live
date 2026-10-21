"use client";

/**
 * Twin Tool Drawer (Active Agentic MCP Tool Fabric)
 *
 * Provides inspection, filtering, and live toggles for the 29 ratified semantic
 * MCP tools in Spine Fabric.
 *
 * Requirements:
 * - Inspect and toggle the 29 semantic MCP tools (CANONICAL_29_MCP_TOOLS)
 * - Group tools by category with search and read/write filtering
 * - Display read/write badges, description, and schema arguments
 * - Provide individual and batch enable/disable toggles
 */

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Wrench,
  X,
  Search,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";
import { CANONICAL_29_MCP_TOOLS } from "@/lib/agents/role-domain-provisioner";

export interface McpToolParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface McpToolMetadata {
  name: string;
  category: "Continuity" | "Context" | "Knowledge" | "Actions" | "Spine & Governance" | "Business Context" | "Impact Analysis";
  accessType: "read" | "write";
  requiresApproval: boolean;
  description: string;
  parameters: McpToolParameter[];
}

export const MCP_29_TOOLS_CATALOG: McpToolMetadata[] = [
  {
    name: "get_my_continuity",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get the governed continuity and permitted business context relevant to the authenticated actor's work.",
    parameters: [],
  },
  {
    name: "get_active_context",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get the authenticated actor's latest active work context and focus items.",
    parameters: [],
  },
  {
    name: "get_my_focus",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get the current work, entity, or view in focus for the authenticated actor.",
    parameters: [],
  },
  {
    name: "get_context",
    category: "Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get an authorized canonical context by entity reference.",
    parameters: [
      { name: "context_type", type: "string", required: true, description: "Type of canonical context (e.g. account, deal, ticket)" },
      { name: "context_id", type: "string", required: true, description: "Identifier of the context entity" },
    ],
  },
  {
    name: "get_changes",
    category: "Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get material changes related to the active or referenced work context.",
    parameters: [
      { name: "context_id", type: "string", required: false, description: "Optional context ID to scope changes" },
      { name: "limit", type: "number", required: false, description: "Max changes to return (1-50)" },
    ],
  },
  {
    name: "get_related",
    category: "Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get authorized relationships for a referenced canonical context.",
    parameters: [
      { name: "context_type", type: "string", required: true, description: "Target context entity type" },
      { name: "context_id", type: "string", required: true, description: "Target context entity ID" },
    ],
  },
  {
    name: "get_history",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get governed continuity history for the active work context.",
    parameters: [],
  },
  {
    name: "get_commitments",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get open commitments in the authenticated actor's permitted continuity.",
    parameters: [],
  },
  {
    name: "get_decisions",
    category: "Continuity",
    accessType: "read",
    requiresApproval: false,
    description: "Get relevant prior decisions in the authenticated actor's permitted continuity.",
    parameters: [],
  },
  {
    name: "get_permitted_memory",
    category: "Knowledge",
    accessType: "read",
    requiresApproval: false,
    description: "Get permitted memory only; staging and private reasoning never cross this boundary.",
    parameters: [],
  },
  {
    name: "get_relevant_knowledge",
    category: "Knowledge",
    accessType: "read",
    requiresApproval: false,
    description: "Retrieve relevant governed knowledge for a question or active work context.",
    parameters: [
      { name: "query", type: "string", required: true, description: "Natural language query for knowledge retrieval" },
      { name: "limit", type: "number", required: false, description: "Max items to return (1-20)" },
    ],
  },
  {
    name: "ask_twin",
    category: "Actions",
    accessType: "read",
    requiresApproval: false,
    description: "Open an explicit Twin inquiry that inherits permitted work and business context without execution authority.",
    parameters: [
      { name: "question", type: "string", required: true, description: "Inquiry to the Silent Twin counterpart" },
    ],
  },
  {
    name: "assign_twin",
    category: "Actions",
    accessType: "read",
    requiresApproval: false,
    description: "Request a reviewable preparation artifact grounded in permitted work; Twin never executes directly.",
    parameters: [
      { name: "objective", type: "string", required: true, description: "Preparation objective or task description" },
    ],
  },
  {
    name: "get_prepared_work",
    category: "Actions",
    accessType: "read",
    requiresApproval: false,
    description: "List reviewable prepared work and proposals available to the authenticated actor.",
    parameters: [],
  },
  {
    name: "get_available_actions",
    category: "Actions",
    accessType: "read",
    requiresApproval: false,
    description: "List currently addressable, governed actions for the active context.",
    parameters: [],
  },
  {
    name: "prepare_action",
    category: "Actions",
    accessType: "read",
    requiresApproval: false,
    description: "Prepare an immutable execution plan for governance review; does not execute.",
    parameters: [
      { name: "capability_id", type: "string", required: true, description: "Target capability identifier" },
      { name: "intent", type: "string", required: true, description: "Description of the intended action" },
    ],
  },
  {
    name: "get_action_plan",
    category: "Spine & Governance",
    accessType: "read",
    requiresApproval: false,
    description: "Get an immutable, reviewable plan or proposal by reference.",
    parameters: [
      { name: "execution_plan_ref", type: "string", required: true, description: "Execution plan reference digest" },
    ],
  },
  {
    name: "approve_action",
    category: "Spine & Governance",
    accessType: "write",
    requiresApproval: true,
    description: "Approve a governed action plan when the authenticated actor has approval authority. Mints execution receipt.",
    parameters: [
      { name: "execution_plan_ref", type: "string", required: true, description: "Plan reference to approve" },
      { name: "review_notes", type: "string", required: false, description: "Optional reviewer audit notes" },
    ],
  },
  {
    name: "store_in_spine",
    category: "Spine & Governance",
    accessType: "write",
    requiresApproval: true,
    description: "Submit an observation, decision, commitment, or learning to governed Spine promotion.",
    parameters: [
      { name: "content_type", type: "string", required: true, description: "decision | commitment | insight | risk | solution | pattern" },
      { name: "title", type: "string", required: true, description: "Concise summary title" },
      { name: "body", type: "string", required: true, description: "Full observation body" },
      { name: "target_layer", type: "string", required: false, description: "personal | organisational | entity" },
    ],
  },
  {
    name: "get_goals",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get the organization's current goals, objectives, and priorities from the Business Context Spine.",
    parameters: [
      { name: "limit", type: "number", required: false, description: "Max goals to return (1-50)" },
    ],
  },
  {
    name: "get_kpis",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get current KPIs, targets, and business impact metrics from the Business Context Spine.",
    parameters: [
      { name: "limit", type: "number", required: false, description: "Max KPIs to return (1-50)" },
    ],
  },
  {
    name: "get_signals",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get active signals, risks, and deviations requiring attention from the Business Context Spine.",
    parameters: [
      { name: "status", type: "string", required: false, description: "all | active | resolved | acknowledged" },
      { name: "limit", type: "number", required: false, description: "Max signals to return (1-50)" },
    ],
  },
  {
    name: "get_work",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get Work items — the primary coordination unit — from the Business Context Spine.",
    parameters: [
      { name: "status", type: "string", required: false, description: "all | active | blocked | resolved" },
      { name: "limit", type: "number", required: false, description: "Max work items to return (1-50)" },
    ],
  },
  {
    name: "get_evidence",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get evidence and verification records supporting the current Business Context.",
    parameters: [
      { name: "entity_id", type: "string", required: false, description: "Entity ID to scope evidence" },
      { name: "limit", type: "number", required: false, description: "Max items to return (1-50)" },
    ],
  },
  {
    name: "get_business_context",
    category: "Business Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get the full Business Context bundle — org profile, goals, KPIs, active work, and signals — in one read.",
    parameters: [
      { name: "limit_per_class", type: "number", required: false, description: "Items per class limit" },
    ],
  },
  {
    name: "get_context_continuity",
    category: "Impact Analysis",
    accessType: "read",
    requiresApproval: false,
    description: "Get context continuity for the actor's work: baseline, delta, and salience.",
    parameters: [
      { name: "since", type: "string", required: false, description: "ISO timestamp cutoff for changes" },
      { name: "limit", type: "number", required: false, description: "Max items to return" },
    ],
  },
  {
    name: "get_entity_detail",
    category: "Context",
    accessType: "read",
    requiresApproval: false,
    description: "Get the full attribute map for a canonical entity plus relationships and provenance.",
    parameters: [
      { name: "entity_id", type: "string", required: true, description: "Canonical entity ID" },
    ],
  },
  {
    name: "get_change_impact",
    category: "Impact Analysis",
    accessType: "read",
    requiresApproval: false,
    description: "Get the governed impact assessment for a change or entity: key effect, affected KPIs, direction, magnitude.",
    parameters: [
      { name: "entity_id", type: "string", required: false, description: "Entity ID to assess" },
      { name: "change_id", type: "string", required: false, description: "Change ID to assess" },
    ],
  },
  {
    name: "get_impact_summary",
    category: "Impact Analysis",
    accessType: "read",
    requiresApproval: false,
    description: "Get ranked impact analysis across the active window ordered by effect on goals, KPIs, and work.",
    parameters: [
      { name: "window_hours", type: "number", required: false, description: "Lookback window in hours" },
      { name: "limit", type: "number", required: false, description: "Max items to return" },
    ],
  },
];

export interface TwinToolDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  enabledTools: Record<string, boolean>;
  onToggleTool: (toolName: string) => void;
  onToggleAll: (enabled: boolean) => void;
  className?: string;
}

export function TwinToolDrawer({
  isOpen,
  onClose,
  enabledTools,
  onToggleTool,
  onToggleAll,
  className,
}: TwinToolDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<"all" | "read" | "write">("all");
  const [expandedTool, setExpandedTool] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const tool of MCP_29_TOOLS_CATALOG) {
      set.add(tool.category);
    }
    return Array.from(set);
  }, []);

  const filteredTools = useMemo(() => {
    return MCP_29_TOOLS_CATALOG.filter((tool) => {
      if (selectedCategory !== "all" && tool.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== "all" && tool.accessType !== selectedType) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          tool.name.toLowerCase().includes(query) ||
          tool.description.toLowerCase().includes(query) ||
          tool.category.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [searchQuery, selectedCategory, selectedType]);

  const enabledCount = useMemo(() => {
    return MCP_29_TOOLS_CATALOG.filter((t) => enabledTools[t.name] !== false).length;
  }, [enabledTools]);

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "flex flex-col border-l border-border/80 bg-card/95 backdrop-blur shadow-xl transition-all duration-300 w-full md:w-96 shrink-0 h-full overflow-hidden z-20",
        className
      )}
      data-testid="twin-tool-drawer"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/80 px-4 py-3 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400">
            <Wrench className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <span>Agentic MCP Tools</span>
              <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
                29 Ratified
              </Badge>
            </h3>
            <p className="text-[10px] text-muted-foreground">
              {enabledCount} of 29 tools active in prompt session
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="h-7 w-7 p-0 rounded-lg hover:bg-muted"
          data-testid="close-tool-drawer-btn"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Global Toggle & Batch Controls */}
      <div className="p-3 border-b border-border/60 bg-muted/10 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-foreground">Global Tool Mesh</span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleAll(true)}
              className="h-6 text-[10px] px-2"
              data-testid="toggle-all-tools-btn"
            >
              <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-500" />
              Enable All
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onToggleAll(false)}
              className="h-6 text-[10px] px-2"
              data-testid="disable-all-tools-btn"
            >
              <XCircle className="h-3 w-3 mr-1 text-rose-500" />
              Disable All
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tools or arguments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-indigo-500"
            data-testid="tool-search-input"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 text-[10px]">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={cn(
              "px-2 py-0.5 rounded-md font-medium transition-colors",
              selectedType === "all" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            All (29)
          </button>
          <button
            type="button"
            onClick={() => setSelectedType("read")}
            className={cn(
              "px-2 py-0.5 rounded-md font-medium transition-colors",
              selectedType === "read" ? "bg-blue-600 text-white" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            Read (27)
          </button>
          <button
            type="button"
            onClick={() => setSelectedType("write")}
            className={cn(
              "px-2 py-0.5 rounded-md font-medium transition-colors",
              selectedType === "write" ? "bg-amber-600 text-white" : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            Write / Governed (2)
          </button>
        </div>
      </div>

      {/* Tool List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredTools.map((tool) => {
          const isEnabled = enabledTools[tool.name] !== false;
          const isExpanded = expandedTool === tool.name;

          return (
            <div
              key={tool.name}
              className={cn(
                "rounded-xl border p-2.5 transition-all text-xs",
                isEnabled
                  ? "border-border bg-card/60 shadow-2xs"
                  : "border-border/40 bg-muted/20 opacity-60"
              )}
              data-testid={`tool-card-${tool.name}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono font-semibold text-[11px] text-foreground truncate">
                      {tool.name}
                    </span>
                    <Badge
                      variant="secondary"
                      className={cn(
                        "text-[9px] px-1 py-0 font-mono",
                        tool.accessType === "write"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                      )}
                    >
                      {tool.accessType === "write" ? "Write · Approval" : "Read"}
                    </Badge>
                    <Badge variant="outline" className="text-[9px] px-1 py-0 text-muted-foreground border-border/60">
                      {tool.category}
                    </Badge>
                  </div>

                  <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-snug">
                    {tool.description}
                  </p>
                </div>

                <div className="flex items-center pt-0.5">
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={() => onToggleTool(tool.name)}
                    data-testid={`toggle-tool-${tool.name}`}
                    aria-label={`Toggle tool ${tool.name}`}
                  />
                </div>
              </div>

              {/* Schema Arguments Accordion */}
              {tool.parameters.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border/40">
                  <button
                    type="button"
                    onClick={() => setExpandedTool(isExpanded ? null : tool.name)}
                    className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors font-medium"
                    data-testid={`expand-schema-${tool.name}`}
                  >
                    {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                    <span>Schema Arguments ({tool.parameters.length})</span>
                  </button>

                  {isExpanded && (
                    <div className="mt-1.5 space-y-1 pl-2 border-l-2 border-indigo-500/30 py-0.5 text-[10px]">
                      {tool.parameters.map((param) => (
                        <div key={param.name} className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-medium">
                              {param.name}
                            </span>
                            <span className="text-muted-foreground font-mono">({param.type})</span>
                            {param.required && (
                              <span className="text-rose-500 font-semibold text-[9px] uppercase">
                                required
                              </span>
                            )}
                          </div>
                          <span className="text-muted-foreground text-[10px]">
                            {param.description}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredTools.length === 0 && (
          <div className="text-center py-8 text-xs text-muted-foreground">
            No MCP tools matching &ldquo;{searchQuery}&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
}
