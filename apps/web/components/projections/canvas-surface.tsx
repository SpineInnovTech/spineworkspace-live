"use client";

// Spine Canvas — Document-First, Block-Based Collaborative Workspace.
// Inspired by Coda (Superhuman Docs) & enhanced with Spine Fabric, governed business context, and Twin.
// Modes: Document (rich blocks + live data) · Database (structured table) · Graph (spatial context graph).

import { useState, useCallback, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  BookOpen,
  Calendar,
  ChevronRight,
  Database,
  FileText,
  Info,
  Target,
  Users,
  AlertCircle,
  CheckCircle2,
  Bot,
  Brain,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Activity,
  ShieldCheck,
  Play,
  RefreshCw,
  Layers,
  Search,
  TrendingUp,
  FileCode,
  Library,
  LayoutTemplate,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type { CanvasNode } from "@/components/canvas/interactive-canvas-surface";
import { canvasDraftStorageKey, useCanvasDocumentDraft, type CanvasStorageScope } from "./canvas-document-draft";
import type {
  CanvasBlock,
  CanvasBlockType,
  CanvasViewMode,
} from "@spineworkspace/contracts";

import { ALL_WORKBENCH_TEMPLATES, type WorkbenchTemplate } from "./canvas-templates-catalog";

const InteractiveCanvasSurface = dynamic(
  () =>
    import("@/components/canvas/interactive-canvas-surface").then(
      (m) => m.InteractiveCanvasSurface
    ),
  { ssr: false }
);

function AppLogo({ slug, name }: { slug: string; name: string }) {
  return (
    <div className="flex items-center gap-1.5" title={name}>
      <img
        src={`https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/${slug}/default.svg`}
        alt={name}
        width={14}
        height={14}
        className="h-3.5 w-3.5 object-contain opacity-60 grayscale"
        loading="lazy"
      />
    </div>
  );
}

export interface CanvasPage {
  id: string;
  title: string;
  icon?: "book" | "target" | "users" | "file" | "calendar";
}

export interface CanvasSurfaceProps {
  pageTitle: string;
  breadcrumbs: string[];
  intro: string;
  subpages: CanvasPage[];
  onSelect: (entity: SelectedEntity) => void;
  selected?: SelectedEntity | null;
  /** Authorized projection records — never substitute demo customers when empty. */
  records?: ProjectionRecord[];
  /** Optional initial custom blocks */
  initialBlocks?: CanvasBlock[];
  /** Optional domain for context/stream */
  domain?: string;
  /** Initial view mode */
  defaultMode?: CanvasViewMode;
  hideModeSwitcher?: boolean;
  initialLibraryOpen?: boolean;
  storageScope?: CanvasStorageScope;
  authorizedGraphNodes?: CanvasNode[];
  sources?: { slug: string; name: string }[];
  onProposeAction?: (block: CanvasBlock) => Promise<{ status: string; message?: string }>;
  onAskTwin?: (prompt: string) => Promise<string>;
  onDeselect?: () => void;
  onInvalidate?: () => void;
}

const PAGE_ICON = {
  book: BookOpen,
  target: Target,
  users: Users,
  file: FileText,
  calendar: Calendar,
};


function CalloutBlock({
  variant = "info",
  children,
}: {
  variant?: "info" | "alert" | "tip" | "critical";
  children: React.ReactNode;
}) {
  const styles = {
    info: { icon: Info, border: "border-blue-500/20", bg: "bg-blue-500/5", text: "text-blue-500" },
    alert: { icon: AlertCircle, border: "border-amber-500/20", bg: "bg-amber-500/5", text: "text-amber-500" },
    tip: { icon: CheckCircle2, border: "border-green-500/20", bg: "bg-green-500/5", text: "text-green-500" },
    critical: { icon: AlertCircle, border: "border-red-500/20", bg: "bg-red-500/5", text: "text-red-500" },
  };
  const s = styles[variant];
  const Icon = s.icon;
  return (
    <div className={cn("flex items-start gap-2.5 rounded-lg border p-3", s.border, s.bg)}>
      <Icon className={cn("w-4 h-4 flex-shrink-0 mt-0.5", s.text)} />
      <div className="text-sm text-foreground/85">{children}</div>
    </div>
  );
}

function SectionHeading({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-3 mt-6 flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="text-muted-foreground">{icon}</span>
      {children}
    </div>
  );
}

function tagColorForStatus(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("block") || s.includes("risk") || s.includes("fail")) {
    return "bg-red-500/10 text-red-500 border-red-500/20";
  }
  if (s.includes("done") || s.includes("active") || s.includes("complete")) {
    return "bg-green-500/10 text-green-600 border-green-500/20";
  }
  return "bg-primary/10 text-primary border-primary/20";
}

export interface UIComponentItem {
  id: string;
  category: "kpi" | "table" | "action" | "twin" | "vault" | "content";
  categoryLabel: string;
  title: string;
  badge: string;
  description: string;
  createBlock: (records?: ProjectionRecord[], entityTitle?: string) => CanvasBlock;
}

export const UI_COMPONENT_CATALOG: UIComponentItem[] = [
  {
    id: "comp-kpi-strip",
    category: "kpi",
    categoryLabel: "Metrics & KPIs",
    title: "KPI Metric Strip",
    badge: "Business Context",
    description: "Metric blocks that display values only when their metric keys are bound to the current projection.",
    createBlock: () => ({
      id: `blk-kpi-${Date.now()}`,
      type: "kpi_strip",
      properties: {
        kpis: [
          { label: "Net Revenue Retention", value: "—", trend: "unbound", status: "unbound", metricKey: "retention.nrr" },
          { label: "Account Health", value: "—", trend: "unbound", status: "unbound", metricKey: "health.score" },
          { label: "Open Pipeline", value: "—", trend: "unbound", status: "unbound", metricKey: "pipeline.open" },
        ],
      },
    }),
  },
  {
    id: "comp-single-kpi",
    category: "kpi",
    categoryLabel: "Metrics & KPIs",
    title: "Single Metric Stat Card",
    badge: "Spine Metric",
    description: "High-impact single metric card with target comparison, status tone, and trend indicator.",
    createBlock: () => ({
      id: `blk-single-kpi-${Date.now()}`,
      type: "kpi_strip",
      properties: {
        kpis: [{ label: "Annual Recurring Revenue", value: "—", trend: "unbound", status: "unbound", metricKey: "revenue.arr" }],
      },
    }),
  },
  {
    id: "comp-live-table",
    category: "table",
    categoryLabel: "Data & Spine Fabric",
    title: "Spine Fabric Table",
    badge: "Spine Fabric",
    description: "Read the current authorized records in a structured table.",
    createBlock: () => ({
      id: `blk-table-${Date.now()}`,
      type: "table",
      properties: { title: "Authorized records" },
      dataBinding: { resourceType: "projection.records" },
    }),
  },
  {
    id: "comp-governed-action",
    category: "action",
    categoryLabel: "Governed Actions",
    title: "Hermes Governed Action (Route B)",
    badge: "Hermes Runtime",
    description: "A proposal control requiring an authorized capability binding and a server-side handler.",
    createBlock: () => ({
      id: `blk-action-${Date.now()}`,
      type: "action_button",
      content: "Propose action",
      properties: {},
    }),
  },
  {
    id: "comp-twin-copilot",
    category: "twin",
    categoryLabel: "AI Twin & Intelligence",
    title: "Inline Twin Copilot",
    badge: "AI Twin",
    description: "Context-aware AI reasoning assistant that synthesizes documents, verifies SLAs, and proposes edits.",
    createBlock: (_records, title) => ({
      id: `blk-twin-${Date.now()}`,
      type: "twin_assistant",
      properties: { entityTitle: title || "Workspace Document" },
    }),
  },
  {
    id: "comp-executive-synthesis",
    category: "twin",
    categoryLabel: "AI Twin & Intelligence",
    title: "Executive Synthesis Callout",
    badge: "Twin Intelligence",
    description: "A local summary block for notes and evidence.",
    createBlock: () => ({
      id: `blk-callout-${Date.now()}`,
      type: "callout",
      content: "Add your summary and link supporting evidence.",
      properties: { variant: "tip" },
    }),
  },
  {
    id: "comp-document-vault",
    category: "vault",
    categoryLabel: "Document Vault & Evidence",
    title: "Document & Contract Vault",
    badge: "R2 Object Storage",
    description: "A document reference block; attach evidence from an authorized source.",
    createBlock: () => ({
      id: `blk-doc-${Date.now()}`,
      type: "document_vault",
      properties: {
        title: "Document reference",
        clauses: [],
      },
    }),
  },
  {
    id: "comp-interactive-checklist",
    category: "content",
    categoryLabel: "Layout & Content",
    title: "Interactive Checklist",
    badge: "Work DAG",
    description: "Actionable checklist tracking operational next steps, account milestones, or incident remediation.",
    createBlock: () => ({
      id: `blk-checklist-${Date.now()}`,
      type: "checklist",
      content: "Actionable follow-up task",
      properties: { completed: false },
    }),
  },
  {
    id: "comp-alert-callout",
    category: "content",
    categoryLabel: "Layout & Content",
    title: "Alert Callout Banner",
    badge: "Governance Notice",
    description: "Prominent visual callout for warnings, sovereignty constraints, or critical operational alerts.",
    createBlock: () => ({
      id: `blk-alert-${Date.now()}`,
      type: "callout",
      content: "Attention: Pending governance review required before executing consequential write actions.",
      properties: { variant: "alert" },
    }),
  },
  {
    id: "comp-section-heading",
    category: "content",
    categoryLabel: "Layout & Content",
    title: "Section Heading & Prose",
    badge: "Typography",
    description: "Structured typography header and rich text description for narrative context.",
    createBlock: () => ({
      id: `blk-heading-${Date.now()}`,
      type: "heading",
      content: "Strategic Operational Objectives",
      properties: {},
    }),
  },
];

export type { WorkbenchTemplate } from "./canvas-templates-catalog";
export const WORKBENCH_TEMPLATES: WorkbenchTemplate[] = ALL_WORKBENCH_TEMPLATES;


export function CanvasSurface({
  pageTitle,
  breadcrumbs,
  intro,
  subpages,
  onSelect,
  selected,
  records = [],
  initialBlocks,
  domain: _domain = "account_success",
  defaultMode = "document",
  hideModeSwitcher = false,
  initialLibraryOpen = false,
  storageScope,
  authorizedGraphNodes = [],
  sources = [],
  onProposeAction,
  onAskTwin,
  onDeselect,
  onInvalidate,
}: CanvasSurfaceProps) {
  const [viewMode, setViewMode] = useState<CanvasViewMode>(defaultMode);
  const [searchFilter, setSearchFilter] = useState("");
  const [governedActionOutput, setGovernedActionOutput] = useState<{ action: string; status: string; message: string } | null>(null);
  const [proposalPending, setProposalPending] = useState(false);
  useEffect(() => setViewMode(defaultMode), [defaultMode]);

  // Twin Block state
  const [twinPrompt, setTwinPrompt] = useState("");
  const [twinProposal, setTwinProposal] = useState<string | null>(null);
  const [isTwinThinking, setIsTwinThinking] = useState(false);
  const [twinError, setTwinError] = useState<string | null>(null);

  // UI Component Library & Editable Workbench State
  const [isComponentLibraryOpen, setIsComponentLibraryOpen] = useState(initialLibraryOpen);
  useEffect(() => { if (initialLibraryOpen) setIsComponentLibraryOpen(true); }, [initialLibraryOpen]);
  const [isTemplatesMenuOpen, setIsTemplatesMenuOpen] = useState(false);
  const [isEditLayoutMode, setIsEditLayoutMode] = useState(false);
  const [libraryFilterCategory, setLibraryFilterCategory] = useState<string>("all");
  const [librarySearchQuery, setLibrarySearchQuery] = useState("");

  const [templateFilterCategory, setTemplateFilterCategory] = useState<string>("all");
  const [templateSearchQuery, setTemplateSearchQuery] = useState("");

  const filteredTemplates = useMemo(() => {
    return WORKBENCH_TEMPLATES.filter((tmpl) => {
      const matchesCategory =
        templateFilterCategory === "all" ||
        (templateFilterCategory === "shared" && tmpl.category === "shared") ||
        (templateFilterCategory === "domain" && tmpl.category === "domain") ||
        tmpl.domain === templateFilterCategory;
      const matchesSearch =
        !templateSearchQuery.trim() ||
        tmpl.name.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
        tmpl.description.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
        (tmpl.domain && tmpl.domain.toLowerCase().includes(templateSearchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [templateFilterCategory, templateSearchQuery]);

  const filteredComponents = useMemo(() => {
    return UI_COMPONENT_CATALOG.filter((item) => {
      const matchesCategory =
        libraryFilterCategory === "all" || item.category === libraryFilterCategory;
      const matchesSearch =
        !librarySearchQuery.trim() ||
        item.title.toLowerCase().includes(librarySearchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(librarySearchQuery.toLowerCase()) ||
        item.badge.toLowerCase().includes(librarySearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [libraryFilterCategory, librarySearchQuery]);

  const seedBlocks = useMemo<CanvasBlock[]>(() => initialBlocks ?? (records.length ? [
    { id: "document-intro", type: "paragraph", content: intro, properties: {} },
    { id: "authorized-records", type: "table", properties: { title: "Authorized records" }, dataBinding: { resourceType: "projection.records" } },
  ] : []), [initialBlocks, records.length, intro]);
  const draft = useCanvasDocumentDraft(storageScope, pageTitle, seedBlocks);
  const { title: docTitle, setTitle: setDocTitle, blocks, setBlocks } = draft;
  const currentMetricBindings = useMemo(() => {
    const metrics = new Map<string, Record<string, unknown>>();
    for (const block of initialBlocks ?? []) {
      if (block.type !== "kpi_strip" || !Array.isArray(block.properties.kpis)) continue;
      for (const metric of block.properties.kpis as Record<string, unknown>[]) {
        const id = metric.metricKey ?? metric.kpiId ?? metric.id;
        if (typeof id === "string") metrics.set(id, metric);
      }
    }
    return metrics;
  }, [initialBlocks]);
  const updateBlock = useCallback((id: string, change: Partial<CanvasBlock>) => setBlocks(previous => previous.map(block => block.id === id ? { ...block, ...change } : block)), [setBlocks]);

  // Block management
  const moveBlock = useCallback((index: number, direction: "up" | "down") => {
    setBlocks((prev) => {
      const next = [...prev];
      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }, [setBlocks]);

  const deleteBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }, [setBlocks]);

  const addBlock = useCallback((type: CanvasBlockType) => {
    const newBlock: CanvasBlock = {
      id: `blk-${Date.now()}`,
      type,
      properties: {},
      content:
        type === "heading"
          ? "New Section Heading"
          : type === "paragraph"
            ? "Type text or type / to insert Spine blocks..."
            : type === "checklist"
              ? "Actionable follow-up task"
              : undefined,
    };
    setBlocks((prev) => [...prev, newBlock]);
  }, [setBlocks]);

  const handleProposeAction = useCallback(async (block: CanvasBlock) => {
    if (!onProposeAction || !block.properties.capabilityId || proposalPending) return;
    setProposalPending(true);
    setGovernedActionOutput(null);
    try {
      const result = await onProposeAction(block);
      setGovernedActionOutput({ action: block.content ?? "Governed action", status: result.status, message: result.message ?? "Proposal submitted; approval and verification remain server-authoritative." });
    } catch {
      setGovernedActionOutput({ action: block.content ?? "Governed action", status: "error", message: "The proposal could not be submitted. No completion is recorded." });
    } finally { setProposalPending(false); }
  }, [onProposeAction, proposalPending]);

  const handleAskTwin = useCallback(async () => {
    if (!twinPrompt.trim() || !onAskTwin) return;
    setIsTwinThinking(true);
    setTwinProposal(null);
    setTwinError(null);
    try { setTwinProposal(await onAskTwin(twinPrompt)); }
    catch { setTwinError("Twin preparation is unavailable. No analysis or action was completed."); }
    finally { setIsTwinThinking(false); }
  }, [onAskTwin, twinPrompt]);

  const handleInsertTwinProposal = useCallback(() => {
    if (!twinProposal) return;
    const insertedBlock: CanvasBlock = {
      id: `blk-twin-inserted-${Date.now()}`,
      type: "callout",
      content: twinProposal,
      properties: { variant: "tip" },
    };
    setBlocks((prev) => [...prev, insertedBlock]);
    setTwinProposal(null);
    setTwinPrompt("");
  }, [twinProposal, setBlocks]);

  const filteredRecords = useMemo(() => {
    if (!searchFilter.trim()) return records;
    const q = searchFilter.toLowerCase();
    return records.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        (r.stage && r.stage.toLowerCase().includes(q))
    );
  }, [records, searchFilter]);

  return (
    <div className="mx-auto max-w-4xl py-4 px-2 sm:px-4">
      {/* ── Document Control Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/60">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {breadcrumbs.map((b, i) => (
            <span key={b} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              {b}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Live Spine sync pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-primary/5 border-primary/20 text-primary">
            <span className="w-2 h-2 rounded-full bg-primary" />
            {draft.writeFailed ? "Local draft · Storage unavailable" : draft.isPersisted ? "Local draft · Saved on this device" : "Local draft · Not persisted"}
          </div>

          {/* UI Block Library button */}
          <Button
            size="sm"
            variant={isComponentLibraryOpen ? "default" : "outline"}
            onClick={() => {
              setIsComponentLibraryOpen((v) => !v);
              setIsTemplatesMenuOpen(false);
            }}
            className="h-7 px-2.5 text-xs gap-1.5"
          >
            <Library className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">UI Library</span>
          </Button>

          {/* Templates button */}
          <Button
            size="sm"
            variant={isTemplatesMenuOpen ? "default" : "outline"}
            onClick={() => {
              setIsTemplatesMenuOpen((v) => !v);
              setIsComponentLibraryOpen(false);
            }}
            className="h-7 px-2.5 text-xs gap-1.5"
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Templates</span>
          </Button>

          {/* Edit Layout toggle */}
          <Button
            size="sm"
            variant={isEditLayoutMode ? "secondary" : "ghost"}
            onClick={() => setIsEditLayoutMode((v) => !v)}
            className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
            title="Toggle block editing controls"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEditLayoutMode ? "Done" : "Edit Layout"}</span>
          </Button>

          {/* Mode Switcher Tabs */}
          {!hideModeSwitcher && <div className="inline-flex rounded-lg border border-border bg-muted/30 p-0.5 text-xs">
            <button
              onClick={() => setViewMode("document")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors",
                viewMode === "document"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <FileText className="w-3.5 h-3.5" /> Document
            </button>
            <button
              onClick={() => setViewMode("database")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors",
                viewMode === "database"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Database className="w-3.5 h-3.5" /> Database
            </button>
            <button
              onClick={() => setViewMode("graph")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors",
                viewMode === "graph"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Layers className="w-3.5 h-3.5" /> Context Graph
            </button>
          </div>}
        </div>
      </div>

      {/* ── Document Title & Meta ── */}
      <div className="mt-4 flex min-w-0 items-center justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <input
              value={docTitle}
              aria-label="Document title"
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full min-w-0 text-2xl font-bold tracking-tight text-foreground bg-transparent border-none outline-none focus:ring-1 focus:ring-primary/40 rounded px-1"
            />
            <p className="text-xs text-muted-foreground mt-0.5 px-1">{intro}</p>
          </div>
        </div>

        {/* Source connectors strip */}
        {sources.length > 0 && <div className="hidden sm:flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">Sources:</span>
          {sources.map((a) => (
            <AppLogo key={a.slug} {...a} />
          ))}
        </div>}
      </div>

      {records.length === 0 && <p role="status" className="mt-4 text-sm text-muted-foreground">No entities in this canvas projection yet. You can prepare a local document draft.</p>}
      {/* ════════════════════════════════════════════════════════════════════
          MODE 1: DOCUMENT MODE (Coda / Superhuman Docs Block-Based View)
          ════════════════════════════════════════════════════════════════════ */}
      {viewMode === "document" && (
        <div className="mt-6 space-y-4">
          {/* Quick Slash Action Bar */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-lg border border-border/80 bg-muted/20 overflow-x-auto text-xs">
            <span className="text-muted-foreground font-semibold px-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Insert:
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setIsComponentLibraryOpen((v) => !v);
                setIsTemplatesMenuOpen(false);
              }}
              className="h-7 px-2.5 text-xs font-semibold text-primary gap-1"
            >
              <Library className="w-3 h-3" /> UI Library
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("paragraph")}
              className="h-7 px-2 text-xs"
            >
              + Text
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("heading")}
              className="h-7 px-2 text-xs"
            >
              + Heading
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("table")}
              className="h-7 px-2 text-xs text-primary font-medium"
            >
              + Live Table
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("kpi_strip")}
              className="h-7 px-2 text-xs"
            >
              + KPI Strip
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("action_button")}
              className="h-7 px-2 text-xs"
            >
              + Governed Action
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("twin_assistant")}
              className="h-7 px-2 text-xs text-indigo-600 dark:text-indigo-400"
            >
              + Twin Copilot
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("document_vault")}
              className="h-7 px-2 text-xs"
            >
              + Contract Vault
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => addBlock("checklist")}
              className="h-7 px-2 text-xs"
            >
              + Checklist
            </Button>
          </div>

          {/* ── UI Component Library Drawer / Palette ── */}
          {isComponentLibraryOpen && (
            <div className="rounded-xl border border-primary/30 bg-card p-4 shadow-md transition-all">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Library className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-foreground">UI Component Library</h2>
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-mono">
                        {UI_COMPONENT_CATALOG.length} Blocks
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Governed Spine UI components ready to insert into your Editable Workbench
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsComponentLibraryOpen(false)}
                  className="h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Filter categories & search */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto text-xs">
                  {["all", "kpi", "table", "action", "twin", "vault", "content"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setLibraryFilterCategory(cat)}
                      className={cn(
                        "px-2.5 py-1 rounded-md capitalize font-medium transition-colors text-xs",
                        libraryFilterCategory === cat
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-muted/40 text-muted-foreground hover:bg-muted"
                      )}
                    >
                      {cat === "all" ? "All Components" : cat}
                    </button>
                  ))}
                </div>
                <div className="relative w-48">
                  <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                  <Input
                    placeholder="Filter components..."
                    value={librarySearchQuery}
                    onChange={(e) => setLibrarySearchQuery(e.target.value)}
                    className="h-7 text-xs pl-7"
                  />
                </div>
              </div>

              {/* Component Cards Grid */}
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                {filteredComponents.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between p-3 rounded-lg border border-border/80 bg-background hover:border-primary/50 hover:shadow-xs transition-all text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-foreground">{item.title}</span>
                        <Badge variant="outline" className="text-[9px] px-1 py-0">
                          {item.badge}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-[11px] leading-relaxed mb-2.5">
                        {item.description}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const blk = item.createBlock(records, docTitle);
                        setBlocks((prev) => [...prev, blk]);
                      }}
                      className="h-6 text-xs w-full gap-1 text-primary hover:bg-primary hover:text-primary-foreground font-medium"
                    >
                      <Plus className="w-3 h-3" /> Add to Workbench
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Workbench Templates Drawer ── */}
          {isTemplatesMenuOpen && (
            <div className="rounded-xl border border-border bg-card p-4 shadow-md transition-all">
              <div className="flex items-center justify-between pb-2 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="h-4 w-4 text-primary" />
                  <h2 className="text-sm font-semibold">Workbench Template Presets</h2>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    {filteredTemplates.length} Available
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsTemplatesMenuOpen(false)}
                  className="h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Template search and category tabs */}
              <div className="mt-3 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  <Button
                    size="sm"
                    variant={templateFilterCategory === "all" ? "default" : "outline"}
                    onClick={() => setTemplateFilterCategory("all")}
                    className="h-6 text-xs px-2.5"
                  >
                    All ({WORKBENCH_TEMPLATES.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={templateFilterCategory === "shared" ? "default" : "outline"}
                    onClick={() => setTemplateFilterCategory("shared")}
                    className="h-6 text-xs px-2.5"
                  >
                    Shared ({WORKBENCH_TEMPLATES.filter((t) => t.category === "shared").length})
                  </Button>
                  <Button
                    size="sm"
                    variant={templateFilterCategory === "domain" ? "default" : "outline"}
                    onClick={() => setTemplateFilterCategory("domain")}
                    className="h-6 text-xs px-2.5"
                  >
                    Domain ({WORKBENCH_TEMPLATES.filter((t) => t.category === "domain").length})
                  </Button>
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2 top-2" />
                  <Input
                    placeholder="Search 77 blueprints..."
                    value={templateSearchQuery}
                    onChange={(e) => setTemplateSearchQuery(e.target.value)}
                    className="h-7 pl-7 text-xs bg-background"
                  />
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
                {filteredTemplates.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    className="p-3 rounded-lg border border-border/80 bg-background hover:border-primary/50 transition-all text-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <tmpl.icon className="w-4 h-4 text-primary shrink-0" />
                          <span className="font-semibold line-clamp-1">{tmpl.name}</span>
                        </div>
                        {tmpl.domain && (
                          <Badge variant="outline" className="text-[9px] uppercase px-1 py-0 shrink-0">
                            {tmpl.domain}
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-[11px] mb-2 line-clamp-2">{tmpl.description}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newBlocks = tmpl.createBlocks(records, docTitle);
                        setBlocks(newBlocks);
                        setIsTemplatesMenuOpen(false);
                      }}
                      className="h-6 text-xs w-full mt-1"
                    >
                      Apply Template
                    </Button>
                  </div>
                ))}
                {filteredTemplates.length === 0 && (
                  <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
                    No canvas blueprints match your search.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Governed Action Feedback Banner */}
          {governedActionOutput && (
            <div role="status" className="p-3 rounded-lg border border-border bg-muted/20 text-foreground text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>{governedActionOutput.action}:</strong> {governedActionOutput.status}. {governedActionOutput.message}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setGovernedActionOutput(null)}
                className="h-6 text-[10px]"
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Interactive Block Tree */}
          <div className="space-y-3">
            {blocks.map((block, index) => (
              <div
                key={block.id}
                className="group relative rounded-lg border border-transparent p-2 transition-all hover:border-border/60 hover:bg-muted/10"
              >
                {/* Block Controls (Hover Toolbar) */}
                <div
                  className={cn(
                    "absolute right-2 top-2 items-center gap-1 rounded border border-border bg-background px-1.5 py-0.5 shadow-sm z-10",
                    isEditLayoutMode ? "flex" : "hidden group-hover:flex"
                  )}
                >
                  <Badge variant="outline" className="text-[9px] uppercase font-mono px-1">
                    {block.type}
                  </Badge>
                  <button
                    onClick={() => moveBlock(index, "up")}
                    disabled={index === 0}
                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => moveBlock(index, "down")}
                    disabled={index === blocks.length - 1}
                    className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => deleteBlock(block.id)}
                    className="p-1 text-muted-foreground hover:text-destructive"
                    title="Delete block"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                {/* ── Block Type: Paragraph ── */}
                {block.type === "paragraph" && (
                  <p contentEditable={isEditLayoutMode} suppressContentEditableWarning role={isEditLayoutMode ? "textbox" : undefined} aria-label={isEditLayoutMode ? `Edit paragraph ${index + 1}` : undefined} onBlur={event => updateBlock(block.id, { content: event.currentTarget.textContent ?? "" })} className="text-sm leading-relaxed text-foreground/90">
                    {block.content}
                  </p>
                )}

                {/* ── Block Type: Heading ── */}
                {block.type === "heading" && (
                  <h2 contentEditable={isEditLayoutMode} suppressContentEditableWarning role={isEditLayoutMode ? "textbox" : undefined} aria-label={isEditLayoutMode ? `Edit heading ${index + 1}` : undefined} onBlur={event => updateBlock(block.id, { content: event.currentTarget.textContent ?? "" })} className="text-lg font-semibold tracking-tight text-foreground">
                    {block.content}
                  </h2>
                )}

                {/* ── Block Type: Callout ── */}
                {block.type === "callout" && (
                  <CalloutBlock
                    variant={
                      (block.properties?.variant as "info" | "alert" | "tip" | "critical") || "info"
                    }
                  >
                    {block.content}
                  </CalloutBlock>
                )}

                {/* ── Block Type: Live Spine Table ── */}
                {block.type === "table" && (
                  <div className="rounded-lg border border-border overflow-hidden bg-background">
                    <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b border-border">
                      <div className="flex items-center gap-2">
                        <Database className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs font-semibold">
                          {(block.properties?.title as string) || "Authorized records"}
                        </span>
                        <Badge variant="secondary" className="text-[10px]">
                          {filteredRecords.length} records
                        </Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Authorized projection
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b border-border/80 bg-muted/20 text-muted-foreground text-left font-medium">
                            <th className="px-3 py-2">Record</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Stage</th>
                            <th className="px-3 py-2">Owner</th>
                            <th className="px-3 py-2 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRecords.map((row) => (
                            <tr
                              key={row.id}
                              onClick={() =>
                                onSelect({ id: row.id, title: row.title, type: row.type })
                              }
                              className={cn(
                                "border-b border-border/50 hover:bg-muted/40 transition-colors cursor-pointer last:border-0",
                                selected?.id === row.id && "bg-accent/40 font-medium"
                              )}
                            >
                              <td className="px-3 py-2 font-medium">{row.title}</td>
                              <td className="px-3 py-2">
                                <span
                                  className={cn(
                                    "px-1.5 py-0.5 rounded text-[10px] border font-medium",
                                    tagColorForStatus(row.status)
                                  )}
                                >
                                  {row.status}
                                </span>
                              </td>
                              <td className="px-3 py-2 text-muted-foreground">{row.stage}</td>
                              <td className="px-3 py-2 text-muted-foreground">{row.owner}</td>
                              <td className="px-3 py-2 text-right">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 px-2 text-[10px]"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelect({ id: row.id, title: row.title, type: row.type });
                                  }}
                                >
                                  Inspect
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ── Block Type: KPI Strip ── */}
                {block.type === "kpi_strip" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {((block.properties?.kpis as Record<string, unknown>[]) || []).map((k, i) => {
                      const metricId = k.metricKey ?? k.kpiId ?? k.id;
                      const authorized = typeof metricId === "string" ? currentMetricBindings.get(metricId) : undefined;
                      const displayVal = authorized && (typeof authorized.value === "string" || typeof authorized.value === "number") ? String(authorized.value) : "—";
                      const isUnbound = displayVal === "—";
                      return (
                        <div
                          key={i}
                          className="rounded-lg border border-border p-3 bg-background flex flex-col justify-between"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-muted-foreground">{String(k.label ?? "Metric")}</span>
                            {isUnbound && (
                              <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-muted text-muted-foreground">
                                unbound
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline justify-between mt-1">
                            <span className="text-xl font-bold text-foreground">{displayVal}</span>
                            {!isUnbound && typeof authorized?.trend === "string" && authorized.trend !== "unbound" && (
                              <span className="text-xs text-emerald-600 font-medium flex items-center gap-0.5">
                                <TrendingUp className="w-3.5 h-3.5" /> {String(authorized?.trend ?? "")}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* ── Block Type: Governed Action Button ── */}
                {block.type === "action_button" && (
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-primary/20 bg-primary/5">
                    <Button
                      onClick={() => handleProposeAction(block)}
                      disabled={!onProposeAction || !block.properties.capabilityId || proposalPending}
                      className="gap-2 text-xs"
                      size="sm"
                    >
                      <Play className="w-3.5 h-3.5" /> {block.content}
                    </Button>
                    <span className="text-[11px] text-muted-foreground">
                      {onProposeAction && block.properties.capabilityId ? "Proposal requires server authorization and human review" : "Action unavailable · no authorized capability binding"}
                    </span>
                  </div>
                )}

                {/* ── Block Type: Twin Work Session (AI Counterpart) ── */}
                {(block.type === "twin_assistant" || block.type === "twin_work_session") && (
                  <div className="rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-indigo-500/10">
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-xs font-semibold text-foreground">
                          Spine Twin Work Session · {block.properties?.entityTitle as string || docTitle}
                        </span>
                        <Badge variant="outline" className="text-[9px] font-mono px-1 border-indigo-500/30 text-indigo-600 dark:text-indigo-400">
                          AI Counterpart
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {onAskTwin ? "Contextual preparation available" : "Twin preparation unavailable"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Input
                        value={twinPrompt}
                        onChange={(e) => setTwinPrompt(e.target.value)}
                        placeholder="Ask Twin to analyze risks, summarize commitments, or propose doc edits..."
                        className="text-xs h-8 bg-background"
                      />
                      <Button
                        size="sm"
                        onClick={handleAskTwin}
                        disabled={!onAskTwin || isTwinThinking || !twinPrompt.trim()}
                        className="h-8 text-xs gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                      >
                        {isTwinThinking ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        Ask Twin
                      </Button>
                    </div>

                    {twinError && <p role="alert" className="mt-3 text-xs text-muted-foreground">{twinError}</p>}
                    {twinProposal && (
                      <div className="mt-3 p-3 rounded-lg border border-indigo-500/30 bg-background text-xs shadow-xs">
                        <div className="flex items-center gap-2 mb-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          <Brain className="w-3.5 h-3.5" />
                          <span>Twin Synthesis & Proposed Plan</span>
                        </div>
                        <p className="text-foreground/90 leading-relaxed mb-3">
                          {twinProposal}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleInsertTwinProposal}
                            className="h-6 text-[10px] gap-1 font-medium"
                          >
                            <Plus className="w-3 h-3" /> Insert into Document
                          </Button>

                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── Block Type: Document Vault ── */}
                {block.type === "document_vault" && (
                  <div className="rounded-lg border border-border p-3 bg-background flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded bg-muted text-primary">
                        <FileCode className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold">{block.properties?.title as string}</p>
                        <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                          {block.properties?.storageUri as string}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {((block.properties?.clauses as string[]) || []).map((c, i) => (
                            <Badge key={i} variant="outline" className="text-[9px] px-1.5 py-0">
                              {c}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      Evidence reference
                    </Badge>
                  </div>
                )}

                {/* ── Block Type: Checklist ── */}
                {block.type === "checklist" && (
                  <div className="flex items-center gap-2 text-sm text-foreground/90">
                    <input type="checkbox" aria-label={block.content ?? "Checklist item"} checked={block.properties.completed === true} onChange={event => updateBlock(block.id, { properties: { ...block.properties, completed: event.currentTarget.checked } })} className="rounded border-border text-primary" />
                    <span>{block.content}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Subpages Grid */}
          {subpages && subpages.length > 0 && (
            <>
              <SectionHeading icon={<FileText className="h-4 w-4" />}>
                Subpages &amp; Views
              </SectionHeading>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {subpages.map((p) => {
                  const Icon = p.icon ? PAGE_ICON[p.icon] : FileText;
                  const isSel = selected?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onSelect({ id: p.id, title: p.title, type: "page" })}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary/40 hover:bg-muted/40",
                        isSel && "border-primary/60 bg-accent/40"
                      )}
                    >
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-muted">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <span className="text-sm font-medium">{p.title}</span>
                      <ChevronRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          MODE 2: DATABASE MODE (Full-Width Connected Table Projection)
          ════════════════════════════════════════════════════════════════════ */}
      {viewMode === "database" && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search database records..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-8 text-xs h-8"
              />
            </div>
            <Button size="sm" variant="outline" disabled title="Use the registered domain view to prepare a record draft" className="text-xs h-8 gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Record
            </Button>
          </div>

          <div className="rounded-lg border border-border overflow-x-auto bg-background">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-muted-foreground text-left font-medium">
                  <th className="px-4 py-2.5">Record Title</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5">Owner</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onSelect({ id: row.id, title: row.title, type: row.type })}
                    className={cn(
                      "border-b border-border/50 hover:bg-muted/40 transition-colors cursor-pointer last:border-0",
                      selected?.id === row.id && "bg-accent/40 font-medium"
                    )}
                  >
                    <td className="px-4 py-2.5 font-medium">{row.title}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.type}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded text-[10px] border font-medium",
                          tagColorForStatus(row.status)
                        )}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.stage}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.owner}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 px-2 text-[10px]"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect({ id: row.id, title: row.title, type: row.type });
                        }}
                      >
                        Inspect
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          MODE 3: CONTEXT GRAPH MODE (Embedded Spatial Node Graph)
          ════════════════════════════════════════════════════════════════════ */}
      {viewMode === "graph" && (
        <div className="mt-6 rounded-xl border border-border overflow-hidden bg-background">
          <div className="p-3 bg-muted/20 border-b border-border flex items-center justify-between text-xs">
            <span className="font-semibold flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-primary" /> Spatial Context Graph Projection
            </span>
            <span className="text-[11px] text-muted-foreground">
              Relationships from the current authorized projection
            </span>
          </div>
          <div className="h-[550px] w-full">
            <InteractiveCanvasSurface
              domain={_domain}
              initialNodes={authorizedGraphNodes}
              scopeKey={canvasDraftStorageKey(storageScope ? { ...storageScope, entityId: undefined } : undefined) ?? undefined}
              selectedEntityId={selected?.id}
              onSelectEntity={id => {
                if (id === null) { onDeselect?.(); return; }
                const record = records.find(item => item.id === id);
                if (record) onSelect({ id: record.id, title: record.title, type: record.type });
              }}
              onInvalidate={onInvalidate}
              onAskTwin={onAskTwin ? async (node, prompt) => { await onAskTwin(`${prompt ?? "Review this context"} — ${node.title}`); } : undefined}
            />
          </div>
        </div>
      )}

      <Separator className="my-8" />
      <p className="pb-6 text-center text-xs text-muted-foreground">
        Spine Canvas · Local document draft · Source changes require governed actions
      </p>
    </div>
  );
}
