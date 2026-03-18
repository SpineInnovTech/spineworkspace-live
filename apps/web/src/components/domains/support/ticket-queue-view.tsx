/**
 * Support — Ticket Queue View
 * Real module for CTX_SUPPORT. Shows support tickets with priority, SLA status, and assignment.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Clock, User, AlertTriangle, CheckCircle, Search, Filter } from "lucide-react";

interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in_progress" | "waiting" | "resolved" | "closed";
  assignee?: { name: string; initials: string };
  customer: string;
  created_at: string;
  sla_due?: string;
  tags: string[];
}

// Stub data — replace with Spine support.ticket when connector wired
const STUB_TICKETS: Ticket[] = [
  {
    id: "TKT-001",
    title: "API integration failing after OAuth refresh",
    description: "Customer reports 401 errors when calling our API after OAuth token refresh",
    priority: "high",
    status: "open",
    assignee: { name: "Sarah Chen", initials: "SC" },
    customer: "TechServe India",
    created_at: "2026-03-14T09:30:00Z",
    sla_due: "2026-03-15T09:30:00Z",
    tags: ["API", "OAuth", "Integration"],
  },
  {
    id: "TKT-002",
    title: "Dashboard loading performance issues",
    description: "Dashboard takes 15+ seconds to load with large datasets",
    priority: "medium",
    status: "in_progress",
    assignee: { name: "Vikram Rajan", initials: "VR" },
    customer: "CloudBridge APAC",
    created_at: "2026-03-14T14:15:00Z",
    sla_due: "2026-03-16T14:15:00Z",
    tags: ["Performance", "Dashboard", "Frontend"],
  },
  {
    id: "TKT-003",
    title: "Bulk data export feature request",
    description: "Customer needs ability to export account data in CSV format",
    priority: "low",
    status: "waiting",
    customer: "FinanceFlow Solutions",
    created_at: "2026-03-13T11:00:00Z",
    tags: ["Export", "Feature Request", "Data"],
  },
  {
    id: "TKT-004",
    title: "SSO configuration not working",
    description: "SAML SSO setup failing with 'Invalid assertion' error",
    priority: "urgent",
    status: "open",
    assignee: { name: "Arun Kumar", initials: "AK" },
    customer: "DataVault Security",
    created_at: "2026-03-14T16:45:00Z",
    sla_due: "2026-03-14T20:45:00Z",
    tags: ["SSO", "SAML", "Authentication", "Security"],
  },
];

const PRIORITY_CONFIG = {
  low: { color: "bg-muted text-muted-foreground", label: "Low" },
  medium: { color: "bg-blue-500/10 text-blue-600", label: "Medium" },
  high: { color: "bg-orange-500/10 text-orange-600", label: "High" },
  urgent: { color: "bg-red-500/10 text-red-600", label: "Urgent" },
};

const STATUS_CONFIG = {
  open: { color: "bg-orange-500/10 text-orange-600", icon: AlertTriangle },
  in_progress: { color: "bg-blue-500/10 text-blue-600", icon: Clock },
  waiting: { color: "bg-yellow-500/10 text-yellow-600", icon: Clock },
  resolved: { color: "bg-green-500/10 text-green-600", icon: CheckCircle },
  closed: { color: "bg-muted text-muted-foreground", icon: CheckCircle },
};

function formatDate(iso: string): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    if (diffMs < 3600_000) return `${Math.floor(diffMs / 60_000)}m ago`;
    if (diffMs < 86400_000) return `${Math.floor(diffMs / 3600_000)}h ago`;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "—";
  }
}

function isSlaBreached(sla_due?: string): boolean {
  if (!sla_due) return false;
  return new Date(sla_due) < new Date();
}

export function TicketQueueView() {
  const [tickets] = useState(STUB_TICKETS);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = tickets.filter((ticket) => {
    if (filter !== "all" && ticket.status !== filter) return false;
    if (
      search &&
      !ticket.title.toLowerCase().includes(search.toLowerCase()) &&
      !ticket.customer.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const stats = {
    open: tickets.filter((t) => t.status === "open").length,
    urgent: tickets.filter((t) => t.priority === "urgent").length,
    slaBreached: tickets.filter((t) => isSlaBreached(t.sla_due)).length,
    unassigned: tickets.filter((t) => !t.assignee).length,
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">Support Ticket Queue</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage and resolve customer support requests. Track SLA compliance and assignment.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-muted-foreground">Open</span>
            </div>
            <div className="text-2xl font-bold mt-1">{stats.open}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm text-muted-foreground">Urgent</span>
            </div>
            <div className="text-2xl font-bold mt-1">{stats.urgent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-600" />
              <span className="text-sm text-muted-foreground">SLA Breached</span>
            </div>
            <div className="text-2xl font-bold mt-1">{stats.slaBreached}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-muted-foreground">Unassigned</span>
            </div>
            <div className="text-2xl font-bold mt-1">{stats.unassigned}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search tickets or customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div className="flex gap-1 p-0.5 bg-secondary rounded-md">
          {["all", "open", "in_progress", "urgent"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1 rounded text-xs capitalize transition-all ${
                filter === status
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {status === "all" ? "All" : status.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Ticket List */}
      <div className="space-y-3">
        {filtered.map((ticket) => {
          const priorityConfig = PRIORITY_CONFIG[ticket.priority];
          const statusConfig = STATUS_CONFIG[ticket.status];
          const StatusIcon = statusConfig.icon;
          const isBreached = isSlaBreached(ticket.sla_due);

          return (
            <Card key={ticket.id} className={`${isBreached ? "border-red-200" : ""}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold">{ticket.id}</span>
                      <Badge className={priorityConfig.color}>{priorityConfig.label}</Badge>
                      <Badge className={statusConfig.color}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {ticket.status.replace("_", " ")}
                      </Badge>
                      {isBreached && (
                        <Badge className="bg-red-500/10 text-red-600">
                          <Clock className="w-3 h-3 mr-1" />
                          SLA Breached
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-sm font-medium mb-1">{ticket.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {ticket.description}
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span>Customer: {ticket.customer}</span>
                  {ticket.assignee && (
                    <span className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-medium">
                        {ticket.assignee.initials}
                      </div>
                      {ticket.assignee.name}
                    </span>
                  )}
                  <span>Created {formatDate(ticket.created_at)}</span>
                  {ticket.sla_due && (
                    <span className={isBreached ? "text-red-600 font-medium" : ""}>
                      SLA: {formatDate(ticket.sla_due)}
                    </span>
                  )}
                </div>
                {ticket.tags.length > 0 && (
                  <div className="flex gap-1 mt-2">
                    {ticket.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0.5">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm font-medium">No tickets found</p>
          <p className="text-xs mt-1">Try adjusting your search or filter settings</p>
        </div>
      )}
    </div>
  );
}
