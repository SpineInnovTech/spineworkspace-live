"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Table,
  LayoutGrid,
  Calendar,
  Workflow,
  Bot,
  Paintbrush,
  Plus,
  Filter,
  Clock,
  Shield,
  ChevronDown,
  Search,
  MoreHorizontal,
  ArrowUpDown,
} from "lucide-react";

/**
 * Enhanced Five-Zone Workbench Shell
 *
 * Zone 1: Department Header — name, icon, continuity score, global filters
 * Zone 2: Pulse Bar — 4 KPI cards, live from Gateway
 * Zone 3: Main Work Surface — Table/Board/Calendar/Canvas/Agents/Workflows
 * Zone 4: OODA Action Bar — fixed at bottom
 * Zone 5: Twin Panel — 300px right rail
 */

export interface KPICard {
  label: string;
  value: string | number;
  trend?: number;
  color?: string;
  filter?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
}

export interface TableRow {
  id: string;
  [key: string]: unknown;
}

export interface BoardColumn {
  id: string;
  title: string;
  count: number;
  color?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  color?: string;
}

export interface AgentDef {
  id: string;
  name: string;
  status: "active" | "idle" | "running" | "error";
  description: string;
  lastRun?: string;
}

export interface WorkflowDef {
  id: string;
  name: string;
  status: "active" | "paused" | "draft";
  trigger: string;
  steps: number;
  lastRun?: string;
}

export interface TwinContext {
  entity: { id: string; type: string; name: string };
  signals: Array<{ id: string; type: string; title: string; severity: string }>;
  proposals: Array<{ id: string; title: string; status: string }>;
  promptChips: string[];
}

export interface FiveZoneShellProps {
  department: string;
  icon?: React.ReactNode;
  continuityScore?: number;
  lastSync?: string;
  kpis: KPICard[];
  columns?: ColumnDef[];
  rows?: TableRow[];
  boardColumns?: BoardColumn[];
  calendarEvents?: CalendarEvent[];
  agents?: AgentDef[];
  workflows?: WorkflowDef[];
  oodaBar?: React.ReactNode;
  onFilterChange?: (filters: { timeRange?: string; owner?: string }) => void;
  onRowClick?: (row: TableRow) => void;
  onTwinInvoke?: (entity: { id: string; type: string; name: string }) => void;
}

export function FiveZoneShell({
  department,
  icon,
  continuityScore = 0,
  lastSync,
  kpis,
  columns = [],
  rows = [],
  boardColumns = [],
  calendarEvents = [],
  agents = [],
  workflows = [],
  oodaBar,
  onFilterChange,
  onRowClick,
  onTwinInvoke,
}: FiveZoneShellProps) {
  const [activeView, setActiveView] = useState("table");
  const [timeRange, setTimeRange] = useState("7d");
  const [owner, setOwner] = useState("all");
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntity, setSelectedEntity] = useState<{
    id: string;
    type: string;
    name: string;
  } | null>(null);
  const [twinOpen, setTwinOpen] = useState(false);

  const viewModes = [
    { id: "table", label: "Table", icon: <Table className="w-4 h-4" /> },
    { id: "board", label: "Board", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "calendar", label: "Calendar", icon: <Calendar className="w-4 h-4" /> },
    { id: "canvas", label: "Canvas", icon: <Paintbrush className="w-4 h-4" /> },
    { id: "agents", label: "Agents", icon: <Bot className="w-4 h-4" /> },
    { id: "workflows", label: "Workflows", icon: <Workflow className="w-4 h-4" /> },
  ];

  const handleSort = (key: string) => {
    if (sortColumn === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(key);
      setSortDirection("asc");
    }
  };

  const filteredRows = rows.filter((row) =>
    Object.values(row).some((val) => String(val).toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const sortedRows = [...filteredRows].sort((a, b) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="flex h-full">
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Zone 1: Department Header */}
        <div className="border-b bg-card px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {icon && (
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  {icon}
                </div>
              )}
              <div>
                <h1 className="text-xl font-semibold">{department}</h1>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    Continuity: {continuityScore}%
                  </span>
                  {lastSync && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {lastSync}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Global Filters */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-sm border rounded-lg bg-background w-48"
                />
              </div>
              <select
                value={timeRange}
                onChange={(e) => {
                  setTimeRange(e.target.value);
                  onFilterChange?.({ timeRange: e.target.value, owner });
                }}
                className="px-3 py-1.5 text-sm border rounded-lg bg-background"
              >
                <option value="today">Today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="all">All time</option>
              </select>
              <select
                value={owner}
                onChange={(e) => {
                  setOwner(e.target.value);
                  onFilterChange?.({ timeRange, owner: e.target.value });
                }}
                className="px-3 py-1.5 text-sm border rounded-lg bg-background"
              >
                <option value="all">All owners</option>
                <option value="me">Assigned to me</option>
                <option value="team">My team</option>
              </select>
            </div>
          </div>
        </div>

        {/* Zone 2: Pulse Bar */}
        <div className="border-b bg-card/50 px-6 py-3">
          <div className="grid grid-cols-4 gap-4">
            {kpis.map((kpi, i) => (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-3 rounded-lg border bg-card hover:shadow-sm transition-shadow cursor-pointer"
                onClick={() => kpi.filter && onFilterChange?.({ timeRange, owner })}
              >
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                <p className="text-2xl font-bold font-mono" style={{ color: kpi.color }}>
                  {kpi.value}
                </p>
                {kpi.trend !== undefined && (
                  <p className={`text-xs ${kpi.trend >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {kpi.trend >= 0 ? "+" : ""}
                    {kpi.trend}%
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="border-b bg-card/30 px-6">
          <div className="flex items-center gap-1">
            {viewModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setActiveView(mode.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeView === mode.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {mode.icon}
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Zone 3: Main Work Surface */}
        <div className="flex-1 overflow-auto p-6">
          {/* Table View */}
          {activeView === "table" && (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50">
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        className="px-4 py-3 text-left text-sm font-medium text-muted-foreground cursor-pointer hover:text-foreground"
                        style={{ width: col.width }}
                        onClick={() => col.sortable && handleSort(col.key)}
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {col.sortable && <ArrowUpDown className="w-3 h-3" />}
                        </div>
                      </th>
                    ))}
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {sortedRows.map((row) => (
                    <tr
                      key={row.id}
                      className="border-t hover:bg-muted/30 cursor-pointer"
                      onClick={() => {
                        onRowClick?.(row);
                        setSelectedEntity({
                          id: String(row.id),
                          type: "entity",
                          name: String(row.title || row.name || row.id),
                        });
                      }}
                    >
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3 text-sm">
                          {String(row[col.key] ?? "")}
                        </td>
                      ))}
                      <td>
                        <button className="p-1 hover:bg-muted rounded">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Board View */}
          {activeView === "board" && (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {boardColumns.map((col) => (
                <div key={col.id} className="flex-shrink-0 w-72 bg-muted/30 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium">{col.title}</h3>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      {col.count}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {rows
                      .filter((row) => row.status === col.id)
                      .slice(0, 5)
                      .map((row) => (
                        <div
                          key={row.id}
                          className="p-3 bg-card rounded-lg border cursor-pointer hover:shadow-sm"
                          onClick={() => onRowClick?.(row)}
                        >
                          <p className="text-sm font-medium">{String(row.title || row.name)}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {String(row.description || "")}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Calendar View */}
          {activeView === "calendar" && (
            <div className="grid grid-cols-7 gap-1">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-muted-foreground py-2"
                >
                  {day}
                </div>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const dayEvents = calendarEvents.filter(
                  (e) => new Date(e.date).getDate() === i - 2
                );
                return (
                  <div key={i} className="min-h-[80px] p-2 border rounded-lg bg-card">
                    <span className="text-xs text-muted-foreground">{i - 2 > 0 ? i - 2 : ""}</span>
                    {dayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="mt-1 p-1 text-xs rounded bg-primary/10 text-primary truncate"
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {/* Canvas View */}
          {activeView === "canvas" && (
            <div className="h-full flex items-center justify-center border-2 border-dashed rounded-xl">
              <div className="text-center">
                <Paintbrush className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Canvas View</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Visual workspace for diagrams, flows, and freeform work
                </p>
                <button className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
                  Open Canvas
                </button>
              </div>
            </div>
          )}

          {/* Agents View */}
          {activeView === "agents" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5 text-primary" />
                      <h3 className="font-medium">{agent.name}</h3>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        agent.status === "active"
                          ? "bg-green-100 text-green-700"
                          : agent.status === "running"
                            ? "bg-blue-100 text-blue-700"
                            : agent.status === "error"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {agent.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{agent.description}</p>
                  {agent.lastRun && (
                    <p className="text-xs text-muted-foreground">Last run: {agent.lastRun}</p>
                  )}
                </div>
              ))}
              <button className="p-4 rounded-lg border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-colors">
                <Plus className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Add Agent</p>
              </button>
            </div>
          )}

          {/* Workflows View */}
          {activeView === "workflows" && (
            <div className="space-y-3">
              {workflows.map((workflow) => (
                <div
                  key={workflow.id}
                  className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Workflow className="w-5 h-5 text-primary" />
                      <div>
                        <h3 className="font-medium">{workflow.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          Trigger: {workflow.trigger} · {workflow.steps} steps
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          workflow.status === "active"
                            ? "bg-green-100 text-green-700"
                            : workflow.status === "paused"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {workflow.status}
                      </span>
                      {workflow.lastRun && (
                        <span className="text-xs text-muted-foreground">{workflow.lastRun}</span>
                      )}
                      <button className="p-1 hover:bg-muted rounded">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <button className="w-full p-4 rounded-lg border-2 border-dashed hover:border-primary hover:bg-primary/5 transition-colors">
                <Plus className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Create Workflow</p>
              </button>
            </div>
          )}
        </div>

        {/* Zone 4: OODA Action Bar */}
        {oodaBar || (
          <div className="border-t bg-card px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border hover:bg-muted">
                  <Plus className="w-4 h-4" />
                  Store in Spine
                </button>
                <button
                  className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border hover:bg-muted"
                  onClick={() => {
                    if (selectedEntity) {
                      onTwinInvoke?.(selectedEntity);
                      setTwinOpen(true);
                    }
                  }}
                >
                  Ask your Twin
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border hover:bg-muted">
                  Assign your Twin
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-primary text-primary-foreground">
                  Approve Twin&apos;s Action
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Zone 5: Twin Panel — invoked on click, scoped to selected entity */}
      {twinOpen && selectedEntity && (
        <div className="w-[300px] border-l bg-card/50 flex flex-col">
          <div className="p-4 border-b flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Twin context for</p>
              <p className="text-sm font-medium">{selectedEntity.name}</p>
            </div>
            <button className="p-1 hover:bg-muted rounded" onClick={() => setTwinOpen(false)}>
              ✕
            </button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">SIGNALS</p>
                <p className="text-sm text-muted-foreground">Loading signals...</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">PROPOSALS</p>
                <p className="text-sm text-muted-foreground">No pending proposals</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">ASK TWIN</p>
                <div className="flex gap-2 flex-wrap">
                  <button className="px-3 py-1.5 text-xs rounded-full border hover:bg-muted">
                    What changed?
                  </button>
                  <button className="px-3 py-1.5 text-xs rounded-full border hover:bg-muted">
                    What should I do next?
                  </button>
                  <button className="px-3 py-1.5 text-xs rounded-full border hover:bg-muted">
                    Show evidence
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
