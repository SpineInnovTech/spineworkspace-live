"use client";

import { useState, useMemo } from "react";
import {
  Users,
  Building2,
  Handshake,
  Ticket,
  FileText,
  Megaphone,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  AlertCircle,
  CircleDot,
  ChevronDown,
  RefreshCw,
  Plug,
  Unplug,
  Sparkles,
  Edit3,
  Eye,
  Trash2,
  ArrowRight,
  Copy,
  ExternalLink,
  Tag,
  BarChart3,
} from "lucide-react";

type EntityType = "contacts" | "companies" | "deals" | "tickets" | "content" | "campaigns";

type EntityStatus = "active" | "pending" | "closed" | "archived" | "draft" | "running" | "paused" | "resolved" | "open" | "hot" | "warm" | "cold";

type AIStatus = "analyzing" | "enriched" | "flagged" | "idle" | "syncing";

interface Entity {
  id: string;
  type: EntityType;
  name: string;
  status: EntityStatus;
  aiStatus: AIStatus;
  updatedAt: string;
  tags: string[];
  // Cross-tool data — mixed in one view
  crmScore?: number;
  emailCount?: number;
  lastEmail?: string;
  meetingNotes?: string;
  supportTickets?: number;
  openTicketPriority?: "low" | "medium" | "high" | null;
  dealValue?: number;
  dealStage?: string;
  companyName?: string;
  contactCount?: number;
  industry?: string;
  contentStatus?: string;
  campaignReach?: number;
  campaignClicks?: number;
  ticketSubject?: string;
  ticketRequester?: string;
  assignedTo?: string;
  sourceTool: string;
  connectedTools: string[];
  confidenceScore?: number;
}

const ENTITY_TYPE_META: Record<
  EntityType,
  { label: string; icon: React.ReactNode; color: string; bg: string; border: string; dot: string }
> = {
  contacts: {
    label: "Contacts",
    icon: <Users className="w-4 h-4" />,
    color: "text-[#2563EB]",
    bg: "bg-[#EFF6FF]",
    border: "border-[#BFDBFE]",
    dot: "bg-[#2563EB]",
  },
  companies: {
    label: "Companies",
    icon: <Building2 className="w-4 h-4" />,
    color: "text-[#7C3AED]",
    bg: "bg-[#F5F3FF]",
    border: "border-[#DDD6FE]",
    dot: "bg-[#7C3AED]",
  },
  deals: {
    label: "Deals",
    icon: <Handshake className="w-4 h-4" />,
    color: "text-[#059669]",
    bg: "bg-[#ECFDF5]",
    border: "border-[#A7F3D0]",
    dot: "bg-[#059669]",
  },
  tickets: {
    label: "Tickets",
    icon: <Ticket className="w-4 h-4" />,
    color: "text-[#D97706]",
    bg: "bg-[#FFFBEB]",
    border: "border-[#FEF3C7]",
    dot: "bg-[#D97706]",
  },
  content: {
    label: "Content",
    icon: <FileText className="w-4 h-4" />,
    color: "text-[#DC2626]",
    bg: "bg-[#FEF2F2]",
    border: "border-[#FECACA]",
    dot: "bg-[#DC2626]",
  },
  campaigns: {
    label: "Campaigns",
    icon: <Megaphone className="w-4 h-4" />,
    color: "text-[#0891B2]",
    bg: "bg-[#ECFEFF]",
    border: "border-[#A5F3FC]",
    dot: "bg-[#0891B2]",
  },
};

const STATUS_META: Record<string, { label: string; dot: string; text: string; bg: string; border: string }> = {
  active: { label: "Active", dot: "bg-[#10B981]", text: "text-[#059669]", bg: "bg-[#ECFDF5]", border: "border-[#A7F3D0]" },
  pending: { label: "Pending", dot: "bg-[#F59E0B]", text: "text-[#D97706]", bg: "bg-[#FFFBEB]", border: "border-[#FEF3C7]" },
  closed: { label: "Closed", dot: "bg-[#6B7280]", text: "text-[#6B7280]", bg: "bg-[#F3F4F6]", border: "border-[#E5E7EB]" },
  archived: { label: "Archived", dot: "bg-[#9CA3AF]", text: "text-[#9CA3AF]", bg: "bg-[#F9FAFB]", border: "border-[#E5E7EB]" },
  draft: { label: "Draft", dot: "bg-[#9CA3AF]", text: "text-[#6B7280]", bg: "bg-[#F3F4F6]", border: "border-[#E5E7EB]" },
  running: { label: "Running", dot: "bg-[#10B981]", text: "text-[#059669]", bg: "bg-[#ECFDF5]", border: "border-[#A7F3D0]" },
  paused: { label: "Paused", dot: "bg-[#F59E0B]", text: "text-[#D97706]", bg: "bg-[#FFFBEB]", border: "border-[#FEF3C7]" },
  resolved: { label: "Resolved", dot: "bg-[#10B981]", text: "text-[#059669]", bg: "bg-[#ECFDF5]", border: "border-[#A7F3D0]" },
  open: { label: "Open", dot: "bg-[#EF4444]", text: "text-[#DC2626]", bg: "bg-[#FEF2F2]", border: "border-[#FECACA]" },
  hot: { label: "Hot", dot: "bg-[#EF4444]", text: "text-[#DC2626]", bg: "bg-[#FEF2F2]", border: "border-[#FECACA]" },
  warm: { label: "Warm", dot: "bg-[#F59E0B]", text: "text-[#D97706]", bg: "bg-[#FFFBEB]", border: "border-[#FEF3C7]" },
  cold: { label: "Cold", dot: "bg-[#3B82F6]", text: "text-[#2563EB]", bg: "bg-[#EFF6FF]", border: "border-[#BFDBFE]" },
};

const AI_META: Record<AIStatus, { label: string; color: string; anim: boolean }> = {
  analyzing: { label: "Analyzing", color: "bg-[#8B5CF6]", anim: true },
  enriched: { label: "AI Enriched", color: "bg-[#10B981]", anim: false },
  flagged: { label: "Flagged", color: "bg-[#EF4444]", anim: true },
  idle: { label: "Idle", color: "bg-[#9CA3AF]", anim: false },
  syncing: { label: "Syncing", color: "bg-[#2563EB]", anim: true },
};

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", compactDisplay: "short" }).format(n);
}

const MOCK_ENTITIES: Entity[] = [
  // Contacts
  {
    id: "c-001",
    type: "contacts",
    name: "Sarah Chen",
    status: "active",
    aiStatus: "enriched",
    updatedAt: "2 hours ago",
    tags: ["Decision Maker", "Enterprise"],
    crmScore: 92,
    emailCount: 14,
    lastEmail: "Re: Q3 proposal — looking good",
    meetingNotes: "Discussed Q3 expansion. Wants to see ROI model by Friday.",
    supportTickets: 0,
    openTicketPriority: null,
    companyName: "Acme Corp",
    dealValue: 145000,
    dealStage: "Proposal",
    sourceTool: "HubSpot",
    connectedTools: ["HubSpot", "Gmail", "Slack", "Intercom"],
    confidenceScore: 96,
  },
  {
    id: "c-002",
    type: "contacts",
    name: "Marcus Johnson",
    status: "active",
    aiStatus: "analyzing",
    updatedAt: "15 mins ago",
    tags: ["Champion", "Mid-Market"],
    crmScore: 87,
    emailCount: 8,
    lastEmail: "Follow-up: Integration timeline",
    meetingNotes: "Needs technical deep-dive with engineering team.",
    supportTickets: 1,
    openTicketPriority: "medium",
    companyName: "Brightline SaaS",
    dealValue: 62000,
    dealStage: "Discovery",
    sourceTool: "Salesforce",
    connectedTools: ["Salesforce", "Gmail", "Zoom"],
    confidenceScore: 88,
  },
  {
    id: "c-003",
    type: "contacts",
    name: "Elena Rodriguez",
    status: "pending",
    aiStatus: "flagged",
    updatedAt: "1 day ago",
    tags: ["Influencer", "Startup"],
    crmScore: 64,
    emailCount: 3,
    lastEmail: "Introduction from David",
    meetingNotes: "No meeting yet — flagged for potential duplicate record.",
    supportTickets: 0,
    openTicketPriority: null,
    companyName: "Nebula Labs",
    dealValue: 24000,
    dealStage: "Lead",
    sourceTool: "LinkedIn",
    connectedTools: ["LinkedIn", "HubSpot"],
    confidenceScore: 62,
  },
  {
    id: "c-004",
    type: "contacts",
    name: "James Park",
    status: "active",
    aiStatus: "syncing",
    updatedAt: "Just now",
    tags: ["Technical", "Enterprise"],
    crmScore: 95,
    emailCount: 22,
    lastEmail: "Security review complete",
    meetingNotes: "Security review passed. Ready for procurement.",
    supportTickets: 0,
    openTicketPriority: null,
    companyName: "GlobalFin Systems",
    dealValue: 310000,
    dealStage: "Negotiation",
    sourceTool: "Salesforce",
    connectedTools: ["Salesforce", "Gmail", "Slack", "Jira"],
    confidenceScore: 98,
  },
  // Companies
  {
    id: "co-001",
    type: "companies",
    name: "Acme Corp",
    status: "active",
    aiStatus: "enriched",
    updatedAt: "3 hours ago",
    tags: ["Enterprise", "Fintech"],
    industry: "Financial Technology",
    contactCount: 14,
    dealValue: 145000,
    supportTickets: 2,
    openTicketPriority: "high",
    sourceTool: "HubSpot",
    connectedTools: ["HubSpot", "Intercom", "Zendesk", "Stripe"],
    confidenceScore: 94,
  },
  {
    id: "co-002",
    type: "companies",
    name: "Brightline SaaS",
    status: "active",
    aiStatus: "analyzing",
    updatedAt: "45 mins ago",
    tags: ["Mid-Market", "SaaS"],
    industry: "Software",
    contactCount: 8,
    dealValue: 62000,
    supportTickets: 1,
    openTicketPriority: "medium",
    sourceTool: "Salesforce",
    connectedTools: ["Salesforce", "Zendesk"],
    confidenceScore: 89,
  },
  {
    id: "co-003",
    type: "companies",
    name: "Nebula Labs",
    status: "active",
    aiStatus: "idle",
    updatedAt: "2 days ago",
    tags: ["Startup", "AI"],
    industry: "Artificial Intelligence",
    contactCount: 3,
    dealValue: 24000,
    supportTickets: 0,
    openTicketPriority: null,
    sourceTool: "LinkedIn",
    connectedTools: ["LinkedIn", "HubSpot"],
    confidenceScore: 71,
  },
  // Deals
  {
    id: "d-001",
    type: "deals",
    name: "Acme Corp — Q3 Expansion",
    status: "hot",
    aiStatus: "enriched",
    updatedAt: "2 hours ago",
    tags: ["Enterprise", "Upsell"],
    dealValue: 145000,
    dealStage: "Proposal",
    companyName: "Acme Corp",
    contactCount: 3,
    emailCount: 14,
    lastEmail: "Re: Q3 proposal — looking good",
    sourceTool: "HubSpot",
    connectedTools: ["HubSpot", "Gmail", "Slack"],
    confidenceScore: 92,
  },
  {
    id: "d-002",
    type: "deals",
    name: "Brightline — Annual Contract",
    status: "warm",
    aiStatus: "analyzing",
    updatedAt: "45 mins ago",
    tags: ["Mid-Market", "New Business"],
    dealValue: 62000,
    dealStage: "Discovery",
    companyName: "Brightline SaaS",
    contactCount: 2,
    emailCount: 8,
    lastEmail: "Follow-up: Integration timeline",
    sourceTool: "Salesforce",
    connectedTools: ["Salesforce", "Gmail"],
    confidenceScore: 78,
  },
  {
    id: "d-003",
    type: "deals",
    name: "GlobalFin — Enterprise License",
    status: "hot",
    aiStatus: "syncing",
    updatedAt: "Just now",
    tags: ["Enterprise", "New Logo"],
    dealValue: 310000,
    dealStage: "Negotiation",
    companyName: "GlobalFin Systems",
    contactCount: 5,
    emailCount: 22,
    lastEmail: "Security review complete",
    sourceTool: "Salesforce",
    connectedTools: ["Salesforce", "Gmail", "Slack", "Jira"],
    confidenceScore: 95,
  },
  {
    id: "d-004",
    type: "deals",
    name: "Nebula Labs — Starter Pack",
    status: "cold",
    aiStatus: "flagged",
    updatedAt: "1 day ago",
    tags: ["Startup", "Self-Serve"],
    dealValue: 24000,
    dealStage: "Lead",
    companyName: "Nebula Labs",
    contactCount: 1,
    emailCount: 3,
    lastEmail: "Introduction from David",
    sourceTool: "LinkedIn",
    connectedTools: ["LinkedIn", "HubSpot"],
    confidenceScore: 55,
  },
  // Tickets
  {
    id: "t-001",
    type: "tickets",
    name: "API timeout on bulk exports",
    status: "open",
    aiStatus: "analyzing",
    updatedAt: "1 hour ago",
    tags: ["API", "Performance"],
    ticketSubject: "API timeout on bulk exports",
    ticketRequester: "Sarah Chen",
    assignedTo: "DevOps Team",
    openTicketPriority: "high",
    companyName: "Acme Corp",
    sourceTool: "Zendesk",
    connectedTools: ["Zendesk", "Jira", "Slack"],
    confidenceScore: 88,
  },
  {
    id: "t-002",
    type: "tickets",
    name: "Webhook delivery failures",
    status: "open",
    aiStatus: "enriched",
    updatedAt: "3 hours ago",
    tags: ["Integrations", "Webhook"],
    ticketSubject: "Webhook delivery failures",
    ticketRequester: "Marcus Johnson",
    assignedTo: "Platform Team",
    openTicketPriority: "medium",
    companyName: "Brightline SaaS",
    sourceTool: "Zendesk",
    connectedTools: ["Zendesk", "Jira"],
    confidenceScore: 85,
  },
  {
    id: "t-003",
    type: "tickets",
    name: "Missing invoice for March",
    status: "resolved",
    aiStatus: "idle",
    updatedAt: "2 days ago",
    tags: ["Billing", "Invoice"],
    ticketSubject: "Missing invoice for March",
    ticketRequester: "James Park",
    assignedTo: "Support Team",
    openTicketPriority: null,
    companyName: "GlobalFin Systems",
    sourceTool: "Intercom",
    connectedTools: ["Intercom", "Stripe"],
    confidenceScore: 97,
  },
  // Content
  {
    id: "cn-001",
    type: "content",
    name: "Q3 Product Launch Announcement",
    status: "draft",
    aiStatus: "analyzing",
    updatedAt: "4 hours ago",
    tags: ["Product", "Launch"],
    contentStatus: "Draft — AI suggestions pending",
    campaignReach: 0,
    campaignClicks: 0,
    sourceTool: "Notion",
    connectedTools: ["Notion", "HubSpot"],
    confidenceScore: 72,
  },
  {
    id: "cn-002",
    type: "content",
    name: "Enterprise Buyer Guide 2024",
    status: "active",
    aiStatus: "enriched",
    updatedAt: "1 day ago",
    tags: ["Guide", "Enterprise"],
    contentStatus: "Published — 3 campaigns linked",
    campaignReach: 45200,
    campaignClicks: 3840,
    sourceTool: "Notion",
    connectedTools: ["Notion", "HubSpot", "Mailchimp"],
    confidenceScore: 91,
  },
  // Campaigns
  {
    id: "cp-001",
    type: "campaigns",
    name: "Q3 Enterprise Nurture",
    status: "running",
    aiStatus: "analyzing",
    updatedAt: "30 mins ago",
    tags: ["Nurture", "Enterprise"],
    campaignReach: 12400,
    campaignClicks: 1860,
    sourceTool: "HubSpot",
    connectedTools: ["HubSpot", "Mailchimp", "LinkedIn"],
    confidenceScore: 86,
  },
  {
    id: "cp-002",
    type: "campaigns",
    name: "Product Launch Blast",
    status: "paused",
    aiStatus: "flagged",
    updatedAt: "2 hours ago",
    tags: ["Launch", "Blast"],
    campaignReach: 45200,
    campaignClicks: 3840,
    sourceTool: "Mailchimp",
    connectedTools: ["Mailchimp", "HubSpot"],
    confidenceScore: 74,
  },
  {
    id: "cp-003",
    type: "campaigns",
    name: "Re-engagement Cold List",
    status: "draft",
    aiStatus: "idle",
    updatedAt: "3 days ago",
    tags: ["Re-engagement", "Cold"],
    campaignReach: 0,
    campaignClicks: 0,
    sourceTool: "HubSpot",
    connectedTools: ["HubSpot"],
    confidenceScore: 60,
  },
];

/* ─── Sub-components ─── */

function AIIndicator({ status }: { status: AIStatus }) {
  const meta = AI_META[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6B7280]">
      <span className={`relative w-2 h-2 rounded-full ${meta.color} ${meta.anim ? "animate-pulse" : ""}`}>
        {meta.anim && (
          <span className={`absolute inset-0 rounded-full ${meta.color} opacity-40 animate-ping`} />
        )}
      </span>
      {meta.label}
    </span>
  );
}

function StatusBadge({ status }: { status: EntityStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.active;
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${meta.bg} ${meta.text} border ${meta.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function ToolBadge({ tool }: { tool: string }) {
  const colorMap: Record<string, string> = {
    HubSpot: "bg-[#FF7A59]",
    Salesforce: "bg-[#00A1E0]",
    Gmail: "bg-[#EA4335]",
    Slack: "bg-[#4A154B]",
    Intercom: "bg-[#1F8DED]",
    Zendesk: "bg-[#03363D]",
    Jira: "bg-[#0052CC]",
    Notion: "bg-[#000000]",
    Mailchimp: "bg-[#FFE01B]",
    LinkedIn: "bg-[#0A66C2]",
    Zoom: "bg-[#2D8CFF]",
    Stripe: "bg-[#635BFF]",
  };
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#374151] px-1.5 py-0.5 rounded bg-[#F3F4F6] border border-[#E5E7EB]">
      <span className={`w-1.5 h-1.5 rounded-full ${colorMap[tool] ?? "bg-[#9CA3AF]"}`} />
      {tool}
    </span>
  );
}

function ConfidenceBar({ score }: { score: number }) {
  const color = score >= 90 ? "bg-[#10B981]" : score >= 70 ? "bg-[#F59E0B]" : "bg-[#EF4444]";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${score}%` }} />
      </div>
      <span className="text-[10px] font-medium text-[#6B7280] tabular-nums">{score}%</span>
    </div>
  );
}

function ContactCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] font-semibold text-sm">
            {entity.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      {/* Cross-tool data */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-medium">{entity.emailCount}</span> emails
          <span className="text-[#9CA3AF] mx-1">·</span>
          <span className="text-[#6B7280] truncate">{entity.lastEmail}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Calendar className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="text-[#6B7280] truncate">{entity.meetingNotes}</span>
        </div>
        {entity.supportTickets !== undefined && entity.supportTickets > 0 && (
          <div className="flex items-center gap-2 text-[12px] text-[#374151]">
            <Ticket className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span className="font-medium text-[#D97706]">{entity.supportTickets} open ticket</span>
            {entity.openTicketPriority && (
              <span className="text-[10px] font-medium text-[#DC2626] px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA]">
                {entity.openTicketPriority} priority
              </span>
            )}
          </div>
        )}
        {entity.dealValue !== undefined && (
          <div className="flex items-center gap-2 text-[12px] text-[#374151]">
            <TrendingUp className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span className="font-medium">{formatCurrency(entity.dealValue)}</span>
            <span className="text-[#9CA3AF]">·</span>
            <span className="text-[#6B7280]">{entity.dealStage}</span>
          </div>
        )}
      </div>

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      {/* Connected tools */}
      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] px-2.5 py-1.5 rounded-md hover:bg-[#EFF6FF] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Eye className="w-3.5 h-3.5" /> View
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Mail className="w-3.5 h-3.5" /> Email
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#059669] hover:text-[#047857] px-2.5 py-1.5 rounded-md hover:bg-[#ECFDF5] transition-colors">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
        </button>
      </div>
    </div>
  );
}

function CompanyCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F5F3FF] flex items-center justify-center text-[#7C3AED]">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.industry}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-medium">{entity.contactCount}</span> contacts
        </div>
        {entity.dealValue !== undefined && (
          <div className="flex items-center gap-2 text-[12px] text-[#374151]">
            <TrendingUp className="w-3.5 h-3.5 text-[#9CA3AF]" />
            <span className="font-medium">{formatCurrency(entity.dealValue)}</span> pipeline
          </div>
        )}
        {entity.supportTickets !== undefined && entity.supportTickets > 0 && (
          <div className="flex items-center gap-2 text-[12px] text-[#374151]">
            <AlertCircle className="w-3.5 h-3.5 text-[#D97706]" />
            <span className="font-medium text-[#D97706]">{entity.supportTickets} open tickets</span>
            {entity.openTicketPriority && (
              <span className="text-[10px] font-medium text-[#DC2626] px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA]">
                {entity.openTicketPriority} priority
              </span>
            )}
          </div>
        )}
      </div>

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#7C3AED] hover:text-[#6D28D9] px-2.5 py-1.5 rounded-md hover:bg-[#F5F3FF] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Eye className="w-3.5 h-3.5" /> View
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Users className="w-3.5 h-3.5" /> Contacts
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#059669] hover:text-[#047857] px-2.5 py-1.5 rounded-md hover:bg-[#ECFDF5] transition-colors">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
        </button>
      </div>
    </div>
  );
}

function DealCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#ECFDF5] flex items-center justify-center text-[#059669]">
            <Handshake className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      <div className="bg-[#F9FAFB] rounded-lg p-3 mb-4 border border-[#E5E7EB]">
        <div className="text-[20px] font-bold text-[#1F2937]">{formatCurrency(entity.dealValue ?? 0)}</div>
        <div className="text-[12px] text-[#6B7280] mt-0.5">{entity.dealStage} stage</div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-medium">{entity.contactCount}</span> stakeholders
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Mail className="w-3.5 h-3.5 text-[#9CA3AF]" />
          <span className="font-medium">{entity.emailCount}</span> emails
          <span className="text-[#9CA3AF] mx-1">·</span>
          <span className="text-[#6B7280] truncate">{entity.lastEmail}</span>
        </div>
      </div>

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#059669] hover:text-[#047857] px-2.5 py-1.5 rounded-md hover:bg-[#ECFDF5] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Update Stage
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Mail className="w-3.5 h-3.5" /> Email
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] px-2.5 py-1.5 rounded-md hover:bg-[#EFF6FF] transition-colors">
          <ArrowRight className="w-3.5 h-3.5" /> Advance
        </button>
      </div>
    </div>
  );
}

function TicketCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FFFBEB] flex items-center justify-center text-[#D97706]">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.openTicketPriority && (
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${
            entity.openTicketPriority === "high"
              ? "text-[#DC2626] bg-[#FEF2F2] border-[#FECACA]"
              : "text-[#D97706] bg-[#FFFBEB] border-[#FEF3C7]"
          }`}>
            {entity.openTicketPriority} priority
          </span>
        )}
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
          Requester: <span className="font-medium">{entity.ticketRequester}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[#374151]">
          <UserIcon className="w-3.5 h-3.5 text-[#9CA3AF]" />
          Assigned: <span className="font-medium">{entity.assignedTo}</span>
        </div>
      </div>

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#D97706] hover:text-[#B45309] px-2.5 py-1.5 rounded-md hover:bg-[#FFFBEB] transition-colors">
          <MessageSquare className="w-3.5 h-3.5" /> Reply
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Assign
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#059669] hover:text-[#047857] px-2.5 py-1.5 rounded-md hover:bg-[#ECFDF5] transition-colors">
          <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
        </button>
      </div>
    </div>
  );
}

function ContentCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#FEF2F2] flex items-center justify-center text-[#DC2626]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.contentStatus}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      {entity.campaignReach !== undefined && entity.campaignReach > 0 && (
        <div className="bg-[#F9FAFB] rounded-lg p-3 mb-4 border border-[#E5E7EB]">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[16px] font-bold text-[#1F2937]">{formatNumber(entity.campaignReach)}</div>
              <div className="text-[10px] text-[#6B7280]">Reach</div>
            </div>
            <div className="w-px h-8 bg-[#E5E7EB]" />
            <div>
              <div className="text-[16px] font-bold text-[#1F2937]">{formatNumber(entity.campaignClicks ?? 0)}</div>
              <div className="text-[10px] text-[#6B7280]">Clicks</div>
            </div>
            <div className="w-px h-8 bg-[#E5E7EB]" />
            <div>
              <div className="text-[16px] font-bold text-[#059669]">
                {entity.campaignReach > 0 ? ((entity.campaignClicks ?? 0) / entity.campaignReach * 100).toFixed(1) : 0}%
              </div>
              <div className="text-[10px] text-[#6B7280]">CTR</div>
            </div>
          </div>
        </div>
      )}

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#DC2626] hover:text-[#B91C1C] px-2.5 py-1.5 rounded-md hover:bg-[#FEF2F2] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <Eye className="w-3.5 h-3.5" /> Preview
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] px-2.5 py-1.5 rounded-md hover:bg-[#EFF6FF] transition-colors">
          <Sparkles className="w-3.5 h-3.5" /> AI Polish
        </button>
      </div>
    </div>
  );
}

function CampaignCard({ entity }: { entity: Entity }) {
  return (
    <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#ECFEFF] flex items-center justify-center text-[#0891B2]">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1F2937] leading-tight">{entity.name}</h3>
            <p className="text-[12px] text-[#6B7280] mt-0.5">{entity.sourceTool}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AIIndicator status={entity.aiStatus} />
          <button className="p-1 rounded hover:bg-[#F3F4F6] text-[#9CA3AF] opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <StatusBadge status={entity.status} />
        {entity.tags.map((tag) => (
          <span key={tag} className="text-[10px] font-medium text-[#6B7280] px-1.5 py-0.5 rounded bg-[#F9FAFB] border border-[#E5E7EB]">
            {tag}
          </span>
        ))}
      </div>

      {entity.status !== "draft" && entity.campaignReach !== undefined && entity.campaignReach > 0 && (
        <div className="bg-[#F9FAFB] rounded-lg p-3 mb-4 border border-[#E5E7EB]">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[16px] font-bold text-[#1F2937]">{formatNumber(entity.campaignReach)}</div>
              <div className="text-[10px] text-[#6B7280]">Reach</div>
            </div>
            <div className="w-px h-8 bg-[#E5E7EB]" />
            <div>
              <div className="text-[16px] font-bold text-[#1F2937]">{formatNumber(entity.campaignClicks ?? 0)}</div>
              <div className="text-[10px] text-[#6B7280]">Clicks</div>
            </div>
            <div className="w-px h-8 bg-[#E5E7EB]" />
            <div>
              <div className="text-[16px] font-bold text-[#059669]">
                {entity.campaignReach > 0 ? ((entity.campaignClicks ?? 0) / entity.campaignReach * 100).toFixed(1) : 0}%
              </div>
              <div className="text-[10px] text-[#6B7280]">CTR</div>
            </div>
          </div>
        </div>
      )}

      {entity.status === "draft" && (
        <div className="bg-[#FFFBEB] rounded-lg p-3 mb-4 border border-[#FEF3C7]">
          <div className="flex items-center gap-2 text-[12px] text-[#D97706]">
            <Clock className="w-3.5 h-3.5" />
            Not yet launched — review before publishing
          </div>
        </div>
      )}

      <ConfidenceBar score={entity.confidenceScore ?? 0} />

      <div className="flex items-center gap-1.5 mt-3 mb-4 flex-wrap">
        {entity.connectedTools.map((tool) => (
          <ToolBadge key={tool} tool={tool} />
        ))}
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-[#F3F4F6]">
        {entity.status === "draft" || entity.status === "paused" ? (
          <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#059669] hover:text-[#047857] px-2.5 py-1.5 rounded-md hover:bg-[#ECFDF5] transition-colors">
            <CheckCircle2 className="w-3.5 h-3.5" /> Launch
          </button>
        ) : (
          <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#D97706] hover:text-[#B45309] px-2.5 py-1.5 rounded-md hover:bg-[#FFFBEB] transition-colors">
            <PauseIcon className="w-3.5 h-3.5" /> Pause
          </button>
        )}
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#374151] px-2.5 py-1.5 rounded-md hover:bg-[#F9FAFB] transition-colors">
          <BarChart3 className="w-3.5 h-3.5" /> Stats
        </button>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] px-2.5 py-1.5 rounded-md hover:bg-[#EFF6FF] transition-colors">
          <Edit3 className="w-3.5 h-3.5" /> Edit
        </button>
      </div>
    </div>
  );
}

/* Small helper icons not in Lucide that we need */ function UserIcon({ className }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function PauseIcon({ className }: { className?: string }) { return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>; }

function EntityCard({ entity }: { entity: Entity }) {
  switch (entity.type) {
    case "contacts": return <ContactCard entity={entity} />;
    case "companies": return <CompanyCard entity={entity} />;
    case "deals": return <DealCard entity={entity} />;
    case "tickets": return <TicketCard entity={entity} />;
    case "content": return <ContentCard entity={entity} />;
    case "campaigns": return <CampaignCard entity={entity} />;
    default: return null;
  }
}

export default function EntitiesBrowserPage() {
  const [activeType, setActiveType] = useState<EntityType>("contacts");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [aiFilter, setAiFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEntities, setSelectedEntities] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const entityTypes = useMemo(() => Object.keys(ENTITY_TYPE_META) as EntityType[], []);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    entityTypes.forEach((t) => { c[t] = MOCK_ENTITIES.filter((e) => e.type === t).length; });
    return c;
  }, [entityTypes]);

  const filteredEntities = useMemo(() => {
    return MOCK_ENTITIES.filter((e) => {
      if (e.type !== activeType) return false;
      if (searchQuery && !e.name.toLowerCase().includes(searchQuery.toLowerCase()) && !e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))) return false;
      if (statusFilter !== "all" && e.status !== statusFilter) return false;
      if (aiFilter !== "all" && e.aiStatus !== aiFilter) return false;
      return true;
    });
  }, [activeType, searchQuery, statusFilter, aiFilter]);

  const allStatuses = useMemo(() => {
    const s = new Set<string>();
    MOCK_ENTITIES.filter((e) => e.type === activeType).forEach((e) => s.add(e.status));
    return Array.from(s);
  }, [activeType]);

  const allAIStatuses = useMemo(() => {
    const s = new Set<string>();
    MOCK_ENTITIES.filter((e) => e.type === activeType).forEach((e) => s.add(e.aiStatus));
    return Array.from(s);
  }, [activeType]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedEntities);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedEntities(next);
  };

  const selectAll = () => {
    if (selectedEntities.size === filteredEntities.length) {
      setSelectedEntities(new Set());
    } else {
      setSelectedEntities(new Set(filteredEntities.map((e) => e.id)));
    }
  };

  return (
    <div className="px-6 py-5">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-bold text-[#1F2937]">Entity Browser</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Browse, manage, and act on any entity across all connected tools
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 text-[13px] font-medium text-[#6B7280] hover:text-[#374151] px-3 py-2 rounded-md hover:bg-white border border-[#E5E7EB] transition-colors">
            <RefreshCw className="w-4 h-4" /> Sync
          </button>
          <button className="flex items-center gap-2 text-[13px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors">
            <Plus className="w-4 h-4" /> New Entity
          </button>
        </div>
      </div>

      {/* Entity Type Tabs */}
      <div className="flex items-center gap-1 mb-5 bg-white rounded-xl border border-[#E5E7EB] p-1 shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-x-auto">
        {entityTypes.map((type) => {
          const meta = ENTITY_TYPE_META[type];
          const isActive = activeType === type;
          return (
            <button
              key={type}
              onClick={() => { setActiveType(type); setSelectedEntities(new Set()); setStatusFilter("all"); setAiFilter("all"); }}
              className={`relative flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-all whitespace-nowrap ${
                isActive
                  ? `${meta.bg} ${meta.color} border ${meta.border}`
                  : "text-[#6B7280] hover:text-[#374151] hover:bg-[#F9FAFB]"
              }`}
            >
              {meta.icon}
              {meta.label}
              <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                isActive ? "bg-white/70" : "bg-[#F3F4F6] text-[#6B7280]"
              }`}>
                {counts[type] ?? 0}
              </span>
              {isActive && (
                <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${meta.dot} translate-y-1`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder={`Search ${ENTITY_TYPE_META[activeType].label.toLowerCase()}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[13px] bg-white border border-[#D1D5DB] rounded-md text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 text-[13px] font-medium px-3 py-2 rounded-md border transition-colors ${
            showFilters
              ? "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]"
              : "bg-white text-[#6B7280] border-[#E5E7EB] hover:text-[#374151]"
          }`}
        >
          <Filter className="w-4 h-4" />
          Filters
          {(statusFilter !== "all" || aiFilter !== "all") && (
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
          )}
        </button>

        <div className="flex-1" />

        <div className="flex items-center gap-1 bg-white border border-[#E5E7EB] rounded-md p-0.5">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded ${viewMode === "grid" ? "bg-[#F3F4F6] text-[#1F2937]" : "text-[#9CA3AF] hover:text-[#6B7280]"}`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded ${viewMode === "list" ? "bg-[#F3F4F6] text-[#1F2937]" : "text-[#9CA3AF] hover:text-[#6B7280]"}`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>

        {selectedEntities.size > 0 && (
          <div className="flex items-center gap-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-md px-3 py-2">
            <span className="text-[13px] font-medium text-[#2563EB]">{selectedEntities.size} selected</span>
            <button className="text-[12px] text-[#6B7280] hover:text-[#374151] flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
            <button className="text-[12px] text-[#6B7280] hover:text-[#374151] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> Tag
            </button>
          </div>
        )}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-4 mb-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 text-[13px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md px-3 text-[#1F2937] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="all">All</option>
                {allStatuses.map((s) => (
                  <option key={s} value={s}>{STATUS_META[s]?.label ?? s}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">AI</span>
              <select
                value={aiFilter}
                onChange={(e) => setAiFilter(e.target.value)}
                className="h-9 text-[13px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md px-3 text-[#1F2937] focus:outline-none focus:border-[#2563EB]"
              >
                <option value="all">All</option>
                {allAIStatuses.map((s) => (
                  <option key={s} value={s}>{AI_META[s as AIStatus]?.label ?? s}</option>
                ))}
              </select>
            </div>
            <div className="flex-1" />
            <button
              onClick={() => { setStatusFilter("all"); setAiFilter("all"); }}
              className="text-[12px] text-[#6B7280] hover:text-[#374151] underline"
            >
              Clear filters
            </button>
          </div>
        </div>
      )}

      {/* Results summary */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-[13px] text-[#6B7280]">
          Showing <span className="font-medium text-[#1F2937]">{filteredEntities.length}</span> {ENTITY_TYPE_META[activeType].label.toLowerCase()}
        </div>
        <div className="flex items-center gap-2">
          <button className="text-[12px] text-[#6B7280] hover:text-[#374151] flex items-center gap-1 px-2 py-1 rounded hover:bg-[#F9FAFB] transition-colors">
            <Sparkles className="w-3.5 h-3.5" /> AI Suggestions
          </button>
        </div>
      </div>

      {/* Entity Grid / List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredEntities.map((entity) => (
            <EntityCard key={entity.id} entity={entity} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={filteredEntities.length > 0 && selectedEntities.size === filteredEntities.length}
                    onChange={selectAll}
                    className="w-4 h-4 rounded border-[#D1D5DB] text-[#2563EB] focus:ring-[#2563EB]"
                  />
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">Name</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">AI</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">Tools</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide">Updated</th>
                <th className="px-4 py-3 text-[11px] font-semibold text-[#6B7280] uppercase tracking-wide w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {filteredEntities.map((entity) => (
                <tr key={entity.id} className="hover:bg-[#F9FAFB] transition-colors">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedEntities.has(entity.id)}
                      onChange={() => toggleSelect(entity.id)}
                      className="w-4 h-4 rounded border-[#D1D5DB] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${ENTITY_TYPE_META[entity.type].bg} ${ENTITY_TYPE_META[entity.type].color}`}>
                        {ENTITY_TYPE_META[entity.type].icon}
                      </div>
                      <div>
                        <div className="text-[13px] font-medium text-[#1F2937]">{entity.name}</div>
                        <div className="text-[11px] text-[#6B7280]">{entity.companyName ?? entity.tags.join(", ")}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={entity.status} />
                  </td>
                  <td className="px-4 py-3">
                    <AIIndicator status={entity.aiStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {entity.connectedTools.slice(0, 3).map((tool) => (
                        <ToolBadge key={tool} tool={tool} />
                      ))}
                      {entity.connectedTools.length > 3 && (
                        <span className="text-[10px] text-[#6B7280]">+{entity.connectedTools.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#6B7280]">{entity.updatedAt}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 rounded hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Empty state */}
      {filteredEntities.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-[#F3F4F6] flex items-center justify-center mb-4">
            <Search className="w-7 h-7 text-[#9CA3AF]" />
          </div>
          <h3 className="text-[16px] font-semibold text-[#1F2937] mb-1">No entities found</h3>
          <p className="text-[13px] text-[#6B7280] max-w-[320px]">
            Try adjusting your search or filters, or create a new entity to get started.
          </p>
          <button className="mt-4 flex items-center gap-2 text-[13px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-4 py-2 rounded-md transition-colors">
            <Plus className="w-4 h-4" /> New {ENTITY_TYPE_META[activeType].label}
          </button>
        </div>
      )}
    </div>
  );
}
