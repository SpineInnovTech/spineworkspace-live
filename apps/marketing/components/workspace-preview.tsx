"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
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

const VIEWS = [
  { id: "workbench", label: "Workbench", icon: LayoutDashboard },
  { id: "table", label: "Table", icon: Table2 },
  { id: "canvas", label: "Canvas", icon: NotebookPen },
  { id: "documents", label: "Documents", icon: FileText },
  { id: "graph", label: "Graph", icon: Network },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "automations", label: "Automations", icon: Workflow },
  { id: "twin", label: "Twin", icon: Bot },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

const CONTEXT_ITEMS = [
  { title: "Account updates", detail: "Latest activity and key changes", icon: Sparkles },
  { title: "Support history", detail: "Open and resolved requests", icon: FileText },
  { title: "Meeting notes", detail: "Recent decisions and action items", icon: CheckCircle2 },
] as const;

function WorkbenchView() {
  return (
    <div className="ws-preview-work">
      <div className="ws-preview-work-head">
        <strong>Work in context</strong>
        <span>Evidence · freshness · owner</span>
      </div>
      {CONTEXT_ITEMS.map((row) => {
        const Icon = row.icon;
        return (
          <div className="ws-preview-work-row" key={row.title}>
            <span className="ws-preview-row-icon"><Icon size={14} /></span>
            <div><strong>{row.title}</strong><span>{row.detail}</span></div>
            <span className="ws-preview-row-state">Source linked</span>
          </div>
        );
      })}
      <div className="ws-preview-twin-card ws-preview-twin-inline">
        <div className="ws-preview-twin-head">
          <span><Bot size={15} /></span>
          <div><strong>Spine Twin · Proposal</strong><small>Prepared from permitted account context</small></div>
        </div>
        <p>Prepare an account follow-up with the support history and recent decisions attached for review.</p>
        <div className="ws-preview-review"><ShieldCheck size={14} /> Human review · awaiting approval</div>
      </div>
    </div>
  );
}

function CanvasView() {
  return (
    <div className="ws-preview-mode ws-preview-canvas">
      <article><span>Goal</span><strong>Prepare the next step</strong></article>
      <article><span>Context</span><strong>Customer review</strong></article>
      <article><span>Evidence</span><strong>Three linked sources</strong></article>
      <article><span>Decision</span><strong>Awaiting review</strong></article>
    </div>
  );
}

function TableView() {
  return (
    <div className="ws-preview-mode ws-preview-table">
      <div className="ws-preview-table-row ws-preview-table-head"><span>Context</span><span>Source</span><span>State</span></div>
      {CONTEXT_ITEMS.map((item, index) => (
        <div className="ws-preview-table-row" key={item.title}>
          <strong>{item.title}</strong><span>Source {index + 1}</span><span>Available</span>
        </div>
      ))}
    </div>
  );
}

function GraphView() {
  return (
    <div className="ws-preview-mode ws-preview-graph">
      <div className="ws-preview-graph-core">Customer review</div>
      <span className="ws-preview-node ws-preview-node-1">Account updates</span>
      <span className="ws-preview-node ws-preview-node-2">Support history</span>
      <span className="ws-preview-node ws-preview-node-3">Meeting notes</span>
      <span className="ws-preview-node ws-preview-node-4">Next step</span>
    </div>
  );
}

function TwinView() {
  return (
    <div className="ws-preview-mode ws-preview-twin-mode">
      <div className="ws-preview-twin-message">
        <span><Bot size={15} /></span>
        <p>I brought the linked context together for your review.</p>
      </div>
      <div className="ws-preview-twin-sources">
        {CONTEXT_ITEMS.map((item) => <span key={item.title}>{item.title}</span>)}
      </div>
      <div className="ws-preview-review"><ShieldCheck size={14} /> A proposed next step still needs review</div>
    </div>
  );
}

function DocumentsView() {
  return (
    <div className="ws-preview-mode ws-preview-documents">
      {CONTEXT_ITEMS.map((item) => (
        <article key={item.title}><FileText size={17} /><strong>{item.title}</strong><span>Linked to current work</span></article>
      ))}
    </div>
  );
}

function AutomationsView() {
  return (
    <div className="ws-preview-mode ws-preview-automation">
      {['Signal', 'Prepare', 'Review', 'Act', 'Observe'].map((step, index) => (
        <div key={step}><span>{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong></div>
      ))}
    </div>
  );
}

function AnalyticsView() {
  return (
    <div className="ws-preview-mode ws-preview-analytics">
      <div className="ws-preview-chart">
        {[42, 66, 54, 78, 62].map((height, index) => (
          <span style={{ height: `${height}%` }} key={index} />
        ))}
      </div>
      <div className="ws-preview-analytics-note">
        <BarChart3 size={18} />
        <div><strong>Context before numbers</strong><span>Metrics keep their source and scope.</span></div>
      </div>
    </div>
  );
}

function ActiveView({ view }: { view: ViewId }) {
  switch (view) {
    case "canvas": return <CanvasView />;
    case "table": return <TableView />;
    case "graph": return <GraphView />;
    case "twin": return <TwinView />;
    case "documents": return <DocumentsView />;
    case "automations": return <AutomationsView />;
    case "analytics": return <AnalyticsView />;
    default: return <WorkbenchView />;
  }
}

export function WorkspacePreview() {
  const [activeView, setActiveView] = useState<ViewId>("workbench");
  const previewId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number;
    switch (event.key) {
      case "ArrowRight": nextIndex = (index + 1) % VIEWS.length; break;
      case "ArrowLeft": nextIndex = (index - 1 + VIEWS.length) % VIEWS.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = VIEWS.length - 1; break;
      default: return;
    }

    event.preventDefault();
    setActiveView(VIEWS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="ws-workspace-preview">
      <div className="ws-workspace-preview-top">
        <div className="ws-preview-window-dots" aria-hidden="true"><span /><span /><span /></div>
        <span>Spine Workspace · Shared Workbench</span>
        <span className="ws-preview-label">Illustrative interface · no live data</span>
      </div>

      <div className="ws-preview-view-tabs" role="tablist" aria-label="Workbench views">
        {VIEWS.map((view, index) => {
          const Icon = view.icon;
          return (
            <button
              type="button"
              role="tab"
              id={`${previewId}-${view.id}`}
              aria-controls={`${previewId}-panel`}
              aria-selected={activeView === view.id}
              tabIndex={activeView === view.id ? 0 : -1}
              className={activeView === view.id ? "is-active" : ""}
              onClick={() => setActiveView(view.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              ref={(element) => { tabRefs.current[index] = element; }}
              key={view.id}
            >
              <Icon size={12} /> {view.label}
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
              <span className="ws-preview-my-work-title">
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

        <section
          className="ws-preview-main"
          role="tabpanel"
          id={`${previewId}-panel`}
          aria-labelledby={`${previewId}-${activeView}`}
          tabIndex={0}
        >
          <div className="ws-preview-search"><Search size={13} /> Find a work view</div>
          <header className="ws-preview-context">
            <div><span>Account Success · Role-aware view</span><h3>Customer review</h3></div>
            <span className="ws-preview-scope">Same scoped context</span>
          </header>
          <div className="ws-preview-pulse">
            <div><span>Goal</span><strong>Prepare next step</strong></div>
            <div><span>Evidence</span><strong>Linked sources</strong></div>
            <div><span>Control</span><strong>Awaiting review</strong></div>
          </div>
          <ActiveView view={activeView} />
        </section>
      </div>
    </div>
  );
}
