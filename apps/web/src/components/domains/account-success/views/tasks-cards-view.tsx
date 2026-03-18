/**
 * Tasks & Actions View — From Project Task Organizer
 * Card-based task layout with status counts, filters, and linked entities.
 */
import { useState } from "react";
import {
  CheckSquare,
  Plus,
  Filter,
  Clock,
  User,
  Link2,
  Target,
  MessageSquare,
  AlertTriangle,
  DollarSign,
  Settings,
  CalendarClock,
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  priority: "critical" | "high" | "medium" | "low";
  owner: string;
  dueDate: string;
  status: "todo" | "inProgress" | "review" | "done";
  category: "engagement" | "risk" | "expansion" | "technical" | "renewal";
  description: string;
  linkedEntity?: string;
  effort: string;
  impact: string;
}

const initialTasks: Task[] = [
  {
    id: "1",
    title: "Send Monthly Usage Report",
    priority: "medium",
    owner: "Mike Chen",
    dueDate: "Feb 10, 2026",
    status: "todo",
    category: "engagement",
    description: "Compile and send monthly API usage metrics and adoption statistics",
    effort: "2 hours",
    impact: "Maintain engagement",
  },
  {
    id: "2",
    title: "Advanced Features Training Session",
    priority: "high",
    owner: "Ana Rodriguez",
    dueDate: "Feb 12, 2026",
    status: "todo",
    category: "engagement",
    description: "Conduct training on Analytics and Security modules to boost feature adoption",
    linkedEntity: "Feature Adoption Metric",
    effort: "4 hours",
    impact: "Increase adoption from 5/8 to 7/8",
  },
  {
    id: "3",
    title: "Prepare Q1 QBR Materials",
    priority: "high",
    owner: "Sarah Kim",
    dueDate: "Feb 11, 2026",
    status: "inProgress",
    category: "engagement",
    description: "Quarterly Business Review prep — present value delivered and roadmap alignment",
    effort: "6 hours",
    impact: "Strengthen executive relationships",
  },
  {
    id: "4",
    title: "Mobile API Expansion Proposal",
    priority: "critical",
    owner: "Mike Chen",
    dueDate: "Feb 14, 2026",
    status: "inProgress",
    category: "expansion",
    description: "Draft comprehensive proposal for mobile API integration — $80K ARR opportunity",
    linkedEntity: "Mobile App Expansion Signal",
    effort: "8 hours",
    impact: "$80K ARR (33% growth)",
  },
  {
    id: "5",
    title: "Technical Deep-Dive with Jane Smith",
    priority: "critical",
    owner: "Ana Rodriguez",
    dueDate: "Feb 10, 2026",
    status: "todo",
    category: "risk",
    description: "Schedule technical session with new champion to establish relationship",
    linkedEntity: "Champion Departure Risk",
    effort: "2 hours",
    impact: "Mitigate champion transition risk",
  },
  {
    id: "6",
    title: "API Performance Review",
    priority: "medium",
    owner: "Tom Wilson",
    dueDate: "Feb 9, 2026",
    status: "review",
    category: "technical",
    description: "Technical health check and performance optimization recommendations",
    effort: "3 hours",
    impact: "Maintain technical excellence",
  },
  {
    id: "7",
    title: "Renewal Documentation Prep",
    priority: "high",
    owner: "Sarah Kim",
    dueDate: "Feb 15, 2026",
    status: "todo",
    category: "renewal",
    description: "Prepare renewal proposal and ROI documentation for Feb 2026 renewal",
    effort: "12 hours",
    impact: "Secure $240K renewal + expansion",
  },
];

const statusConfig = {
  todo: { label: "To Do", color: "var(--iw-signal-info)", bg: "rgba(59, 130, 246, 0.15)" },
  inProgress: {
    label: "In Progress",
    color: "var(--iw-signal-warning)",
    bg: "rgba(245, 158, 11, 0.15)",
  },
  review: { label: "Review", color: "#9C27B0", bg: "rgba(156, 39, 176, 0.15)" },
  done: { label: "Done", color: "var(--iw-signal-success)", bg: "rgba(16, 185, 129, 0.15)" },
};

const priorityConfig = {
  critical: {
    color: "var(--iw-signal-critical)",
    bg: "rgba(239, 68, 68, 0.15)",
    label: "Critical",
  },
  high: { color: "var(--iw-signal-warning)", bg: "rgba(245, 158, 11, 0.15)", label: "High" },
  medium: { color: "var(--iw-signal-info)", bg: "rgba(59, 130, 246, 0.15)", label: "Medium" },
  low: { color: "#9E9E9E", bg: "rgba(158, 158, 158, 0.15)", label: "Low" },
};

const categoryIcons: Record<string, React.ReactNode> = {
  engagement: <MessageSquare size={14} />,
  risk: <AlertTriangle size={14} />,
  expansion: <DollarSign size={14} />,
  technical: <Settings size={14} />,
  renewal: <CalendarClock size={14} />,
};

export function TasksCardsView() {
  const [tasks] = useState<Task[]>(initialTasks);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const statusCounts = Object.fromEntries(
    Object.keys(statusConfig).map((s) => [s, tasks.filter((t) => t.status === s).length])
  );

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus !== "all" && task.status !== filterStatus) return false;
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;
    return true;
  });

  return (
    <div className="h-full overflow-auto p-4 space-y-6">
      {/* Header */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, var(--iw-signal-info) 0%, #2563eb 50%, #1d4ed8 100%)",
          boxShadow: "0 4px 20px rgba(59, 130, 246, 0.2)",
        }}
      >
        <div className="p-6 text-white">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <CheckSquare size={28} className="text-white/90" />
                <h1 className="text-2xl font-bold">Tasks & Actions</h1>
              </div>
              <p className="text-sm text-white/70">
                Track and manage all customer success activities
              </p>
            </div>
            <button
              className="flex items-center gap-1.5 bg-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors hover:bg-white/90"
              style={{ color: "var(--iw-signal-info)" }}
            >
              <Plus size={16} /> New Task
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(statusConfig).map(([key, config]) => (
              <div
                key={key}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/15"
              >
                <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                  {config.label}
                </div>
                <div className="text-2xl font-bold">{statusCounts[key] || 0}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div
        className="rounded-xl border bg-card px-5 py-3 flex flex-wrap items-center gap-3"
        style={{ borderColor: "var(--border)" }}
      >
        <Filter size={14} className="text-muted-foreground" />
        <select
          aria-label="Filter by status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--iw-signal-info)] bg-background"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="inProgress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
        <select
          aria-label="Filter by priority"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="border rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--iw-signal-info)] bg-background"
          style={{ borderColor: "var(--border)" }}
        >
          <option value="all">All Priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <span className="ml-auto text-[10px] text-muted-foreground">
          {filteredTasks.length} of {tasks.length} tasks
        </span>
      </div>

      {/* Task Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks.map((task) => {
          const prio = priorityConfig[task.priority];
          const status = statusConfig[task.status];

          return (
            <div
              key={task.id}
              className="rounded-xl border bg-card overflow-hidden transition-all hover:shadow-md hover:border-[var(--iw-signal-info)]/30"
              style={{ borderColor: "var(--border)" }}
            >
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    {categoryIcons[task.category]}
                    <span className="text-[10px] uppercase tracking-wider">{task.category}</span>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] uppercase font-semibold"
                    style={{ backgroundColor: prio.bg, color: prio.color }}
                  >
                    {prio.label}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] uppercase font-semibold"
                    style={{ backgroundColor: status.bg, color: status.color }}
                  >
                    {status.label}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-foreground mb-2">{task.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  {task.description}
                </p>

                {task.linkedEntity && (
                  <div
                    className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 mb-3"
                    style={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
                  >
                    <Link2 size={12} style={{ color: "var(--iw-signal-info)" }} />
                    <span
                      className="text-[10px] font-semibold"
                      style={{ color: "var(--iw-signal-info)" }}
                    >
                      {task.linkedEntity}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 text-xs mb-3">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock size={12} />
                    <span>{task.effort}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <User size={12} />
                    <span>{task.owner}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <CalendarClock size={12} />
                    <span>{task.dueDate}</span>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2"
                  style={{ backgroundColor: "rgba(16, 185, 129, 0.1)" }}
                >
                  <Target size={12} style={{ color: "var(--iw-signal-success)" }} />
                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: "var(--iw-signal-success)" }}
                  >
                    {task.impact}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div
          className="rounded-xl border bg-card p-12 text-center"
          style={{ borderColor: "var(--border)" }}
        >
          <CheckSquare size={40} className="text-muted-foreground mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-muted-foreground mb-1">No Tasks Found</h3>
          <p className="text-xs text-muted-foreground">
            Try adjusting your filters or create a new task
          </p>
        </div>
      )}
    </div>
  );
}
