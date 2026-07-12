"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Mail,
  Calendar,
  MoreHorizontal,
  Building2,
  Link2,
  Check,
  X,
  Sparkles,
  FileText,
  MessageSquare,
  Ticket,
  Tag,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Trash2,
  Plus,
  Download,
  Eye,
  Clock,
  Activity,
  Database,
  Bot,
  Zap,
  Share2,
  Star,
  RefreshCw,
  Search,
  Filter,
  Paperclip,
  Send,
  ThumbsUp,
  ThumbsDown,
  Copy,
  BarChart3,
} from "lucide-react";

/* ─── Mock Data ─── */

interface EntityField {
  label: string;
  value: string;
  editable: boolean;
}

interface TimelineEvent {
  id: string;
  type: "email" | "meeting" | "note" | "support" | "system" | "ai";
  title: string;
  description: string;
  time: string;
  source: string;
  actor: string;
}

interface RelatedEntity {
  id: string;
  type: "company" | "deal" | "ticket" | "campaign" | "contact";
  name: string;
  subtitle: string;
  status: string;
  statusColor: string;
  initials: string;
}

interface DataSource {
  id: string;
  name: string;
  icon: string;
  status: "connected" | "disconnected" | "syncing" | "error";
  lastSync: string;
  recordCount: number;
}

interface AIInsight {
  id: string;
  type: "signal" | "proposal" | "pattern" | "risk";
  title: string;
  description: string;
  confidence: number;
  source: string;
  time: string;
  actionable: boolean;
}

interface AttachedFile {
  id: string;
  name: string;
  size: string;
  type: string;
  uploadedBy: string;
  uploadedAt: string;
}

const entityProfile = {
  id: "ent-7823",
  type: "Contact",
  name: "Sarah Chen",
  subtitle: "VP of Engineering at Acme Corp",
  status: "Active",
  statusColor: "#22C55E",
  initials: "SC",
  avatarGradient: "from-[#3B82F6] to-[#8B5CF6]",
  score: 94,
  tags: ["Champion", "Technical Buyer", "Q4 Target"],
};

const entityFields: EntityField[] = [
  { label: "Full Name", value: "Sarah Chen", editable: true },
  { label: "Job Title", value: "VP of Engineering", editable: true },
  { label: "Company", value: "Acme Corp", editable: true },
  { label: "Department", value: "Engineering", editable: true },
  { label: "Email", value: "sarah.chen@acmecorp.com", editable: true },
  { label: "Phone", value: "+1 (555) 234-8901", editable: true },
  { label: "Location", value: "San Francisco, CA", editable: true },
  { label: "Timezone", value: "America/Los_Angeles (PST)", editable: true },
  { label: "LinkedIn", value: "linkedin.com/in/sarahchen", editable: true },
  { label: "Owner", value: "Alex Morgan (Sales)", editable: true },
  { label: "Source", value: "Inbound — Website form", editable: false },
  { label: "Created", value: "2024-09-12", editable: false },
  { label: "Last Updated", value: "2025-01-15", editable: false },
];

const timelineEvents: TimelineEvent[] = [
  {
    id: "ev-1",
    type: "email",
    title: "Email sent: Q4 Roadmap follow-up",
    description: "Subject: Re: Q4 Engineering Roadmap — shared the updated timeline and resource allocation plan. 3 attachments included.",
    time: "Today, 10:23 AM",
    source: "Gmail",
    actor: "You",
  },
  {
    id: "ev-2",
    type: "meeting",
    title: "Meeting: Q4 Planning Sync",
    description: "45-min video call. Discussed migration timeline, API roadmap, and headcount plans. Action items: share vendor comparison doc by Friday.",
    time: "Yesterday, 2:00 PM",
    source: "Google Calendar",
    actor: "You + Sarah Chen",
  },
  {
    id: "ev-3",
    type: "support",
    title: "Support ticket opened: #4821",
    description: "Priority: High — API rate limiting issues during peak traffic. Assigned to Eng team. Sarah flagged as blocking their load testing.",
    time: "Jan 14, 2025",
    source: "Zendesk",
    actor: "Sarah Chen",
  },
  {
    id: "ev-4",
    type: "note",
    title: "CRM note: Champion confirmed",
    description: "Sarah confirmed she is the technical champion for the Acme Corp evaluation. She will present the business case to CFO next week.",
    time: "Jan 12, 2025",
    source: "HubSpot",
    actor: "Alex Morgan",
  },
  {
    id: "ev-5",
    type: "ai",
    title: "AI Insight: Engagement spike detected",
    description: "Sarah's email open rate increased 340% over the past 7 days. She is highly engaged — recommended timing for proposal delivery.",
    time: "Jan 10, 2025",
    source: "IntegrateWise Twin",
    actor: "AI",
  },
  {
    id: "ev-6",
    type: "system",
    title: "Data sync: HubSpot enriched",
    description: "AI enriched 3 new contacts at Acme Corp from LinkedIn and Apollo. Company headcount updated to 1,240.",
    time: "Jan 9, 2025",
    source: "IntegrateWise",
    actor: "System",
  },
];

const relatedEntities: RelatedEntity[] = [
  { id: "rel-1", type: "company", name: "Acme Corp", subtitle: "Enterprise SaaS · 1,240 employees", status: "Customer", statusColor: "#22C55E", initials: "AC" },
  { id: "rel-2", type: "deal", name: "Acme Corp — Q4 Expansion", subtitle: "$120,000 ARR · 85% probability", status: "Negotiation", statusColor: "#2563EB", initials: "AE" },
  { id: "rel-3", type: "ticket", name: "API Rate Limiting #4821", subtitle: "High priority · Engineering", status: "In Progress", statusColor: "#F59E0B", initials: "TK" },
  { id: "rel-4", type: "contact", name: "James Wright", subtitle: "CFO at Acme Corp", status: "Prospect", statusColor: "#9CA3AF", initials: "JW" },
  { id: "rel-5", type: "campaign", name: "Q4 Enterprise Nurture", subtitle: "Email sequence · 14 sent", status: "Active", statusColor: "#2563EB", initials: "QN" },
];

const dataSources: DataSource[] = [
  { id: "ds-1", name: "HubSpot CRM", icon: "HS", status: "connected", lastSync: "2 min ago", recordCount: 1 },
  { id: "ds-2", name: "Gmail", icon: "GM", status: "connected", lastSync: "5 min ago", recordCount: 12 },
  { id: "ds-3", name: "Google Calendar", icon: "GC", status: "connected", lastSync: "1 hr ago", recordCount: 3 },
  { id: "ds-4", name: "Zendesk", icon: "ZD", status: "connected", lastSync: "15 min ago", recordCount: 1 },
  { id: "ds-5", name: "LinkedIn", icon: "LI", status: "syncing", lastSync: "Syncing…", recordCount: 0 },
  { id: "ds-6", name: "Slack", icon: "SL", status: "disconnected", lastSync: "—", recordCount: 0 },
];

const aiInsights: AIInsight[] = [
  { id: "ai-1", type: "proposal", title: "Propose Q4 expansion deal now", description: "Engagement score is 94. Sarah is the confirmed champion. The CFO review is scheduled for next week. Timing is optimal for proposal delivery.", confidence: 0.91, source: "Twin", time: "2h ago", actionable: true },
  { id: "ai-2", type: "signal", title: "High engagement detected", description: "Email open rate +340% this week. She clicked pricing page 3 times and downloaded the security whitepaper.", confidence: 0.95, source: "Twin", time: "5h ago", actionable: false },
  { id: "ai-3", type: "risk", title: "Support ticket may block deal", description: "Ticket #4821 (API rate limiting) is marked as blocking. If unresolved before CFO review, it could jeopardize the expansion.", confidence: 0.78, source: "Twin", time: "1d ago", actionable: true },
  { id: "ai-4", type: "pattern", title: "Similar to Northwind closed-won", description: "Sarah's engagement pattern closely matches the Northwind deal (closed-won $95K). Both had: champion confirmation, pricing-page visits, and security review.", confidence: 0.86, source: "Twin", time: "2d ago", actionable: false },
];

const attachedFiles: AttachedFile[] = [
  { id: "f-1", name: "Q4_Roadmap_v3.pdf", size: "2.4 MB", type: "PDF", uploadedBy: "Sarah Chen", uploadedAt: "Today, 10:24 AM" },
  { id: "f-2", name: "Vendor_Comparison.xlsx", size: "845 KB", type: "Excel", uploadedBy: "You", uploadedAt: "Yesterday, 2:45 PM" },
  { id: "f-3", name: "Security_Whitepaper_2025.pdf", size: "5.1 MB", type: "PDF", uploadedBy: "System", uploadedAt: "Jan 12, 2025" },
  { id: "f-4", name: "Meeting_Recording_Q4_Planning.mp4", size: "124 MB", type: "Video", uploadedBy: "You", uploadedAt: "Yesterday, 2:47 PM" },
];

/* ─── Helpers ─── */

const tabs = ["Overview", "Activity", "Related", "Files", "AI Insights"] as const;

const typeIcons: Record<TimelineEvent["type"], React.ReactNode> = {
  email: <Mail className="w-4 h-4" />,
  meeting: <Calendar className="w-4 h-4" />,
  note: <FileText className="w-4 h-4" />,
  support: <Ticket className="w-4 h-4" />,
  system: <Database className="w-4 h-4" />,
  ai: <Bot className="w-4 h-4" />,
};

const typeColors: Record<TimelineEvent["type"], string> = {
  email: "bg-[#EFF6FF] text-[#2563EB]",
  meeting: "bg-[#F5F3FF] text-[#7C3AED]",
  note: "bg-[#F9FAFB] text-[#6B7280]",
  support: "bg-[#FEF2F2] text-[#EF4444]",
  system: "bg-[#F0FDF4] text-[#22C55E]",
  ai: "bg-[#FFFBEB] text-[#F59E0B]",
};

const aiTypeColors: Record<AIInsight["type"], string> = {
  proposal: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
  signal: "bg-[#F0FDF4] text-[#22C55E] border-[#BBF7D0]",
  risk: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
  pattern: "bg-[#FFFBEB] text-[#F59E0B] border-[#FDE68A]",
};

const aiTypeLabels: Record<AIInsight["type"], string> = {
  proposal: "Proposal",
  signal: "Signal",
  risk: "Risk",
  pattern: "Pattern",
};

const dsStatusColors: Record<DataSource["status"], string> = {
  connected: "bg-[#22C55E]",
  syncing: "bg-[#F59E0B] animate-pulse",
  disconnected: "bg-[#9CA3AF]",
  error: "bg-[#EF4444]",
};

const dsStatusLabels: Record<DataSource["status"], string> = {
  connected: "Connected",
  syncing: "Syncing",
  disconnected: "Disconnected",
  error: "Error",
};

/* ─── Sub-Components ─── */

function StatBadge({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB]">
      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-[12px] text-[#6B7280]">{label}:</span>
      <span className="text-[12px] font-semibold text-[#1F2937]">{value}</span>
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white border border-[#E5E7EB] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${className}`}>
      {children}
    </div>
  );
}

/* ─── Main Page ─── */

export default function EntityDetailPage() {
  const [activeTab, setActiveTab] = useState<typeof tabs[number]>("Overview");
  const [editingField, setEditingField] = useState<number | null>(null);
  const [fieldValues, setFieldValues] = useState(entityFields.map((f) => f.value));
  const [expandedEvents, setExpandedEvents] = useState<Set<string>>(new Set(["ev-1", "ev-2"]));
  const [dataSourcesList, setDataSourcesList] = useState(dataSources);
  const [aiList, setAiList] = useState(aiInsights);
  const [showAddNote, setShowAddNote] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [localTimeline, setLocalTimeline] = useState(timelineEvents);
  const [relatedFilter, setRelatedFilter] = useState("All");

  const toggleEvent = (id: string) => {
    const next = new Set(expandedEvents);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedEvents(next);
  };

  const handleFieldSave = (idx: number, val: string) => {
    const next = [...fieldValues];
    next[idx] = val;
    setFieldValues(next);
    setEditingField(null);
  };

  const toggleDataSource = (id: string) => {
    setDataSourcesList((prev) =>
      prev.map((ds) =>
        ds.id === id
          ? { ...ds, status: ds.status === "connected" ? "disconnected" : "connected" as DataSource["status"] }
          : ds
      )
    );
  };

  const handleApproveAI = (id: string) => {
    setAiList((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDismissAI = (id: string) => {
    setAiList((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    const newEvent: TimelineEvent = {
      id: `ev-${Date.now()}`,
      type: "note",
      title: "Note added",
      description: noteText,
      time: "Just now",
      source: "IntegrateWise",
      actor: "You",
    };
    setLocalTimeline([newEvent, ...localTimeline]);
    setNoteText("");
    setShowAddNote(false);
  };

  const relatedFiltered = relatedFilter === "All" ? relatedEntities : relatedEntities.filter((r) => r.type === relatedFilter.toLowerCase());

  const relatedTypes = ["All", "Company", "Deal", "Ticket", "Contact", "Campaign"];

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* ─── Page Header ─── */}
      <div className="px-6 pt-5 pb-4">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-[14px] text-[#6B7280] hover:text-[#374151] transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workbench
        </a>

        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${entityProfile.avatarGradient} flex items-center justify-center text-white text-[18px] font-bold shadow-[0_1px_3px_rgba(0,0,0,0.04)]`}>
              {entityProfile.initials}
            </div>

            {/* Info */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-[22px] font-bold text-[#1F2937] tracking-tight">{entityProfile.name}</h1>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                  {entityProfile.type}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: entityProfile.statusColor }}>
                  {entityProfile.status}
                </span>
              </div>
              <p className="text-[14px] text-[#6B7280]">{entityProfile.subtitle}</p>
              <div className="flex items-center gap-2 mt-2">
                {entityProfile.tags.map((tag) => (
                  <span key={tag} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F9FAFB] text-[#6B7280] border border-[#E5E7EB]">
                    <Tag className="w-3 h-3 inline mr-1" />
                    {tag}
                  </span>
                ))}
                <button className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F9FAFB] text-[#9CA3AF] border border-[#E5E7EB] hover:text-[#6B7280] transition-colors">
                  <Plus className="w-3 h-3 inline" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F9FAFB] transition-colors">
              <Pencil className="w-4 h-4" />
              Edit
            </button>
            <button className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors">
              <Mail className="w-4 h-4" />
              Message
            </button>
            <button className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F9FAFB] transition-colors">
              <Calendar className="w-4 h-4" />
              Schedule
            </button>
            <button className="p-2 text-[#6B7280] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F9FAFB] transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ─── Sub-header Stats ─── */}
      <div className="px-6 mb-4">
        <div className="flex items-center gap-3">
          <StatBadge label="Health Score" value={`${entityProfile.score}/100`} color="#2563EB" />
          <StatBadge label="Data Sources" value={`${dataSourcesList.filter((d) => d.status === "connected").length} connected`} color="#22C55E" />
          <StatBadge label="AI Insights" value={`${aiList.length} active`} color="#F59E0B" />
          <StatBadge label="Last Activity" value="Today, 10:23 AM" color="#7C3AED" />
        </div>
      </div>

      {/* ─── Tabs ─── */}
      <div className="px-6 mb-6">
        <div className="flex items-center gap-1 border-b border-[#E5E7EB]">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-[14px] font-medium transition-colors relative ${
                activeTab === tab ? "text-[#2563EB]" : "text-[#6B7280] hover:text-[#374151]"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2563EB] rounded-t-full" />
              )}
              {/* AI ambient indicator on AI Insights tab */}
              {tab === "AI Insights" && aiList.length > 0 && (
                <span className="absolute top-1.5 right-1 w-2 h-2 rounded-full bg-[#F59E0B]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Content ─── */}
      <div className="px-6 pb-10">
        {activeTab === "Overview" && (
          <div className="grid grid-cols-12 gap-5">
            {/* Left Column */}
            <div className="col-span-7 flex flex-col gap-5">
              {/* Key Information Card */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Database className="w-4 h-4 text-[#6B7280]" />
                      Key Information
                    </h2>
                    <button className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors">
                      {editingField !== null ? "Done" : "Edit All"}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {entityFields.map((field, idx) => (
                      <div key={field.label} className="flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-[#9CA3AF] uppercase tracking-wide">{field.label}</span>
                        {editingField === idx ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              defaultValue={fieldValues[idx]}
                              autoFocus
                              className="flex-1 h-8 px-2 text-[13px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-md text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleFieldSave(idx, (e.target as HTMLInputElement).value);
                                if (e.key === "Escape") setEditingField(null);
                              }}
                            />
                            <button
                              onClick={(e) => {
                                const input = (e.currentTarget.previousSibling as HTMLInputElement);
                                handleFieldSave(idx, input.value);
                              }}
                              className="p-1 text-[#22C55E] hover:bg-[#F0FDF4] rounded-md transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingField(null)}
                              className="p-1 text-[#EF4444] hover:bg-[#FEF2F2] rounded-md transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between group">
                            <span className="text-[13px] text-[#374151]">{fieldValues[idx]}</span>
                            {field.editable && (
                              <button
                                onClick={() => setEditingField(idx)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-[#9CA3AF] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-all"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Recent Cross-Tool Timeline */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#6B7280]" />
                      Recent Activity
                    </h2>
                    <button
                      onClick={() => setActiveTab("Activity")}
                      className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                    >
                      View All
                    </button>
                  </div>
                  <div className="flex flex-col gap-4">
                    {localTimeline.slice(0, 4).map((ev) => (
                      <div key={ev.id} className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColors[ev.type]}`}>
                          {typeIcons[ev.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-[13px] font-medium text-[#1F2937]">{ev.title}</p>
                            <span className="text-[11px] text-[#9CA3AF] flex-shrink-0 ml-2">{ev.time}</span>
                          </div>
                          <p className="text-[12px] text-[#6B7280] mt-0.5 line-clamp-2">{ev.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] text-[#9CA3AF] bg-[#F9FAFB] px-1.5 py-0.5 rounded border border-[#E5E7EB]">{ev.source}</span>
                            <span className="text-[11px] text-[#9CA3AF]">· {ev.actor}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Data Sources Card */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-[#6B7280]" />
                      Data Sources
                    </h2>
                    <button className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors">
                      <Plus className="w-3.5 h-3.5" />
                      Connect
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {dataSourcesList.map((ds) => (
                      <div key={ds.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[11px] font-bold text-[#6B7280]">
                            {ds.icon}
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-[#1F2937]">{ds.name}</p>
                            <p className="text-[11px] text-[#9CA3AF]">Last sync: {ds.lastSync}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-[#6B7280]">{ds.recordCount} records</span>
                          <div className="flex items-center gap-1.5">
                            <div className={`w-2 h-2 rounded-full ${dsStatusColors[ds.status]}`} />
                            <span className="text-[11px] text-[#6B7280]">{dsStatusLabels[ds.status]}</span>
                          </div>
                          <button
                            onClick={() => toggleDataSource(ds.id)}
                            className={`text-[11px] font-medium px-2.5 py-1 rounded-md transition-colors ${
                              ds.status === "connected"
                                ? "text-[#EF4444] bg-[#FEF2F2] hover:bg-[#FECACA]"
                                : "text-[#22C55E] bg-[#F0FDF4] hover:bg-[#BBF7D0]"
                            }`}
                          >
                            {ds.status === "connected" ? "Disconnect" : "Connect"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column */}
            <div className="col-span-5 flex flex-col gap-5">
              {/* AI Intelligence Card */}
              <Card className="border-l-4 border-l-[#F59E0B]">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                      AI Intelligence
                      <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                    </h2>
                    <span className="text-[11px] font-medium text-[#9CA3AF] bg-[#F9FAFB] px-2 py-1 rounded-full border border-[#E5E7EB]">
                      {aiList.length} active signals
                    </span>
                  </div>
                  <div className="flex flex-col gap-3">
                    {aiList.slice(0, 2).map((ai) => (
                      <div key={ai.id} className={`border rounded-lg p-3 ${aiTypeColors[ai.type]}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wide">{aiTypeLabels[ai.type]}</span>
                          <span className="text-[11px]">{ai.time}</span>
                        </div>
                        <p className="text-[13px] font-medium mb-1">{ai.title}</p>
                        <p className="text-[12px] opacity-80 mb-2">{ai.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px]">Confidence: {Math.round(ai.confidence * 100)}%</span>
                          {ai.actionable && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleApproveAI(ai.id)}
                                className="px-2 py-1 text-[11px] font-medium bg-white rounded-md hover:bg-[#F9FAFB] transition-colors"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleDismissAI(ai.id)}
                                className="px-2 py-1 text-[11px] font-medium bg-white/50 rounded-md hover:bg-white transition-colors"
                              >
                                Dismiss
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setActiveTab("AI Insights")}
                    className="w-full mt-3 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors py-2 rounded-lg hover:bg-[#EFF6FF]"
                  >
                    View all AI insights →
                  </button>
                </div>
              </Card>

              {/* Quick Actions Card */}
              <Card>
                <div className="p-5">
                  <h2 className="text-[14px] font-semibold text-[#1F2937] mb-3 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#2563EB]" />
                    Quick Actions
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Send Email", icon: Mail, color: "text-[#2563EB]" },
                      { label: "Schedule Call", icon: Calendar, color: "text-[#7C3AED]" },
                      { label: "Add to Deal", icon: Building2, color: "text-[#22C55E]" },
                      { label: "Create Task", icon: Check, color: "text-[#F59E0B]" },
                      { label: "Add Note", icon: FileText, color: "text-[#6B7280]" },
                      { label: "Share", icon: Share2, color: "text-[#2563EB]" },
                    ].map((action) => (
                      <button
                        key={action.label}
                        className="flex items-center gap-2 px-3 py-2.5 text-[13px] font-medium text-[#374151] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg hover:bg-white hover:shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all"
                      >
                        <action.icon className={`w-4 h-4 ${action.color}`} />
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Related Summary */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-[#6B7280]" />
                      Related Entities
                    </h2>
                    <button
                      onClick={() => setActiveTab("Related")}
                      className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                    >
                      View All
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {relatedEntities.slice(0, 3).map((rel) => (
                      <div key={rel.id} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-[#F9FAFB] transition-colors cursor-pointer">
                        <div className="w-8 h-8 rounded-lg bg-[#F3F4F6] flex items-center justify-center text-[11px] font-bold text-[#6B7280]">
                          {rel.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[#1F2937] truncate">{rel.name}</p>
                          <p className="text-[11px] text-[#9CA3AF]">{rel.subtitle}</p>
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: rel.statusColor }}>
                          {rel.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "Activity" && (
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-8 flex flex-col gap-4">
              {/* Add Note */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#6B7280]" />
                      Add Note
                    </h2>
                    <button
                      onClick={() => setShowAddNote(!showAddNote)}
                      className="text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                    >
                      {showAddNote ? "Cancel" : "Write"}
                    </button>
                  </div>
                  {showAddNote && (
                    <div className="flex flex-col gap-3">
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Write a note about this entity..."
                        className="w-full h-24 p-3 text-[13px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 resize-none"
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button className="p-1.5 text-[#9CA3AF] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                            <Paperclip className="w-4 h-4" />
                          </button>
                          <button className="p-1.5 text-[#9CA3AF] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                            <Tag className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={handleAddNote}
                          disabled={!noteText.trim()}
                          className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          <Send className="w-4 h-4" />
                          Add Note
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Full Timeline */}
              <Card>
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[14px] font-semibold text-[#1F2937] flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#6B7280]" />
                      Activity Timeline
                    </h2>
                    <div className="flex items-center gap-2">
                      <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md hover:bg-white transition-colors">
                        <Filter className="w-3.5 h-3.5" />
                        Filter
                      </button>
                      <button className="p-1.5 text-[#9CA3AF] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    {localTimeline.map((ev) => (
                      <div key={ev.id} className="group">
                        <div className="flex items-start gap-3 py-3 px-3 rounded-lg hover:bg-[#F9FAFB] transition-colors">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${typeColors[ev.type]}`}>
                            {typeIcons[ev.type]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-[13px] font-medium text-[#1F2937]">{ev.title}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] text-[#9CA3AF]">{ev.time}</span>
                                <button
                                  onClick={() => toggleEvent(ev.id)}
                                  className="p-1 text-[#9CA3AF] hover:text-[#374151] rounded-md transition-colors"
                                >
                                  {expandedEvents.has(ev.id) ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-[#9CA3AF] bg-[#F9FAFB] px-1.5 py-0.5 rounded border border-[#E5E7EB]">{ev.source}</span>
                              <span className="text-[11px] text-[#9CA3AF]">· {ev.actor}</span>
                            </div>
                            {expandedEvents.has(ev.id) && (
                              <div className="mt-2 p-3 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB]">
                                <p className="text-[13px] text-[#374151]">{ev.description}</p>
                                <div className="flex items-center gap-2 mt-3">
                                  <button className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#374151] bg-white border border-[#E5E7EB] rounded-md hover:bg-[#F9FAFB] transition-colors">
                                    <Copy className="w-3 h-3" />
                                    Copy
                                  </button>
                                  <button className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#374151] bg-white border border-[#E5E7EB] rounded-md hover:bg-[#F9FAFB] transition-colors">
                                    <Share2 className="w-3 h-3" />
                                    Share
                                  </button>
                                  {ev.type === "ai" && (
                                    <button className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors">
                                      <ThumbsUp className="w-3 h-3" />
                                      Helpful
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="ml-7 border-l border-[#E5E7EB] pl-6 h-4" />
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-span-4">
              <Card>
                <div className="p-5">
                  <h2 className="text-[14px] font-semibold text-[#1F2937] mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#6B7280]" />
                    Activity Breakdown
                  </h2>
                  <div className="flex flex-col gap-3">
                    {[
                      { label: "Emails", count: 12, color: "#2563EB" },
                      { label: "Meetings", count: 3, color: "#7C3AED" },
                      { label: "Notes", count: 8, color: "#6B7280" },
                      { label: "Support Tickets", count: 1, color: "#EF4444" },
                      { label: "System Events", count: 4, color: "#22C55E" },
                      { label: "AI Insights", count: 2, color: "#F59E0B" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[13px] text-[#374151] flex-1">{item.label}</span>
                        <span className="text-[13px] font-medium text-[#1F2937]">{item.count}</span>
                        <div className="w-24 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${Math.min((item.count / 12) * 100, 100)}%`, backgroundColor: item.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "Related" && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-[320px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search related entities..."
                  className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                {relatedTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setRelatedFilter(type)}
                    className={`px-3 py-2 text-[13px] font-medium rounded-lg transition-all ${
                      relatedFilter === type
                        ? "bg-[#2563EB] text-white"
                        : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <button className="inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors ml-auto">
                <Plus className="w-4 h-4" />
                Add Related
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {relatedFiltered.map((rel) => (
                <Card key={rel.id} className="hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] hover:-translate-y-px transition-all duration-150 cursor-pointer">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F3F4F6] flex items-center justify-center text-[13px] font-bold text-[#6B7280]">
                          {rel.initials}
                        </div>
                        <div>
                          <p className="text-[14px] font-semibold text-[#1F2937]">{rel.name}</p>
                          <p className="text-[12px] text-[#9CA3AF]">{rel.subtitle}</p>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: rel.statusColor }}>
                        {rel.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <span className="text-[11px] text-[#6B7280] bg-[#F9FAFB] px-2 py-1 rounded border border-[#E5E7EB] capitalize">
                        {rel.type}
                      </span>
                      <button className="ml-auto p-1.5 text-[#9CA3AF] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 text-[#9CA3AF] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Files" && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="relative w-[320px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search files..."
                  className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
              </div>
              <button className="inline-flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors">
                <Plus className="w-4 h-4" />
                Upload File
              </button>
            </div>

            <Card>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Paperclip className="w-4 h-4 text-[#6B7280]" />
                  <h2 className="text-[14px] font-semibold text-[#1F2937]">Attached Files</h2>
                  <span className="text-[11px] text-[#9CA3AF] bg-[#F9FAFB] px-2 py-0.5 rounded-full border border-[#E5E7EB]">{attachedFiles.length} files</span>
                </div>
                <div className="flex flex-col gap-2">
                  {attachedFiles.map((file) => (
                    <div key={file.id} className="flex items-center justify-between py-3 px-4 rounded-lg border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-[#1F2937]">{file.name}</p>
                          <p className="text-[11px] text-[#9CA3AF]">{file.size} · {file.type} · {file.uploadedBy} · {file.uploadedAt}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-[#6B7280] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "AI Insights" && (
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-8 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#F59E0B]" />
                  <h2 className="text-[16px] font-semibold text-[#1F2937]">AI Insights</h2>
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-[#6B7280] hover:text-[#2563EB] hover:bg-[#EFF6FF] rounded-md transition-colors">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button className="px-3 py-2 text-[13px] font-medium text-[#6B7280] bg-white border border-[#E5E7EB] rounded-md hover:bg-[#F9FAFB] transition-colors">
                    <Filter className="w-3.5 h-3.5 inline mr-1" />
                    Filter
                  </button>
                </div>
              </div>

              {aiList.length === 0 ? (
                <Card>
                  <div className="p-10 text-center">
                    <Sparkles className="w-10 h-10 text-[#9CA3AF] mx-auto mb-3" />
                    <p className="text-[16px] font-medium text-[#6B7280] mb-1">No active AI insights</p>
                    <p className="text-[13px] text-[#9CA3AF]">The AI is monitoring. New insights will appear here.</p>
                  </div>
                </Card>
              ) : (
                aiList.map((ai) => (
                  <Card key={ai.id} className="border-l-4 border-l-[#F59E0B]">
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${aiTypeColors[ai.type]}`}>
                            {aiTypeLabels[ai.type]}
                          </span>
                          <span className="text-[11px] text-[#9CA3AF]">{ai.time} · {ai.source}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-[11px] font-medium text-[#6B7280]">Confidence: {Math.round(ai.confidence * 100)}%</span>
                        </div>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#1F2937] mb-2">{ai.title}</h3>
                      <p className="text-[13px] text-[#6B7280] mb-4">{ai.description}</p>
                      <div className="flex items-center gap-2">
                        {ai.actionable && (
                          <>
                            <button
                              onClick={() => handleApproveAI(ai.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Approve
                            </button>
                            <button
                              onClick={() => handleDismissAI(ai.id)}
                              className="px-3 py-1.5 text-[13px] font-medium text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md hover:bg-[#F3F4F6] transition-colors"
                            >
                              Dismiss
                            </button>
                            <button className="px-3 py-1.5 text-[13px] font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-md hover:bg-[#F9FAFB] transition-colors">
                              Modify
                            </button>
                          </>
                        )}
                        <button className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors">
                          <ThumbsUp className="w-3.5 h-3.5" />
                          Helpful
                        </button>
                        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md hover:bg-[#F3F4F6] transition-colors">
                          <ThumbsDown className="w-3.5 h-3.5" />
                          Not helpful
                        </button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>

            <div className="col-span-4 flex flex-col gap-5">
              <Card>
                <div className="p-5">
                  <h2 className="text-[14px] font-semibold text-[#1F2937] mb-4 flex items-center gap-2">
                    <Bot className="w-4 h-4 text-[#7C3AED]" />
                    AI Model Info
                  </h2>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between py-2 border-b border-[#F3F4F6]">
                      <span className="text-[13px] text-[#6B7280]">Model</span>
                      <span className="text-[13px] font-medium text-[#1F2937]">GPT-4o Mini</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-[#F3F4F6]">
                      <span className="text-[13px] text-[#6B7280]">Confidence Threshold</span>
                      <span className="text-[13px] font-medium text-[#1F2937]">70%</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-[#F3F4F6]">
                      <span className="text-[13px] text-[#6B7280]">Auto-approve</span>
                      <span className="text-[13px] font-medium text-[#22C55E]">Enabled (85%+)</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-[13px] text-[#6B7280]">Last Analysis</span>
                      <span className="text-[13px] font-medium text-[#1F2937]">2 min ago</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="p-5">
                  <h2 className="text-[14px] font-semibold text-[#1F2937] mb-4 flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#F59E0B]" />
                    Feedback History
                  </h2>
                  <div className="flex flex-col gap-2">
                    {[
                      { label: "Helpful", count: 38, color: "#22C55E" },
                      { label: "Not helpful", count: 5, color: "#EF4444" },
                      { label: "Dismissed", count: 9, color: "#9CA3AF" },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-[13px] text-[#374151] flex-1">{item.label}</span>
                        <span className="text-[13px] font-medium text-[#1F2937]">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
