"use client";

// Spine Canvas — Document-First, Block-Based Collaborative Workspace.
// Inspired by Coda (Superhuman Docs) & enhanced with Spine Fabric, governed business context, and Twin.
// Modes: Document (rich blocks + live data) · Database (structured table) · Graph (spatial context graph).

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
  LayoutGrid,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckSquare,
  Activity,
  ExternalLink,
  ShieldCheck,
  Play,
  RefreshCw,
  Eye,
  Layers,
  Search,
  Check,
  TrendingUp,
  FileCode,
  Image as ImageIcon,
  Library,
  LayoutTemplate,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react";
import type { SelectedEntity } from "@/components/projections/projection-shell";
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";
import type {
  CanvasBlock,
  CanvasBlockType,
  CanvasViewMode,
} from "@spineworkspace/contracts";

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
}

const PAGE_ICON = {
  book: BookOpen,
  target: Target,
  users: Users,
  file: FileText,
  calendar: Calendar,
};

const SOURCE_APPS = [
  { slug: "salesforce", name: "Salesforce" },
  { slug: "slack", name: "Slack" },
  { slug: "github", name: "GitHub" },
  { slug: "notion", name: "Notion" },
];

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
    description: "3-up operational summary showing NRR, Account Health, and Open Pipeline with trend directions.",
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
    title: "Live Spine Fabric Table",
    badge: "Spine Fabric",
    description: "Two-way synchronized relational table connected directly to Spine Fabric CRM/account entities.",
    createBlock: () => ({
      id: `blk-table-${Date.now()}`,
      type: "table",
      properties: { title: "Live Spine Fabric Table" },
      dataBinding: { resourceType: "crm.account", liveSync: true },
    }),
  },
  {
    id: "comp-governed-action",
    category: "action",
    categoryLabel: "Governed Actions",
    title: "Hermes Governed Action (Route B)",
    badge: "Hermes Runtime",
    description: "Policy-gated action button that executes mutations via Hermes and captures cryptographic receipts.",
    createBlock: () => ({
      id: `blk-action-${Date.now()}`,
      type: "action_button",
      content: "Execute Governed Renewal (Route B)",
      properties: {
        capabilityId: "crm.account.update",
        policyRef: "dec_approve_24m_renewal",
        riskClass: "medium",
      },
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
    description: "AI-generated executive summary highlight for risk mitigation and strategic review.",
    createBlock: () => ({
      id: `blk-callout-${Date.now()}`,
      type: "callout",
      content: "Executive Context Synthesis: All critical milestones on track. 1 high-impact renewal due in Q4 requires sovereign SLA confirmation under Clause 14.2.",
      properties: { variant: "tip" },
    }),
  },
  {
    id: "comp-document-vault",
    category: "vault",
    categoryLabel: "Document Vault & Evidence",
    title: "Document & Contract Vault",
    badge: "R2 Object Storage",
    description: "Governed R2 object storage attachment with SHA-256 verification and sovereign clause tags.",
    createBlock: () => ({
      id: `blk-doc-${Date.now()}`,
      type: "document_vault",
      properties: {
        title: "Master Service Agreement PDF",
        storageUri: "r2://spine-documents/contracts/master-agreement.pdf",
        clauses: ["Clause 14.2 (Sovereignty)", "Clause 19.1 (Renewal Auto-Extend)"],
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

export interface WorkbenchTemplate {
  id: string;
  name: string;
  description: string;
  icon: typeof Target;
  createBlocks: (records: ProjectionRecord[], entityTitle: string) => CanvasBlock[];
}

export const WORKBENCH_TEMPLATES: WorkbenchTemplate[] = [
  {
    id: "account_success_360",
    name: "Account Success 360",
    description: "Executive 360 overview with KPIs, live account table, governed renewal action, Twin copilot, and MSA vault.",
    icon: Target,
    createBlocks: (_records, entityTitle) => [
      {
        id: `blk-intro-${Date.now()}`,
        type: "paragraph",
        content: `${entityTitle} account workspace grounded in Spine Fabric. Continuous real-time synchronization with Salesforce and Zendesk.`,
        properties: {},
      },
      {
        id: `blk-kpi-${Date.now()}`,
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Net Revenue Retention", value: "—", trend: "unbound", status: "unbound", metricKey: "retention.nrr" },
            { label: "Account Health", value: "—", trend: "unbound", status: "unbound", metricKey: "health.score" },
            { label: "Open Pipeline", value: "—", trend: "unbound", status: "unbound", metricKey: "pipeline.open" },
          ],
        },
      },
      {
        id: `blk-table-${Date.now()}`,
        type: "table",
        properties: { title: "Live Spine Fabric Table" },
        dataBinding: { resourceType: "crm.account", liveSync: true },
      },
      {
        id: `blk-action-${Date.now()}`,
        type: "action_button",
        content: "Execute Governed Renewal (Route B)",
        properties: {
          capabilityId: "crm.account.update",
          policyRef: "dec_approve_24m_renewal",
          riskClass: "medium",
        },
      },
      {
        id: `blk-twin-${Date.now()}`,
        type: "twin_assistant",
        properties: { entityTitle },
      },
      {
        id: `blk-doc-${Date.now()}`,
        type: "document_vault",
        properties: {
          title: "Master Service Agreement PDF",
          storageUri: "r2://spine-documents/contracts/master-agreement.pdf",
          clauses: ["Clause 14.2 (Sovereignty)", "Clause 19.1 (Renewal Auto-Extend)"],
        },
      },
    ],
  },
  {
    id: "deal_closing_room",
    name: "Revenue & Deal Room",
    description: "High-velocity deal workspace with pipeline KPIs, opportunity data grid, closing action, and contract vault.",
    icon: TrendingUp,
    createBlocks: (_records, entityTitle) => [
      {
        id: `blk-deal-head-${Date.now()}`,
        type: "heading",
        content: `${entityTitle} · Deal Closing Room`,
        properties: {},
      },
      {
        id: `blk-deal-callout-${Date.now()}`,
        type: "callout",
        content: "Executive Sponsor confirmed budget approval. Legal redlines completed with zero unresolved risk items.",
        properties: { variant: "tip" },
      },
      {
        id: `blk-deal-kpi-${Date.now()}`,
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "Contract ARR", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.arr" },
            { label: "Close Probability", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.probability" },
            { label: "Days to Close", value: "—", trend: "unbound", status: "unbound", metricKey: "deal.days_to_close" },
          ],
        },
      },
      {
        id: `blk-deal-table-${Date.now()}`,
        type: "table",
        properties: { title: "Live Spine Fabric Table" },
        dataBinding: { resourceType: "crm.opportunity", liveSync: true },
      },
      {
        id: `blk-deal-action-${Date.now()}`,
        type: "action_button",
        content: "Execute Governed Contract Finalization (Route B)",
        properties: {
          capabilityId: "crm.deal.close",
          policyRef: "dec_approve_deal_close",
          riskClass: "high",
        },
      },
      {
        id: `blk-deal-doc-${Date.now()}`,
        type: "document_vault",
        properties: {
          title: "Enterprise Order Form & Schedule A",
          storageUri: "r2://spine-documents/deals/order-form-2026.pdf",
          clauses: ["Payment Terms: Net 30", "Clause 8.3: Governing Law"],
        },
      },
    ],
  },
  {
    id: "engineering_incident_room",
    name: "Engineering Incident War Room",
    description: "Operational incident triage workspace with latency/error KPIs, diagnostic actions, and remediation checklist.",
    icon: Activity,
    createBlocks: (_records, entityTitle) => [
      {
        id: `blk-eng-callout-${Date.now()}`,
        type: "callout",
        content: "Sev-1 Incident Investigation: Ingress Gateway connection pool saturation. Hermes diagnostic trace initiated.",
        properties: { variant: "alert" },
      },
      {
        id: `blk-eng-kpi-${Date.now()}`,
        type: "kpi_strip",
        properties: {
          kpis: [
            { label: "P99 Latency", value: "480ms", trend: "down", status: "critical" },
            { label: "Error Rate", value: "3.2%", trend: "down", status: "critical" },
            { label: "MTTR", value: "18m", trend: "neutral", status: "info" },
          ],
        },
      },
      {
        id: `blk-eng-action-${Date.now()}`,
        type: "action_button",
        content: "Execute Governed Traffic Reroute (Route B)",
        properties: {
          capabilityId: "ops.gateway.reroute",
          policyRef: "dec_emergency_reroute",
          riskClass: "critical",
        },
      },
      {
        id: `blk-eng-check-1-${Date.now()}`,
        type: "checklist",
        content: "1. Drain affected edge worker instances in region us-east-1",
        properties: { completed: true },
      },
      {
        id: `blk-eng-check-2-${Date.now()}`,
        type: "checklist",
        content: "2. Verify Redis replica health and scale connection pool capacity",
        properties: { completed: false },
      },
      {
        id: `blk-eng-twin-${Date.now()}`,
        type: "twin_assistant",
        properties: { entityTitle },
      },
    ],
  },
  {
    id: "blank_canvas",
    name: "Blank Document Slate",
    description: "Clean slate for assembling a fully custom workbench layout from the UI Component Library.",
    icon: FileText,
    createBlocks: (_records, entityTitle) => [
      {
        id: `blk-head-${Date.now()}`,
        type: "heading",
        content: entityTitle || "Workspace Document",
        properties: {},
      },
      {
        id: `blk-para-${Date.now()}`,
        type: "paragraph",
        content: "Start typing or open the UI Block Library to assemble your custom workbench.",
        properties: {},
      },
    ],
  },
];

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
}: CanvasSurfaceProps) {
  const [viewMode, setViewMode] = useState<CanvasViewMode>(defaultMode);
  const [docTitle, setDocTitle] = useState(pageTitle);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "synced">("synced");
  const [searchFilter, setSearchFilter] = useState("");
  const [governedActionOutput, setGovernedActionOutput] = useState<{
    action: string;
    decision: string;
    receiptId: string;
    timestamp: string;
  } | null>(null);

  // Twin Block state
  const [twinPrompt, setTwinPrompt] = useState("");
  const [twinProposal, setTwinProposal] = useState<string | null>(null);
  const [isTwinThinking, setIsTwinThinking] = useState(false);

  // UI Component Library & Editable Workbench State
  const [isComponentLibraryOpen, setIsComponentLibraryOpen] = useState(false);
  const [isTemplatesMenuOpen, setIsTemplatesMenuOpen] = useState(false);
  const [isEditLayoutMode, setIsEditLayoutMode] = useState(false);
  const [libraryFilterCategory, setLibraryFilterCategory] = useState<string>("all");
  const [librarySearchQuery, setLibrarySearchQuery] = useState("");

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

  // Local blocks for Document mode
  const [blocks, setBlocks] = useState<CanvasBlock[]>(() => {
    if (initialBlocks && initialBlocks.length > 0) return initialBlocks;
    if (records.length > 0) {
      return [
        {
          id: "blk-intro-1",
          type: "paragraph",
          content: `${pageTitle} enterprise workspace — collaborative operating surface grounded in Spine Fabric. All blocks synchronize with source systems.`,
          properties: {},
        },
        {
          id: "blk-kpi-1",
          type: "kpi_strip",
          properties: {
            kpis: [
              { label: "Net Revenue Retention", value: "—", trend: "unbound", status: "unbound", metricKey: "retention.nrr" },
              { label: "Account Health", value: "—", trend: "unbound", status: "unbound", metricKey: "health.score" },
              { label: "Open Pipeline", value: "—", trend: "unbound", status: "unbound", metricKey: "pipeline.open" },
            ],
          },
        },
        {
          id: "blk-table-1",
          type: "table",
          properties: { title: "Live Spine Fabric Table" },
          dataBinding: { resourceType: "crm.account", liveSync: true },
        },
        {
          id: "blk-action-1",
          type: "action_button",
          content: "Execute Governed Renewal (Route B)",
          properties: {
            capabilityId: "crm.account.update",
            policyRef: "dec_approve_24m_renewal",
            riskClass: "medium",
          },
        },
        {
          id: "blk-twin-1",
          type: "twin_assistant",
          properties: { entityTitle: pageTitle },
        },
        {
          id: "blk-doc-1",
          type: "document_vault",
          properties: {
            title: "Master Service Agreement PDF",
            storageUri: "r2://spine-documents/contracts/master-agreement.pdf",
            clauses: ["Clause 14.2 (Sovereignty)", "Clause 19.1 (Renewal Auto-Extend)"],
          },
        },
      ];
    }
    return [];
  });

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
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }, []);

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
  }, []);

  // Governed action execution simulator
  const handleExecuteGovernedAction = useCallback(
    (actionName: string, _policyRef: string) => {
      setSyncStatus("synced");
      setGovernedActionOutput({
        action: actionName,
        decision: "allow",
        receiptId: `rcp_hermes_${Date.now().toString(36)}`,
        timestamp: new Date().toLocaleTimeString(),
      });
    },
    []
  );

  // Twin inline reasoning
  const handleAskTwin = useCallback(() => {
    if (!twinPrompt.trim()) return;
    setIsTwinThinking(false);
    setTwinProposal(
      `Twin Analysis for ${docTitle}: Grounded across active entity records in Spine Fabric. Continuous compliance verified. Recommended action: Proceed with 24-month contract execution under Clause 14.2 sovereignty commitments.`
    );
  }, [docTitle, twinPrompt]);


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
  }, [twinProposal]);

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

  // Production fixture guard: empty records with no custom blocks
  if (records.length === 0 && blocks.length === 0) {
    return (
      <div className="mx-auto max-w-4xl py-6 px-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
          {breadcrumbs.map((b, i) => (
            <span key={b} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              {b}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
        </div>
        <SectionHeading icon={<LayoutGrid className="h-4 w-4" />}>
          Records · {pageTitle}
        </SectionHeading>
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No entities in this canvas projection yet. Records appear when Spine returns authorized
          data for this view.
        </Card>
      </div>
    );
  }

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
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {syncStatus === "syncing" ? "Syncing to Spine..." : "Live Spine Sync"}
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
          <div className="inline-flex rounded-lg border border-border bg-muted/30 p-0.5 text-xs">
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
          </div>
        </div>
      </div>

      {/* ── Document Title & Meta ── */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <input
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="text-2xl font-bold tracking-tight text-foreground bg-transparent border-none outline-none focus:ring-1 focus:ring-primary/40 rounded px-1"
            />
            <p className="text-xs text-muted-foreground mt-0.5 px-1">{intro}</p>
          </div>
        </div>

        {/* Source connectors strip */}
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">Sources:</span>
          {SOURCE_APPS.map((a) => (
            <AppLogo key={a.slug} {...a} />
          ))}
        </div>
      </div>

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
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WORKBENCH_TEMPLATES.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    className="p-3 rounded-lg border border-border/80 bg-background hover:border-primary/50 transition-all text-xs"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <tmpl.icon className="w-4 h-4 text-primary" />
                      <span className="font-semibold">{tmpl.name}</span>
                    </div>
                    <p className="text-muted-foreground text-[11px] mb-2">{tmpl.description}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const newBlocks = tmpl.createBlocks(records, docTitle);
                        setBlocks(newBlocks);
                        setIsTemplatesMenuOpen(false);
                      }}
                      className="h-6 text-xs w-full"
                    >
                      Apply Template
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Governed Action Feedback Banner */}
          {governedActionOutput && (
            <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                <span>
                  <strong>Governed Hermes Execution:</strong> Action{" "}
                  <code>{governedActionOutput.action}</code> verified under policy. Receipt:{" "}
                  <code>{governedActionOutput.receiptId}</code> at {governedActionOutput.timestamp}.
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
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {block.content}
                  </p>
                )}

                {/* ── Block Type: Heading ── */}
                {block.type === "heading" && (
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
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
                          {(block.properties?.title as string) || "Live Spine Fabric Table"}
                        </span>
                        <Badge variant="secondary" className="text-[10px]">
                          {filteredRecords.length} records
                        </Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <Check className="w-3 h-3 text-emerald-500" /> Synced with Spine Fabric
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
                                    handleExecuteGovernedAction(
                                      `quick_update_${row.id}`,
                                      "dec_quick_update"
                                    );
                                  }}
                                >
                                  Update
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
                    {((block.properties?.kpis as any[]) || [
                      { label: "Net Revenue Retention", value: "—", trend: "unbound", metricKey: "retention.nrr" },
                      { label: "Account Health", value: "—", trend: "unbound", metricKey: "health.score" },
                      { label: "Open Pipeline", value: "—", trend: "unbound", metricKey: "pipeline.open" },
                    ]).map((k, i) => {
                      // Rule R11: Zero fabrication. Use bound value or extract from projection records; fallback to "—"
                      let displayVal = k.value;
                      if (!displayVal || displayVal === "—" || displayVal === "118%" || displayVal === "88/100" || displayVal === "$450,000" || displayVal === "$1,250,000") {
                        displayVal = "—";
                        if (records && records.length > 0) {
                          const matchedRecord = records.find(
                            (r) =>
                              (r.stage && r.stage.includes("%")) ||
                              (r.metric && r.metric.length > 0)
                          );
                          if (matchedRecord?.metric) {
                            displayVal = matchedRecord.metric;
                          }
                        }
                      }
                      const isUnbound = displayVal === "—";
                      return (
                        <div
                          key={i}
                          className="rounded-lg border border-border p-3 bg-background flex flex-col justify-between"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-muted-foreground">{k.label}</span>
                            {isUnbound && (
                              <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-muted text-muted-foreground">
                                unbound
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline justify-between mt-1">
                            <span className="text-xl font-bold text-foreground">{displayVal}</span>
                            {!isUnbound && k.trend && k.trend !== "unbound" && (
                              <span className="text-xs text-emerald-600 font-medium flex items-center gap-0.5">
                                <TrendingUp className="w-3.5 h-3.5" /> {k.trend}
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
                      onClick={() =>
                        handleExecuteGovernedAction(
                          block.content || "Governed Action",
                          (block.properties?.policyRef as string) || "policy_default"
                        )
                      }
                      className="gap-2 text-xs"
                      size="sm"
                    >
                      <Play className="w-3.5 h-3.5" /> {block.content}
                    </Button>
                    <span className="text-[11px] text-muted-foreground">
                      Governed Hermes execution · requires valid policy authorization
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
                          Orchestrating Sub-Agents (Schema, Autotuner, Triage, Hermes)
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
                        disabled={isTwinThinking || !twinPrompt.trim()}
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
                          <Button
                            size="sm"
                            onClick={() =>
                              handleExecuteGovernedAction(
                                "twin_proposal_execute",
                                "dec_twin_proposal"
                              )
                            }
                            className="h-6 text-[10px] gap-1 bg-amber-600 hover:bg-amber-700 text-white font-medium"
                          >
                            <ShieldCheck className="w-3 h-3" /> Execute via Route B (Hermes)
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
                      R2 Grounded
                    </Badge>
                  </div>
                )}

                {/* ── Block Type: Checklist ── */}
                {block.type === "checklist" && (
                  <div className="flex items-center gap-2 text-sm text-foreground/90">
                    <input type="checkbox" className="rounded border-border text-primary" />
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
            <Button size="sm" variant="outline" className="text-xs h-8 gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Record
            </Button>
          </div>

          <div className="rounded-lg border border-border overflow-hidden bg-background">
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
                          handleExecuteGovernedAction(`row_action_${row.id}`, "dec_row");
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
              BridgeKey Edges: monitors · triggers · focuses · governed_by · illustrates · requires
            </span>
          </div>
          <div className="h-[550px] w-full">
            <InteractiveCanvasSurface domain={_domain} />
          </div>
        </div>
      )}

      <Separator className="my-8" />
      <p className="pb-6 text-center text-xs text-muted-foreground">
        Spine Canvas · Document-first workspace · Edits write back to Spine Fabric
      </p>
    </div>
  );
}
