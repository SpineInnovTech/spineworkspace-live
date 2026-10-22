"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleUserRound,
  FileText,
  History,
  Home,
  LayoutDashboard,
  MessagesSquare,
  Network,
  NotebookPen,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  UserRound,
  Users,
  Workflow,
} from "lucide-react";
import {
  solutionDomainViewLabels,
  type SolutionDomain,
} from "@/lib/solution-domain-views";

export type { SolutionDomain };

/**
 * Shared, domain-aware Workbench preview for the five Solutions pages and the
 * /demo walkthrough.
 *
 * It is built from the same homepage Workbench preview shape (fixed Sidebar
 * IA v3 — My Work active, My Twin a full destination — and the eight fixed
 * modes). The domain-specific part is the VIEW LIST and the content shape,
 * taken from the repo descriptors:
 *   - 4 catalog domains read their shared/existing Workbook views at build
 *     time from `@spineworkspace/workbench-config`
 *     (`workbookViewsForProjection` over `WORKBOOK_DOMAIN_PROJECTIONS`):
 *       account-success → customer_success, sales → sales,
 *       finance → finance, operations → operations.
 *   - Technical Account Success is NOT a Workbook catalog domain. Its views
 *     come from `apps/web/components/l1/technical-account-success` (tac-views)
 *     and `domain-route-manifest.ts` LEGACY_DOMAIN_ROUTES; because apps/web
 *     must not be imported from apps/marketing, the four labels are inlined
 *     here and cited in the batch-3 evidence.
 *
 * Only `shared`/`existing` views are shown — never `proposed`/`planned`/
 * `blocked`. Labels and order are exactly as the source lists them.
 *
 * Content is ABSTRACT: the content area mirrors each view's L1 shape (a
 * neutral KPI strip and a column-header record table, per the repo's
 * zero-fixture `domain-view-presets.ts` canon) with placeholder rows only.
 * No L1 fixture data is copied — no company names, people, numbers or
 * metrics. Every preview is labelled "Illustrative view".
 */

/** Fixed Sidebar IA v3 — nine common destinations (My Work active here). */
const PRIMARY_NAV = [
  { label: "Home", icon: Home },
  { label: "Recents", icon: History },
  { label: "Personal", icon: UserRound },
  { label: "Communications", icon: MessagesSquare },
] as const;

const SECONDARY_NAV = [
  { label: "My Twin", icon: Sparkles },
  { label: "Platform", icon: Network },
  { label: "Admin", icon: ShieldCheck },
] as const;

/** The eight fixed Workbench modes. */
const MODES = [
  { id: "workbench", label: "Workbench", icon: LayoutDashboard },
  { id: "table", label: "Table", icon: Table2 },
  { id: "canvas", label: "Canvas", icon: NotebookPen },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "graph", label: "Graph", icon: Network },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "automations", label: "Automations", icon: Workflow },
  { id: "twin", label: "Twin", icon: Bot },
] as const;

type ModeId = (typeof MODES)[number]["id"];

type DomainShape = {
  /** Role-aware context label shown above the view. */
  roleContext: string;
  /** Neutral KPI labels (values are placeholders — never fabricated). */
  kpis: readonly string[];
  /** Column headers mirroring the domain's L1 record table shape. */
  columns: readonly string[];
};

/**
 * Abstract L1 shape per domain, derived from the neutral column/KPI templates
 * in `apps/web/components/l1/shared/domain-view-presets.ts` (zero-fixture
 * canon). Labels are generic field headers, not data.
 */
const DOMAIN_SHAPE: Record<SolutionDomain, DomainShape> = {
  "account-success": {
    roleContext: "Account Success · Role-aware view",
    kpis: ["Accounts in view", "Needs review", "Attention signals", "Readiness"],
    columns: ["Account", "Status", "Owner", "Next review"],
  },
  "technical-account-success": {
    roleContext: "Technical Account Success · Role-aware view",
    kpis: ["Accounts in view", "Open incidents", "Adoption blockers", "Health band"],
    columns: ["Account", "Integration health", "Owner", "Escalation state"],
  },
  sales: {
    roleContext: "Sales · Role-aware view",
    kpis: ["Active pipeline", "Open deals", "Attention signals", "Readiness"],
    columns: ["Opportunity", "Stage", "Owner", "Close date"],
  },
  finance: {
    roleContext: "Finance · Role-aware view",
    kpis: ["Items in view", "Awaiting approval", "Attention signals", "Reconciliation"],
    columns: ["Record", "Status", "Approver", "Value date"],
  },
  operations: {
    roleContext: "Operations · Role-aware view",
    kpis: ["Work in view", "Needs review", "Dependencies", "Readiness"],
    columns: ["Work item", "Status", "Owner", "Due"],
  },
};

function KpiStrip({ kpis }: { kpis: readonly string[] }) {
  return (
    <div className="ws-preview-kpis" aria-hidden="true">
      {kpis.map((label) => (
        <div key={label}>
          <span>{label}</span>
          <strong>&mdash;</strong>
        </div>
      ))}
    </div>
  );
}

function RecordTable({ columns }: { columns: readonly string[] }) {
  // Three abstract placeholder rows — no fixture data, just shape.
  const rows = [0, 1, 2];
  return (
    <div className="ws-preview-cols" role="table" aria-label="Illustrative record shape">
      <div className="ws-preview-cols-head" role="row">
        {columns.map((col) => (
          <span role="columnheader" key={col}>
            {col}
          </span>
        ))}
      </div>
      {rows.map((row) => (
        <div className="ws-preview-cols-row" role="row" key={row}>
          {columns.map((col, index) => (
            <span role="cell" key={col}>
              <i className={`ws-preview-ghost ws-preview-ghost-${index % 3}`} />
            </span>
          ))}
        </div>
      ))}
      <p className="ws-preview-cols-empty">Records populate from permitted context.</p>
    </div>
  );
}

function ModeBody({
  mode,
  shape,
}: {
  mode: ModeId;
  shape: DomainShape;
}) {
  switch (mode) {
    case "table":
      return <RecordTable columns={shape.columns} />;
    case "canvas":
      return (
        <div className="ws-preview-mode ws-preview-canvas">
          <article><span>Goal</span><strong>Prepare the next step</strong></article>
          <article><span>Context</span><strong>Linked records</strong></article>
          <article><span>Evidence</span><strong>Source references</strong></article>
          <article><span>Decision</span><strong>Awaiting review</strong></article>
        </div>
      );
    case "documents":
      return (
        <div className="ws-preview-mode ws-preview-documents">
          {["Linked record", "Supporting evidence", "Decision note"].map((item) => (
            <article key={item}>
              <FileText size={17} />
              <strong>{item}</strong>
              <span>Linked to current work</span>
            </article>
          ))}
        </div>
      );
    case "graph":
      return (
        <div className="ws-preview-mode ws-preview-graph">
          <div className="ws-preview-graph-core">Current work</div>
          <span className="ws-preview-node ws-preview-node-1">Related record</span>
          <span className="ws-preview-node ws-preview-node-2">Evidence</span>
          <span className="ws-preview-node ws-preview-node-3">Commitment</span>
          <span className="ws-preview-node ws-preview-node-4">Next step</span>
        </div>
      );
    case "analytics":
      return (
        <div className="ws-preview-mode ws-preview-analytics">
          <div className="ws-preview-chart">
            {[42, 66, 54, 78, 62].map((height, index) => (
              <span style={{ height: `${height}%` }} key={index} />
            ))}
          </div>
          <div className="ws-preview-analytics-note">
            <BarChart3 size={18} />
            <div>
              <strong>Context before numbers</strong>
              <span>Metrics keep their source and scope.</span>
            </div>
          </div>
        </div>
      );
    case "automations":
      return (
        <div className="ws-preview-mode ws-preview-automation">
          {["Signal", "Prepare", "Review", "Act", "Observe"].map((step, index) => (
            <div key={step}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{step}</strong>
            </div>
          ))}
        </div>
      );
    case "twin":
      return (
        <div className="ws-preview-mode ws-preview-twin-mode">
          <div className="ws-preview-twin-message">
            <span><Bot size={15} /></span>
            <p>I brought the permitted context together for your review.</p>
          </div>
          <div className="ws-preview-twin-sources">
            <span>Linked records</span>
            <span>Supporting evidence</span>
            <span>Open commitment</span>
          </div>
          <div className="ws-preview-review">
            <ShieldCheck size={14} /> A proposed next step still needs review
          </div>
        </div>
      );
    default:
      return (
        <>
          <KpiStrip kpis={shape.kpis} />
          <div className="ws-preview-twin-card ws-preview-twin-inline">
            <div className="ws-preview-twin-head">
              <span><Bot size={15} /></span>
              <div>
                <strong>Spine Twin · Proposal</strong>
                <small>Prepared from permitted context</small>
              </div>
            </div>
            <p>Prepare the next step with the linked records and evidence attached for review.</p>
            <div className="ws-preview-review">
              <ShieldCheck size={14} /> Human review · awaiting approval
            </div>
          </div>
        </>
      );
  }
}

export function SolutionWorkbenchPreview({ domain }: { domain: SolutionDomain }) {
  const [activeMode, setActiveMode] = useState<ModeId>("workbench");
  const previewId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shape = DOMAIN_SHAPE[domain];
  const viewLabels = solutionDomainViewLabels(domain);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight": nextIndex = (index + 1) % MODES.length; break;
      case "ArrowLeft": nextIndex = (index - 1 + MODES.length) % MODES.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = MODES.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActiveMode(MODES[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="ws-workspace-preview ws-solution-preview">
      <div className="ws-workspace-preview-top">
        <div className="ws-preview-window-dots" aria-hidden="true"><span /><span /><span /></div>
        <span>SpineWorkspace · Shared Workbench</span>
        <span className="ws-preview-label">Illustrative interface · no live data</span>
      </div>

      <div className="ws-preview-view-tabs" role="tablist" aria-label="Workbench modes">
        {MODES.map((mode, index) => {
          const Icon = mode.icon;
          return (
            <button
              type="button"
              role="tab"
              id={`${previewId}-${mode.id}`}
              aria-controls={`${previewId}-panel`}
              aria-selected={activeMode === mode.id}
              tabIndex={activeMode === mode.id ? 0 : -1}
              className={activeMode === mode.id ? "is-active" : ""}
              onClick={() => setActiveMode(mode.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              ref={(element) => { tabRefs.current[index] = element; }}
              key={mode.id}
            >
              <Icon size={12} /> {mode.label}
            </button>
          );
        })}
      </div>

      <div className="ws-workspace-preview-body">
        <aside className="ws-preview-sidebar" aria-label="Workspace navigation">
          <div className="ws-preview-brand-mark"><span /></div>
          <nav className="ws-preview-primary-nav">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return <span key={item.label}><Icon size={14} /> {item.label}</span>;
            })}
            <div className="ws-preview-my-work">
              <span className="ws-preview-my-work-title is-active">
                <BriefcaseBusiness size={14} /> My Work <ChevronDown size={13} />
              </span>
              <span><Users size={13} /> My Team</span>
              <span><Building2 size={13} /> Organization</span>
            </div>
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return <span key={item.label}><Icon size={14} /> {item.label}</span>;
            })}
          </nav>
          <span className="ws-preview-profile"><CircleUserRound size={14} /> Profile</span>
        </aside>

        {/* Domain view rail — the domain's real L1 view list, in order. */}
        <nav className="ws-preview-viewrail" aria-label={`${shape.roleContext} views`}>
          <span className="ws-preview-viewrail-title">Work views</span>
          {viewLabels.map((label, index) => (
            <span key={label} className={index === 1 ? "is-active" : ""}>
              {label}
            </span>
          ))}
        </nav>

        <section
          className="ws-preview-main"
          role="tabpanel"
          id={`${previewId}-panel`}
          aria-labelledby={`${previewId}-${activeMode}`}
          tabIndex={0}
        >
          <div className="ws-preview-search"><Search size={13} /> Find a work view</div>
          <header className="ws-preview-context">
            <div>
              <span>{shape.roleContext}</span>
              <h3>{viewLabels[1] ?? viewLabels[0] ?? "Work"}</h3>
            </div>
            <span className="ws-preview-scope">Same scoped context</span>
          </header>
          <ModeBody mode={activeMode} shape={shape} />
        </section>
      </div>
    </div>
  );
}
