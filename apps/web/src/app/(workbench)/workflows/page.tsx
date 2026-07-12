"use client";

import { useState } from "react";
import {
  Search,
  Plus,
  Play,
  Pause,
  Settings2,
  Trash2,
  Copy,
  ChevronRight,
  Zap,
  GitBranch,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Filter,
  MoreHorizontal,
  Workflow,
  Bot,
  Mail,
  Database,
  Calendar,
  MessageSquare,
  FileText,
  TrendingUp,
  Activity,
  RotateCcw,
  Eye,
  Wand2,
  ArrowRight,
  Layers,
  GripVertical,
} from "lucide-react";

/* ─── Types ─── */
type WorkflowStatus = "active" | "paused" | "draft" | "error";
type TabKey = "active" | "templates" | "drafts" | "history";

interface WorkflowItem {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  trigger: string;
  apps: string[];
  steps: number;
  lastRun: string | null;
  runsTotal: number;
  runsSuccess: number;
  aiAssisted: boolean;
  category: string;
  runsHistory?: RunRecord[];
}

interface RunRecord {
  id: string;
  startedAt: string;
  status: "success" | "failed" | "warning";
  duration: string;
  message: string;
}

/* ─── Mock Data ─── */
const activeWorkflows: WorkflowItem[] = [
  {
    id: "wf-1",
    name: "Lead Nurture Sequence",
    description: "Auto-enroll new CRM leads into a 3-touch email cadence. Pause on reply.",
    status: "active",
    trigger: "New CRM Lead",
    apps: ["crm", "email", "slack"],
    steps: 5,
    lastRun: "2 min ago",
    runsTotal: 1240,
    runsSuccess: 1183,
    aiAssisted: true,
    category: "Sales",
  },
  {
    id: "wf-2",
    name: "Support Ticket Router",
    description: "Classify incoming tickets by sentiment and route to the right team.",
    status: "active",
    trigger: "New Zendesk Ticket",
    apps: ["zendesk", "slack", "crm"],
    steps: 4,
    lastRun: "12 min ago",
    runsTotal: 856,
    runsSuccess: 856,
    aiAssisted: true,
    category: "Support",
  },
  {
    id: "wf-3",
    name: "Deal Stage Updater",
    description: "Sync deal stage from CRM to revenue forecast when probability changes.",
    status: "active",
    trigger: "Deal Stage Change",
    apps: ["crm", "database"],
    steps: 3,
    lastRun: "1 hr ago",
    runsTotal: 342,
    runsSuccess: 338,
    aiAssisted: false,
    category: "Sales",
  },
  {
    id: "wf-4",
    name: "Content Calendar Sync",
    description: "Push approved Notion content to CMS and notify marketing Slack.",
    status: "paused",
    trigger: "Manual",
    apps: ["notion", "slack", "calendar"],
    steps: 6,
    lastRun: "3 days ago",
    runsTotal: 89,
    runsSuccess: 87,
    aiAssisted: true,
    category: "Marketing",
  },
  {
    id: "wf-5",
    name: "Onboarding Milestone Tracker",
    description: "Check off onboarding tasks and alert CSM when a user stalls > 3 days.",
    status: "error",
    trigger: "Scheduled Daily",
    apps: ["database", "slack", "mail"],
    steps: 7,
    lastRun: "1 day ago",
    runsTotal: 210,
    runsSuccess: 198,
    aiAssisted: false,
    category: "CS",
  },
];

const templates: WorkflowItem[] = [
  {
    id: "tmpl-1",
    name: "Welcome Email Series",
    description: "A 5-email onboarding sequence for new sign-ups. Includes delay gates.",
    status: "active",
    trigger: "User Sign-up",
    apps: ["mail", "crm", "database"],
    steps: 8,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: true,
    category: "Marketing",
  },
  {
    id: "tmpl-2",
    name: "Slack Alert on High-Value Deal",
    description: "Notify #sales when a deal crosses $50K in value.",
    status: "active",
    trigger: "Deal Value Change",
    apps: ["crm", "slack"],
    steps: 3,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: false,
    category: "Sales",
  },
  {
    id: "tmpl-3",
    name: "Meeting Prep Brief",
    description: "Compile CRM notes + recent emails + support tickets before a calendar event.",
    status: "active",
    trigger: "Calendar Event Start",
    apps: ["calendar", "crm", "mail", "slack"],
    steps: 5,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: true,
    category: "Sales",
  },
  {
    id: "tmpl-4",
    name: "Churn Risk Escalation",
    description: "Auto-flag accounts with low health scores and create a retention ticket.",
    status: "active",
    trigger: "Health Score Drop",
    apps: ["database", "zendesk", "slack"],
    steps: 4,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: true,
    category: "CS",
  },
];

const drafts: WorkflowItem[] = [
  {
    id: "draft-1",
    name: "Invoice Follow-up Bot",
    description: "Send reminders 7, 14, and 30 days past due. Draft — needs payment trigger.",
    status: "draft",
    trigger: "—",
    apps: ["mail"],
    steps: 3,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: false,
    category: "Finance",
  },
  {
    id: "draft-2",
    name: "Product Release Note Publisher",
    description: "Convert PRs merged to main into a changelog draft and post to Slack.",
    status: "draft",
    trigger: "—",
    apps: ["slack"],
    steps: 4,
    lastRun: null,
    runsTotal: 0,
    runsSuccess: 0,
    aiAssisted: true,
    category: "Engineering",
  },
];

const historyRuns: RunRecord[] = [
  { id: "run-1", startedAt: "Today, 09:42 AM", status: "success", duration: "12s", message: "Lead Nurture Sequence — 3 leads enrolled" },
  { id: "run-2", startedAt: "Today, 09:30 AM", status: "success", duration: "8s", message: "Support Ticket Router — routed 2 tickets" },
  { id: "run-3", startedAt: "Today, 08:15 AM", status: "warning", duration: "45s", message: "Deal Stage Updater — 1 record skipped (missing field)" },
  { id: "run-4", startedAt: "Yesterday, 05:22 PM", status: "success", duration: "6s", message: "Onboarding Milestone Tracker — 5 alerts sent" },
  { id: "run-5", startedAt: "Yesterday, 04:00 PM", status: "failed", duration: "2m 14s", message: "Content Calendar Sync — CMS timeout" },
  { id: "run-6", startedAt: "Yesterday, 11:00 AM", status: "success", duration: "10s", message: "Lead Nurture Sequence — 7 leads enrolled" },
];

/* ─── Helpers ─── */
function appIcon(name: string) {
  switch (name) {
    case "crm": return <Database className="w-3.5 h-3.5" />;
    case "email": case "mail": return <Mail className="w-3.5 h-3.5" />;
    case "slack": return <MessageSquare className="w-3.5 h-3.5" />;
    case "zendesk": return <FileText className="w-3.5 h-3.5" />;
    case "database": return <Database className="w-3.5 h-3.5" />;
    case "calendar": return <Calendar className="w-3.5 h-3.5" />;
    case "notion": return <FileText className="w-3.5 h-3.5" />;
    default: return <Layers className="w-3.5 h-3.5" />;
  }
}

function appColor(name: string) {
  switch (name) {
    case "crm": return "bg-[#EFF6FF] text-[#2563EB]";
    case "email": case "mail": return "bg-[#FEF2F2] text-[#EF4444]";
    case "slack": return "bg-[#F5F3FF] text-[#7C3AED]";
    case "zendesk": return "bg-[#FFFBEB] text-[#F59E0B]";
    case "database": return "bg-[#F0FDF4] text-[#10B981]";
    case "calendar": return "bg-[#ECFDF5] text-[#059669]";
    case "notion": return "bg-[#F3F4F6] text-[#4B5563]";
    default: return "bg-[#F3F4F6] text-[#6B7280]";
  }
}

function statusBadge(status: WorkflowStatus) {
  switch (status) {
    case "active":
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#10B981] border border-[#A7F3D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
          Active
        </span>
      );
    case "paused":
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#F59E0B] border border-[#FEF3C7]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
          Paused
        </span>
      );
    case "draft":
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F3F4F6] text-[#6B7280] border border-[#E5E7EB]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#9CA3AF]" />
          Draft
        </span>
      );
    case "error":
      return (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#EF4444] border border-[#FECACA]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
          Error
        </span>
      );
  }
}

/* ─── Components ─── */

function AppChain({ apps }: { apps: string[] }) {
  return (
    <div className="flex items-center gap-1">
      {apps.map((app, i) => (
        <div key={app + i} className="flex items-center gap-1">
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded-md ${appColor(app)}`}
            title={app}
          >
            {appIcon(app)}
          </span>
          {i < apps.length - 1 && (
            <ArrowRight className="w-3 h-3 text-[#D1D5DB]" />
          )}
        </div>
      ))}
    </div>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
        enabled ? "bg-[#10B981]" : "bg-[#E5E7EB]"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${
          enabled ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function WorkflowCard({
  workflow,
  isTemplate,
  onToggle,
  onRun,
  onDuplicate,
  onDelete,
}: {
  workflow: WorkflowItem;
  isTemplate?: boolean;
  onToggle: () => void;
  onRun: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const successRate = workflow.runsTotal > 0
    ? Math.round((workflow.runsSuccess / workflow.runsTotal) * 100)
    : 0;

  return (
    <div className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150">
      {/* Top row: name + status + AI dot + actions */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
            <Workflow className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#1F2937]">{workflow.name}</h3>
              {workflow.aiAssisted && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]">
                  <Bot className="w-3 h-3" />
                  AI
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">{workflow.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {statusBadge(workflow.status)}
          {!isTemplate && workflow.status !== "draft" && (
            <Toggle enabled={workflow.status === "active"} onChange={onToggle} />
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-[13px] text-[#6B7280] leading-relaxed mb-4">{workflow.description}</p>

      {/* Meta row: trigger, apps, steps */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
          <Zap className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-medium text-[#374151]">{workflow.trigger}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
          <GitBranch className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span>{workflow.steps} steps</span>
        </div>
        {workflow.lastRun && (
          <div className="flex items-center gap-1.5 text-[12px] text-[#6B7280]">
            <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span>Last run {workflow.lastRun}</span>
          </div>
        )}
      </div>

      {/* App chain */}
      <div className="mb-4">
        <AppChain apps={workflow.apps} />
      </div>

      {/* Stats + Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-[#E5E7EB]">
        <div className="flex items-center gap-4">
          {workflow.runsTotal > 0 && (
            <>
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#9CA3AF]" />
                <span className="text-[12px] text-[#6B7280]">
                  <span className="font-medium text-[#374151]">{workflow.runsTotal}</span> runs
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {successRate >= 95 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                ) : successRate >= 80 ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-[#EF4444]" />
                )}
                <span className="text-[12px] text-[#6B7280]">
                  <span className={`font-medium ${successRate >= 95 ? "text-[#10B981]" : successRate >= 80 ? "text-[#F59E0B]" : "text-[#EF4444]"}`}>
                    {successRate}%
                  </span> success
                </span>
              </div>
            </>
          )}
          {isTemplate && (
            <span className="text-[12px] text-[#9CA3AF]">Template — ready to use</span>
          )}
          {workflow.status === "draft" && (
            <span className="text-[12px] text-[#9CA3AF]">Draft — needs configuration</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isTemplate && workflow.status !== "draft" && (
            <button
              onClick={onRun}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Run
            </button>
          )}
          {isTemplate && (
            <button
              onClick={onDuplicate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Use Template
            </button>
          )}
          {workflow.status === "draft" && (
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors">
              <Settings2 className="w-3.5 h-3.5" />
              Configure
            </button>
          )}
          <button
            onClick={onDuplicate}
            className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors"
            title="Duplicate"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 rounded-md hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function HistoryRow({ run }: { run: RunRecord }) {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#F9FAFB] transition-colors">
      <div className="w-8 flex justify-center">
        {run.status === "success" ? (
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
        ) : run.status === "failed" ? (
          <XCircle className="w-4 h-4 text-[#EF4444]" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-[#1F2937] truncate">{run.message}</p>
        <p className="text-[12px] text-[#9CA3AF] mt-0.5">{run.startedAt}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[12px] text-[#6B7280]">{run.duration}</span>
        <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
          <Eye className="w-4 h-4" />
        </button>
        <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ─── Main Page ─── */
export default function WorkflowsPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [workflows, setWorkflows] = useState<WorkflowItem[]>(activeWorkflows);
  const [templatesState, setTemplatesState] = useState<WorkflowItem[]>(templates);
  const [draftsState, setDraftsState] = useState<WorkflowItem[]>(drafts);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const categories = ["All", "Sales", "Marketing", "Support", "CS", "Finance", "Engineering"];

  const filteredWorkflows = workflows.filter((w) => {
    if (categoryFilter !== "All" && w.category !== categoryFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      w.name.toLowerCase().includes(q) ||
      w.description.toLowerCase().includes(q) ||
      w.trigger.toLowerCase().includes(q)
    );
  });

  const filteredTemplates = templatesState.filter((w) => {
    if (categoryFilter !== "All" && w.category !== categoryFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return w.name.toLowerCase().includes(q) || w.description.toLowerCase().includes(q);
  });

  const filteredDrafts = draftsState.filter((w) => {
    if (categoryFilter !== "All" && w.category !== categoryFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return w.name.toLowerCase().includes(q) || w.description.toLowerCase().includes(q);
  });

  const totalActive = workflows.filter((w) => w.status === "active").length;
  const totalPaused = workflows.filter((w) => w.status === "paused").length;
  const totalRuns = workflows.reduce((sum, w) => sum + w.runsTotal, 0);
  const avgSuccess = totalRuns > 0
    ? Math.round(
        (workflows.reduce((sum, w) => sum + w.runsSuccess, 0) / totalRuns) * 100
      )
    : 0;
  const aiCount = workflows.filter((w) => w.aiAssisted).length + templatesState.filter((w) => w.aiAssisted).length;

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  }

  function toggleWorkflow(id: string) {
    setWorkflows((prev) =>
      prev.map((w) =>
        w.id === id
          ? { ...w, status: w.status === "active" ? "paused" : "active" as WorkflowStatus }
          : w
      )
    );
  }

  function runWorkflow(id: string) {
    const w = workflows.find((x) => x.id === id);
    if (w) showToast(`Running "${w.name}"...`);
  }

  function duplicateWorkflow(id: string, source: "workflows" | "templates" | "drafts") {
    const pool = source === "workflows" ? workflows : source === "templates" ? templatesState : draftsState;
    const w = pool.find((x) => x.id === id);
    if (!w) return;
    const copy: WorkflowItem = {
      ...w,
      id: `${w.id}-copy-${Date.now()}`,
      name: `${w.name} (Copy)`,
      status: "draft",
      lastRun: null,
      runsTotal: 0,
      runsSuccess: 0,
    };
    if (source === "workflows" || source === "templates") {
      setDraftsState((prev) => [copy, ...prev]);
      showToast(`Duplicated "${w.name}" to Drafts`);
    } else {
      setDraftsState((prev) => [copy, ...prev]);
      showToast(`Duplicated "${w.name}"`);
    }
  }

  function deleteWorkflow(id: string, source: "workflows" | "templates" | "drafts") {
    if (source === "workflows") setWorkflows((prev) => prev.filter((w) => w.id !== id));
    else if (source === "templates") setTemplatesState((prev) => prev.filter((w) => w.id !== id));
    else setDraftsState((prev) => prev.filter((w) => w.id !== id));
    showToast("Workflow deleted");
  }

  const tabItems: { key: TabKey; label: string; count: number }[] = [
    { key: "active", label: "Active", count: workflows.length },
    { key: "templates", label: "Templates", count: templatesState.length },
    { key: "drafts", label: "Drafts", count: draftsState.length },
    { key: "history", label: "History", count: historyRuns.length },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-[#1F2937] text-white text-[13px] font-medium px-4 py-2.5 rounded-lg shadow-[0_10px_40px_rgba(0,0,0,0.12)] animate-in fade-in slide-in-from-right-4 duration-200">
          {toast}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreateModal(false)} />
          <div className="relative bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] w-[520px] max-w-[90vw] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[18px] font-bold text-[#1F2937]">Create Workflow</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Workflow Name</label>
                <input
                  type="text"
                  placeholder="e.g., Lead Enrichment Pipeline"
                  className="w-full h-10 px-3 text-[14px] bg-white border border-[#D1D5DB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Description</label>
                <textarea
                  placeholder="What does this workflow do?"
                  rows={3}
                  className="w-full px-3 py-2 text-[14px] bg-white border border-[#D1D5DB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Trigger</label>
                <div className="grid grid-cols-2 gap-2">
                  {["New Record", "Schedule", "Webhook", "Manual"].map((t) => (
                    <button
                      key={t}
                      className="px-4 py-2.5 text-[13px] text-[#374151] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#2563EB] transition-colors text-left"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Wand2 className="w-4 h-4 text-[#7C3AED]" />
                <span className="text-[13px] text-[#6B7280]">
                  Let AI suggest steps based on your trigger and connected tools
                </span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-[#E5E7EB]">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-[13px] font-medium text-[#6B7280] hover:text-[#374151] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  showToast("Workflow created as draft");
                }}
                className="px-4 py-2 text-[13px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors"
              >
                Create Draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">Workflows</h1>
            {/* AI ambient indicator */}
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#F5F3FF] text-[#7C3AED] border border-[#DDD6FE]">
              <span className="w-2 h-2 rounded-full bg-[#7C3AED] animate-pulse" />
              AI Assistant On
            </span>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Workflow
          </button>
        </div>
        <p className="text-[14px] text-[#6B7280]">
          Automate cross-tool actions, nurture leads, and route work with AI-assisted workflows
        </p>
      </div>

      {/* Stats Cards */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Active</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{totalActive}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] flex items-center justify-center">
                <Play className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Total Runs</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{totalRuns.toLocaleString()}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                <Activity className="w-5 h-5 text-[#2563EB]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Success Rate</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{avgSuccess}%</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">AI-Assisted</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{aiCount}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] flex items-center justify-center">
                <Bot className="w-5 h-5 text-[#7C3AED]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filters + Tabs */}
      <div className="px-6 mb-4 flex items-center gap-4">
        <div className="relative w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search workflows..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#9CA3AF]" />
          <div className="flex items-center gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition-all ${
                  categoryFilter === cat
                    ? "bg-[#2563EB] text-white"
                    : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-lg p-0.5">
          {tabItems.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-[13px] font-medium rounded-md transition-all ${
                activeTab === tab.key
                  ? "bg-[#2563EB] text-white"
                  : "text-[#6B7280] hover:text-[#374151] hover:bg-[#F9FAFB]"
              }`}
            >
              {tab.label}
              <span className={`ml-1.5 text-[11px] ${activeTab === tab.key ? "text-white/80" : "text-[#9CA3AF]"}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-8">
        {activeTab === "active" && (
          <div className="grid grid-cols-2 gap-4">
            {filteredWorkflows.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                onToggle={() => toggleWorkflow(workflow.id)}
                onRun={() => runWorkflow(workflow.id)}
                onDuplicate={() => duplicateWorkflow(workflow.id, "workflows")}
                onDelete={() => deleteWorkflow(workflow.id, "workflows")}
              />
            ))}
            {filteredWorkflows.length === 0 && (
              <div className="col-span-2 text-center py-16 bg-white border border-[#E5E7EB] rounded-xl">
                <Workflow className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                <p className="text-[16px] text-[#6B7280] mb-1">No workflows found</p>
                <p className="text-[13px] text-[#9CA3AF]">Try adjusting your filters or search query</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "templates" && (
          <div className="grid grid-cols-2 gap-4">
            {filteredTemplates.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                isTemplate
                onToggle={() => {}}
                onRun={() => {}}
                onDuplicate={() => duplicateWorkflow(workflow.id, "templates")}
                onDelete={() => deleteWorkflow(workflow.id, "templates")}
              />
            ))}
            {filteredTemplates.length === 0 && (
              <div className="col-span-2 text-center py-16 bg-white border border-[#E5E7EB] rounded-xl">
                <Layers className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                <p className="text-[16px] text-[#6B7280] mb-1">No templates match</p>
                <p className="text-[13px] text-[#9CA3AF]">Try adjusting your filters</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "drafts" && (
          <div className="grid grid-cols-2 gap-4">
            {filteredDrafts.map((workflow) => (
              <WorkflowCard
                key={workflow.id}
                workflow={workflow}
                onToggle={() => {}}
                onRun={() => {}}
                onDuplicate={() => duplicateWorkflow(workflow.id, "drafts")}
                onDelete={() => deleteWorkflow(workflow.id, "drafts")}
              />
            ))}
            {filteredDrafts.length === 0 && (
              <div className="col-span-2 text-center py-16 bg-white border border-[#E5E7EB] rounded-xl">
                <Settings2 className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                <p className="text-[16px] text-[#6B7280] mb-1">No drafts</p>
                <p className="text-[13px] text-[#9CA3AF]">Duplicate a template or workflow to get started</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#9CA3AF]" />
                <h3 className="text-[14px] font-semibold text-[#1F2937]">Recent Runs</h3>
              </div>
              <div className="flex items-center gap-2">
                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-md bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#374151] transition-colors">
                  <Filter className="w-3.5 h-3.5" />
                  Filter
                </button>
                <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
            {historyRuns.map((run) => (
              <HistoryRow key={run.id} run={run} />
            ))}
            <div className="px-5 py-3 border-t border-[#E5E7EB] text-center">
              <button className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors">
                View all history
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions Bar (fixed bottom right) */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2">
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-12 h-12 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:bg-[#1D4ED8] transition-colors"
          title="Create Workflow"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
