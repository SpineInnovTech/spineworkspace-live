"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  BookOpen,
  Brain,
  Database,
  Zap,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Edit3,
  Link2,
  Tag,
  ChevronDown,
  MoreHorizontal,
  MessageSquare,
  FileText,
  User,
  Building2,
  ShoppingCart,
  TicketCheck,
  Mail,
  BarChart3,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
  ArrowRight,
  Trash2,
  Pin,
  ExternalLink,
  GitBranch,
  Layers,
} from "lucide-react";

/* ─── Types ─── */

type MemoryType = "conversation" | "event" | "document" | "email" | "note";
type EntityType = "contact" | "company" | "deal" | "ticket" | "campaign";
type SignalType = "insight" | "alert" | "suggestion" | "pattern";
type ProposalStatus = "pending" | "approved" | "rejected";

interface MemoryItem {
  id: string;
  type: MemoryType;
  title: string;
  source: string;
  timestamp: string;
  excerpt: string;
  entities: { name: string; type: EntityType }[];
  confidence: number; // 0-100
  pinned: boolean;
  aiEnriched: boolean;
}

interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  tags: string[];
  lastEdited: string;
  author: string;
  views: number;
  linkedEntities: { name: string; type: EntityType }[];
  aiSummary?: string;
}

interface EntityNode {
  id: string;
  name: string;
  type: EntityType;
  connections: number;
  lastActive: string;
  dataSources: string[];
  aiSignal?: string;
}

interface IntelligenceSignal {
  id: string;
  type: SignalType;
  title: string;
  description: string;
  entity: string;
  entityType: EntityType;
  confidence: number;
  timestamp: string;
  read: boolean;
}

interface AIProposal {
  id: string;
  title: string;
  description: string;
  entity: string;
  entityType: EntityType;
  confidence: number;
  status: ProposalStatus;
  timestamp: string;
  dataSources: string[];
}

/* ─── Mock Data ─── */

const memoryItems: MemoryItem[] = [
  {
    id: "m1",
    type: "conversation",
    title: "Q2 Renewal Discussion — Acme Corp",
    source: "HubSpot",
    timestamp: "2 hours ago",
    excerpt:
      "VP of Engineering expressed concern about API latency. Success team committed to a 48-hour response SLA on critical tickets.",
    entities: [
      { name: "Acme Corp", type: "company" },
      { name: "Sarah Chen", type: "contact" },
    ],
    confidence: 94,
    pinned: true,
    aiEnriched: true,
  },
  {
    id: "m2",
    type: "email",
    title: "RE: Integration Requirements — HealthBridge",
    source: "Gmail",
    timestamp: "5 hours ago",
    excerpt:
      "CTO needs custom webhook support for Epic EHR. Estimated timeline: 3 weeks. Budget approved for $15k custom work.",
    entities: [
      { name: "HealthBridge", type: "company" },
      { name: "Dr. Mark Liu", type: "contact" },
      { name: "Integration Project", type: "deal" },
    ],
    confidence: 89,
    pinned: false,
    aiEnriched: true,
  },
  {
    id: "m3",
    type: "event",
    title: "Support Ticket #4481 Escalated",
    source: "Zendesk",
    timestamp: "8 hours ago",
    excerpt:
      "Customer reported data sync failure between Salesforce and internal CRM. Engineering triaged as P1.",
    entities: [
      { name: "DataSync Ticket #4481", type: "ticket" },
      { name: "Salesforce", type: "company" },
    ],
    confidence: 97,
    pinned: false,
    aiEnriched: true,
  },
  {
    id: "m4",
    type: "note",
    title: "Competitive Intelligence — Vercel vs Netlify",
    source: "Notion",
    timestamp: "1 day ago",
    excerpt:
      "Vercel's new edge functions pricing undercuts us by 18% on high-volume tiers. Product team to evaluate response.",
    entities: [
      { name: "Vercel", type: "company" },
      { name: "Netlify", type: "company" },
    ],
    confidence: 85,
    pinned: true,
    aiEnriched: false,
  },
  {
    id: "m5",
    type: "document",
    title: "Q2 Marketing Campaign Brief — Cloud Launch",
    source: "Google Drive",
    timestamp: "2 days ago",
    excerpt:
      "Target persona: mid-market SaaS CTOs. Channels: LinkedIn, dev.to, podcast sponsorships. Budget: $120k.",
    entities: [
      { name: "Cloud Launch", type: "campaign" },
      { name: "Acme Corp", type: "company" },
    ],
    confidence: 91,
    pinned: false,
    aiEnriched: true,
  },
  {
    id: "m6",
    type: "conversation",
    title: "Sales Call — NexGen Systems",
    source: "Gong",
    timestamp: "3 days ago",
    excerpt:
      "Decision maker confirmed budget of $240k ARR. Objection: need SOC 2 Type II report by June 15.",
    entities: [
      { name: "NexGen Systems", type: "company" },
      { name: "James Park", type: "contact" },
      { name: "NexGen Deal", type: "deal" },
    ],
    confidence: 92,
    pinned: false,
    aiEnriched: true,
  },
];

const knowledgeArticles: KnowledgeArticle[] = [
  {
    id: "k1",
    title: "Sales Playbook: Enterprise Negotiation",
    category: "Sales",
    tags: ["negotiation", "enterprise", "pricing"],
    lastEdited: "2 days ago",
    author: "Alicia Torres",
    views: 342,
    linkedEntities: [
      { name: "NexGen Deal", type: "deal" },
      { name: "Acme Corp", type: "company" },
    ],
    aiSummary:
      "Key tactics: anchor high, use case studies, offer pilot programs. Average deal size increase: 23%.",
  },
  {
    id: "k2",
    title: "Onboarding Runbook — New Hires",
    category: "HR",
    tags: ["onboarding", "HR", "checklist"],
    lastEdited: "1 week ago",
    author: "Marcus Webb",
    views: 891,
    linkedEntities: [
      { name: "Sarah Chen", type: "contact" },
      { name: "HealthBridge", type: "company" },
    ],
    aiSummary:
      "5-day structured onboarding. Day 1: tools access. Day 2-3: shadowing. Day 4-5: first task assignment.",
  },
  {
    id: "k3",
    title: "API Rate Limiting & Throttling Guide",
    category: "Engineering",
    tags: ["API", "performance", "engineering"],
    lastEdited: "3 days ago",
    author: "Priya Nandakumar",
    views: 156,
    linkedEntities: [
      { name: "DataSync Ticket #4481", type: "ticket" },
    ],
    aiSummary:
      "Burst limits: 100 req/s. Sustained: 60 req/s. Use exponential backoff with jitter. Retry-After header respected.",
  },
  {
    id: "k4",
    title: "Customer Health Scoring Model",
    category: "Customer Success",
    tags: ["health-score", "CS", "metrics"],
    lastEdited: "5 days ago",
    author: "David Kim",
    views: 567,
    linkedEntities: [
      { name: "Acme Corp", type: "company" },
      { name: "NexGen Systems", type: "company" },
    ],
  },
  {
    id: "k5",
    title: "Q2 Competitive Battle Cards",
    category: "Product",
    tags: ["competitive", "product", "strategy"],
    lastEdited: "1 day ago",
    author: "Emily Zhang",
    views: 203,
    linkedEntities: [
      { name: "Vercel", type: "company" },
      { name: "Netlify", type: "company" },
    ],
  },
];

const entityNodes: EntityNode[] = [
  {
    id: "e1",
    name: "Acme Corp",
    type: "company",
    connections: 12,
    lastActive: "2 hours ago",
    dataSources: ["HubSpot", "Zendesk", "Slack"],
    aiSignal: "Health score declining",
  },
  {
    id: "e2",
    name: "Sarah Chen",
    type: "contact",
    connections: 4,
    lastActive: "2 hours ago",
    dataSources: ["HubSpot", "Gmail"],
  },
  {
    id: "e3",
    name: "NexGen Deal",
    type: "deal",
    connections: 3,
    lastActive: "3 days ago",
    dataSources: ["HubSpot", "Gong"],
    aiSignal: "High probability to close",
  },
  {
    id: "e4",
    name: "DataSync Ticket #4481",
    type: "ticket",
    connections: 2,
    lastActive: "8 hours ago",
    dataSources: ["Zendesk", "Salesforce"],
    aiSignal: "P1 — needs attention",
  },
  {
    id: "e5",
    name: "Cloud Launch",
    type: "campaign",
    connections: 5,
    lastActive: "2 days ago",
    dataSources: ["Notion", "Google Ads"],
  },
  {
    id: "e6",
    name: "HealthBridge",
    type: "company",
    connections: 3,
    lastActive: "5 hours ago",
    dataSources: ["Gmail", "HubSpot"],
  },
  {
    id: "e7",
    name: "James Park",
    type: "contact",
    connections: 2,
    lastActive: "3 days ago",
    dataSources: ["Gong", "HubSpot"],
  },
  {
    id: "e8",
    name: "Integration Project",
    type: "deal",
    connections: 2,
    lastActive: "5 hours ago",
    dataSources: ["Gmail", "Jira"],
  },
];

const intelligenceSignals: IntelligenceSignal[] = [
  {
    id: "s1",
    type: "alert",
    title: "Acme Corp health score dropped 21%",
    description:
      "Open cases increased from 1 to 3. Last touchpoint was 12 days ago. Renewal in 45 days.",
    entity: "Acme Corp",
    entityType: "company",
    confidence: 94,
    timestamp: "2 hours ago",
    read: false,
  },
  {
    id: "s2",
    type: "insight",
    title: "NexGen Deal: conversation sentiment trending positive",
    description:
      "Gong analysis shows 78% positive sentiment in last 3 calls. Budget confirmed. Objection: SOC 2 timing.",
    entity: "NexGen Deal",
    entityType: "deal",
    confidence: 89,
    timestamp: "3 days ago",
    read: false,
  },
  {
    id: "s3",
    type: "suggestion",
    title: "Re-engage HealthBridge CTO",
    description:
      "Dr. Mark Liu has not been contacted in 14 days. Custom webhook integration is a blocker. Suggest scheduling technical review.",
    entity: "HealthBridge",
    entityType: "company",
    confidence: 87,
    timestamp: "5 hours ago",
    read: true,
  },
  {
    id: "s4",
    type: "pattern",
    title: "3 customers reported similar sync issues this week",
    description:
      "Salesforce → CRM sync failures detected in Zendesk. Root cause likely related to API v2.1 deprecation.",
    entity: "DataSync Ticket #4481",
    entityType: "ticket",
    confidence: 91,
    timestamp: "8 hours ago",
    read: false,
  },
];

const aiProposals: AIProposal[] = [
  {
    id: "p1",
    title: "Draft recovery email to Acme Corp VP",
    description:
      "AI-generated email addressing API latency concerns, proposing a technical review call, and outlining remediation steps.",
    entity: "Acme Corp",
    entityType: "company",
    confidence: 92,
    status: "pending",
    timestamp: "2 hours ago",
    dataSources: ["HubSpot", "Zendesk", "Memory"],
  },
  {
    id: "p2",
    title: "Schedule SOC 2 follow-up for NexGen",
    description:
      "Proposed calendar invite for SOC 2 Type II status review with Compliance team. Target: June 10.",
    entity: "NexGen Deal",
    entityType: "deal",
    confidence: 88,
    status: "pending",
    timestamp: "3 days ago",
    dataSources: ["Gong", "HubSpot"],
  },
  {
    id: "p3",
    title: "Escalate P1 ticket to Engineering Lead",
    description:
      "Pattern analysis suggests systemic issue. Recommend escalation with detailed context from 3 related tickets.",
    entity: "DataSync Ticket #4481",
    entityType: "ticket",
    confidence: 95,
    status: "approved",
    timestamp: "8 hours ago",
    dataSources: ["Zendesk", "Salesforce"],
  },
  {
    id: "p4",
    title: "Create competitive response brief for Vercel pricing",
    description:
      "AI-drafted comparison doc highlighting our value props. Ready for Product review.",
    entity: "Cloud Launch",
    entityType: "campaign",
    confidence: 85,
    status: "rejected",
    timestamp: "1 day ago",
    dataSources: ["Notion", "Memory"],
  },
];

/* ─── Helpers ─── */

const typeIcons: Record<MemoryType, React.ElementType> = {
  conversation: MessageSquare,
  event: Zap,
  document: FileText,
  email: Mail,
  note: FileText,
};

const entityIcons: Record<EntityType, React.ElementType> = {
  contact: User,
  company: Building2,
  deal: ShoppingCart,
  ticket: TicketCheck,
  campaign: BarChart3,
};

const signalIcons: Record<SignalType, React.ElementType> = {
  insight: Lightbulb,
  alert: AlertTriangle,
  suggestion: Zap,
  pattern: GitBranch,
};

const signalColors: Record<SignalType, string> = {
  insight: "text-[#F59E0B] bg-[#FFFBEB]",
  alert: "text-[#EF4444] bg-[#FEF2F2]",
  suggestion: "text-[#2563EB] bg-[#EFF6FF]",
  pattern: "text-[#10B981] bg-[#F0FDF4]",
};

function MemoryTypeBadge({ type }: { type: MemoryType }) {
  const Icon = typeIcons[type];
  const labels: Record<MemoryType, string> = {
    conversation: "Conversation",
    event: "Event",
    document: "Document",
    email: "Email",
    note: "Note",
  };
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280] bg-[#F9FAFB] px-2 py-0.5 rounded-md border border-[#E5E7EB]">
      <Icon className="w-3 h-3" />
      {labels[type]}
    </span>
  );
}

function EntityBadge({ name, type }: { name: string; type: EntityType }) {
  const Icon = entityIcons[type];
  const colors: Record<EntityType, string> = {
    contact: "text-[#2563EB] bg-[#EFF6FF] border-[#BFDBFE]",
    company: "text-[#7C3AED] bg-[#F5F3FF] border-[#DDD6FE]",
    deal: "text-[#10B981] bg-[#F0FDF4] border-[#A7F3D0]",
    ticket: "text-[#EF4444] bg-[#FEF2F2] border-[#FECACA]",
    campaign: "text-[#F59E0B] bg-[#FFFBEB] border-[#FDE68A]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md border ${colors[type]}`}
    >
      <Icon className="w-3 h-3" />
      {name}
    </span>
  );
}

function AIConfidenceDot({ confidence }: { confidence: number }) {
  let color = "bg-[#10B981]";
  if (confidence < 70) color = "bg-[#F59E0B]";
  if (confidence < 50) color = "bg-[#EF4444]";
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
      <span className={`w-2 h-2 rounded-full ${color}`} />
      AI — {confidence}%
    </span>
  );
}

function SourceBadge({ source }: { source: string }) {
  return (
    <span className="text-[11px] text-[#6B7280] bg-[#F3F4F6] px-2 py-0.5 rounded-md border border-[#E5E7EB]">
      {source}
    </span>
  );
}

/* ─── Main Page ─── */

type Tab = "all" | "memories" | "knowledge" | "entities" | "signals" | "proposals";

export default function MemoryKnowledgePage() {
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [memories, setMemories] = useState<MemoryItem[]>(memoryItems);
  const [signals, setSignals] = useState<IntelligenceSignal[]>(intelligenceSignals);
  const [proposals, setProposals] = useState<AIProposal[]>(aiProposals);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [memoryFilter, setMemoryFilter] = useState<MemoryType | "all">("all");
  const [entityFilter, setEntityFilter] = useState<EntityType | "all">("all");

  // Close filter dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (!target.closest(".filter-dropdown-container")) {
        setShowFilterDropdown(false);
      }
    }
    if (showFilterDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showFilterDropdown]);

  // Derived filtered lists
  const filteredMemories = memories.filter((m) => {
    if (memoryFilter !== "all" && m.type !== memoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.excerpt.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        m.entities.some((e) => e.name.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const filteredArticles = knowledgeArticles.filter((a) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.author.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredEntities = entityNodes.filter((e) => {
    if (entityFilter !== "all" && e.type !== entityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        e.dataSources.some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const filteredSignals = signals.filter((s) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.entity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredProposals = proposals.filter((p) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.entity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleTogglePin = (id: string) => {
    setMemories((prev) =>
      prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m))
    );
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const handleMarkSignalRead = (id: string) => {
    setSignals((prev) =>
      prev.map((s) => (s.id === id ? { ...s, read: true } : s))
    );
  };

  const handleApproveProposal = (id: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "approved" as ProposalStatus } : p))
    );
  };

  const handleRejectProposal = (id: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "rejected" as ProposalStatus } : p))
    );
  };

  const unreadSignals = signals.filter((s) => !s.read).length;
  const pendingProposals = proposals.filter((p) => p.status === "pending").length;

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "all", label: "All" },
    { key: "memories", label: "Memories", count: memories.length },
    { key: "knowledge", label: "Knowledge", count: knowledgeArticles.length },
    { key: "entities", label: "Entities", count: entityNodes.length },
    { key: "signals", label: "Signals", count: unreadSignals > 0 ? unreadSignals : undefined },
    { key: "proposals", label: "Proposals", count: pendingProposals > 0 ? pendingProposals : undefined },
  ];

  /* ─── Render ─── */
  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* Page Header */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
              <Brain className="w-5 h-5 text-[#2563EB]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">Memory & Knowledge</h1>
              <p className="text-[14px] text-[#6B7280]">
                Institutional memory, entity graph, and ambient intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#374151] text-[14px] font-medium rounded-md border border-[#E5E7EB] hover:bg-[#F9FAFB] transition-colors">
              <RefreshCw className="w-4 h-4" />
              Sync
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[14px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
              <Plus className="w-4 h-4" />
              Add Memory
            </button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Memories Indexed</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">2,847</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                <Brain className="w-5 h-5 text-[#2563EB]" />
              </div>
            </div>
            <p className="text-[12px] text-[#10B981] mt-2 font-medium">+124 today</p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Knowledge Articles</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">156</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-[#7C3AED]" />
              </div>
            </div>
            <p className="text-[12px] text-[#10B981] mt-2 font-medium">+3 today</p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Connected Sources</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">8</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] flex items-center justify-center">
                <Database className="w-5 h-5 text-[#10B981]" />
              </div>
            </div>
            <p className="text-[12px] text-[#9CA3AF] mt-2">All healthy</p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Intelligence Signals</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{unreadSignals}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#FFFBEB] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[#F59E0B]" />
              </div>
            </div>
            <p className="text-[12px] text-[#F59E0B] mt-2 font-medium">{unreadSignals} unread</p>
          </div>
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[13px] text-[#6B7280] mb-1">Pending Proposals</p>
                <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{pendingProposals}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-[#2563EB]" />
              </div>
            </div>
            <p className="text-[12px] text-[#9CA3AF] mt-2">Needs approval</p>
          </div>
        </div>
      </div>

      {/* Search + Tabs + Filters */}
      <div className="px-6 mb-4 flex items-center gap-4">
        <div className="relative w-[360px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search memory, knowledge, entities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`relative px-4 py-2 text-[14px] font-medium rounded-lg transition-all ${
                activeTab === tab.key
                  ? "bg-[#2563EB] text-white"
                  : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151]"
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`ml-1.5 text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.key
                      ? "bg-white/20 text-white"
                      : "bg-[#EFF6FF] text-[#2563EB]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="relative filter-dropdown-container">
          <button
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
            className="inline-flex items-center gap-2 px-3 py-2 text-[14px] font-medium text-[#6B7280] bg-white border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filter
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {showFilterDropdown && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E5E7EB] rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.08)] z-50 p-3">
              <p className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Memory Type</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(["all", "conversation", "event", "document", "email", "note"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setMemoryFilter(t)}
                    className={`text-[12px] font-medium px-2.5 py-1 rounded-md transition-colors ${
                      memoryFilter === t
                        ? "bg-[#2563EB] text-white"
                        : "bg-[#F9FAFB] text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F3F4F6]"
                    }`}
                  >
                    {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
              <p className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Entity Type</p>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "contact", "company", "deal", "ticket", "campaign"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setEntityFilter(t)}
                    className={`text-[12px] font-medium px-2.5 py-1 rounded-md transition-colors ${
                      entityFilter === t
                        ? "bg-[#2563EB] text-white"
                        : "bg-[#F9FAFB] text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F3F4F6]"
                    }`}
                  >
                    {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── MAIN CONTENT AREA ─── */}
      <div className="px-6 pb-8">
        {/* ALL TAB — Mixed Dashboard */}
        {(activeTab === "all" || activeTab === "memories") && (
          <div className="mb-6">
            {(activeTab === "all" || activeTab === "memories") && (
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-semibold text-[#1F2937]">
                  {activeTab === "all" ? "Recent Memories" : "Memories"}
                </h2>
                {activeTab === "all" && (
                  <button
                    onClick={() => setActiveTab("memories")}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors flex items-center gap-1"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3">
              {filteredMemories.length === 0 && (
                <div className="text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                  <Brain className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[16px] text-[#6B7280] mb-1">No memories found</p>
                  <p className="text-[13px] text-[#9CA3AF]">Try adjusting your search or filters</p>
                </div>
              )}
              {filteredMemories.map((memory) => (
                <div
                  key={memory.id}
                  className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <MemoryTypeBadge type={memory.type} />
                        <SourceBadge source={memory.source} />
                        <span className="text-[12px] text-[#9CA3AF] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {memory.timestamp}
                        </span>
                        {memory.aiEnriched && (
                          <AIConfidenceDot confidence={memory.confidence} />
                        )}
                        {memory.pinned && (
                          <span className="text-[11px] text-[#F59E0B] flex items-center gap-1">
                            <Pin className="w-3 h-3" />
                            Pinned
                          </span>
                        )}
                      </div>
                      <h3 className="text-[16px] font-semibold text-[#1F2937] mb-1">
                        {memory.title}
                      </h3>
                      <p className="text-[14px] text-[#6B7280] leading-relaxed mb-3">
                        {memory.excerpt}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {memory.entities.map((entity) => (
                          <EntityBadge
                            key={entity.name}
                            name={entity.name}
                            type={entity.type}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleTogglePin(memory.id)}
                        className={`p-2 rounded-md transition-colors ${
                          memory.pinned
                            ? "text-[#F59E0B] bg-[#FFFBEB]"
                            : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#374151]"
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMemory(memory.id)}
                        className="p-2 rounded-md hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* KNOWLEDGE TAB */}
        {(activeTab === "all" || activeTab === "knowledge") && (
          <div className="mb-6">
            {(activeTab === "all" || activeTab === "knowledge") && (
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-semibold text-[#1F2937]">
                  {activeTab === "all" ? "Knowledge Articles" : "Knowledge Base"}
                </h2>
                {activeTab === "all" && (
                  <button
                    onClick={() => setActiveTab("knowledge")}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors flex items-center gap-1"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {filteredArticles.length === 0 && (
                <div className="col-span-2 text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                  <BookOpen className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[16px] text-[#6B7280] mb-1">No articles found</p>
                  <p className="text-[13px] text-[#9CA3AF]">Try adjusting your search</p>
                </div>
              )}
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-[11px] font-semibold text-[#7C3AED] bg-[#F5F3FF] px-2 py-0.5 rounded-md border border-[#DDD6FE] uppercase tracking-wider">
                      {article.category}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#1F2937] mb-2 group-hover:text-[#2563EB] transition-colors">
                    {article.title}
                  </h3>
                  {article.aiSummary && (
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3 mb-3">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                        <span className="text-[11px] font-semibold text-[#2563EB]">AI Summary</span>
                      </div>
                      <p className="text-[13px] text-[#6B7280] leading-relaxed">{article.aiSummary}</p>
                    </div>
                  )}
                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] text-[#6B7280] bg-[#F3F4F6] px-2 py-0.5 rounded-md border border-[#E5E7EB]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] text-[#9CA3AF]">{article.author}</span>
                      <span className="text-[12px] text-[#9CA3AF]">•</span>
                      <span className="text-[12px] text-[#9CA3AF]">{article.lastEdited}</span>
                      <span className="text-[12px] text-[#9CA3AF]">•</span>
                      <span className="text-[12px] text-[#9CA3AF]">{article.views} views</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {article.linkedEntities.map((e) => (
                        <EntityBadge key={e.name} name={e.name} type={e.type} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENTITIES TAB */}
        {(activeTab === "all" || activeTab === "entities") && (
          <div className="mb-6">
            {(activeTab === "all" || activeTab === "entities") && (
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-semibold text-[#1F2937]">
                  {activeTab === "all" ? "Entity Spine" : "Entity Graph"}
                </h2>
                {activeTab === "all" && (
                  <button
                    onClick={() => setActiveTab("entities")}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors flex items-center gap-1"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="grid grid-cols-4 gap-3">
              {filteredEntities.length === 0 && (
                <div className="col-span-4 text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                  <Layers className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[16px] text-[#6B7280] mb-1">No entities found</p>
                  <p className="text-[13px] text-[#9CA3AF]">Try adjusting your search or filters</p>
                </div>
              )}
              {filteredEntities.map((entity) => (
                <div
                  key={entity.id}
                  onClick={() => setSelectedEntity(selectedEntity === entity.id ? null : entity.id)}
                  className={`group bg-white border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-150 cursor-pointer ${
                    selectedEntity === entity.id
                      ? "border-[#2563EB] ring-2 ring-[#2563EB]/10"
                      : "border-[#E5E7EB] hover:border-[#D1D5DB]"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          entity.type === "company"
                            ? "bg-[#F5F3FF] text-[#7C3AED]"
                            : entity.type === "contact"
                            ? "bg-[#EFF6FF] text-[#2563EB]"
                            : entity.type === "deal"
                            ? "bg-[#F0FDF4] text-[#10B981]"
                            : entity.type === "ticket"
                            ? "bg-[#FEF2F2] text-[#EF4444]"
                            : "bg-[#FFFBEB] text-[#F59E0B]"
                        }`}
                      >
                        {(() => {
                          const Icon = entityIcons[entity.type];
                          return <Icon className="w-4.5 h-4.5" />;
                        })()}
                      </div>
                      <div>
                        <h3 className="text-[14px] font-semibold text-[#1F2937]">{entity.name}</h3>
                        <p className="text-[12px] text-[#9CA3AF] capitalize">{entity.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-[#9CA3AF]" />
                      <span className="text-[12px] text-[#6B7280]">{entity.connections} connections</span>
                    </div>
                    <span className="text-[12px] text-[#9CA3AF]">{entity.lastActive}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap mb-3">
                    {entity.dataSources.map((source) => (
                      <SourceBadge key={source} source={source} />
                    ))}
                  </div>
                  {entity.aiSignal && (
                    <div className="flex items-center gap-1.5 text-[12px] text-[#F59E0B] bg-[#FFFBEB] px-2 py-1.5 rounded-md border border-[#FDE68A]">
                      <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                      {entity.aiSignal}
                    </div>
                  )}
                  {selectedEntity === entity.id && (
                    <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
                      <div className="flex items-center gap-2">
                        <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#2563EB] bg-[#EFF6FF] rounded-md hover:bg-[#DBEAFE] transition-colors">
                          <Eye className="w-3.5 h-3.5" />
                          View Details
                        </button>
                        <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#374151] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md hover:bg-[#F3F4F6] transition-colors">
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SIGNALS TAB */}
        {(activeTab === "all" || activeTab === "signals") && (
          <div className="mb-6">
            {(activeTab === "all" || activeTab === "signals") && (
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-semibold text-[#1F2937]">
                  {activeTab === "all" ? "Intelligence Signals" : "Signals"}
                </h2>
                {activeTab === "all" && (
                  <button
                    onClick={() => setActiveTab("signals")}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors flex items-center gap-1"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3">
              {filteredSignals.length === 0 && (
                <div className="text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                  <Zap className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[16px] text-[#6B7280] mb-1">No signals found</p>
                  <p className="text-[13px] text-[#9CA3AF]">All caught up</p>
                </div>
              )}
              {filteredSignals.map((signal) => {
                const Icon = signalIcons[signal.type];
                return (
                  <div
                    key={signal.id}
                    className={`group bg-white border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-all duration-150 ${
                      signal.read ? "border-[#E5E7EB] opacity-70" : "border-[#E5E7EB]"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${signalColors[signal.type]}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-[15px] font-semibold text-[#1F2937]">{signal.title}</h3>
                            {!signal.read && (
                              <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                            )}
                          </div>
                          <p className="text-[14px] text-[#6B7280] leading-relaxed mb-2">
                            {signal.description}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <EntityBadge name={signal.entity} type={signal.entityType} />
                            <AIConfidenceDot confidence={signal.confidence} />
                            <span className="text-[12px] text-[#9CA3AF]">{signal.timestamp}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-4">
                        {!signal.read && (
                          <button
                            onClick={() => handleMarkSignalRead(signal.id)}
                            className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors"
                            title="Mark as read"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PROPOSALS TAB */}
        {(activeTab === "all" || activeTab === "proposals") && (
          <div className="mb-6">
            {(activeTab === "all" || activeTab === "proposals") && (
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[16px] font-semibold text-[#1F2937]">
                  {activeTab === "all" ? "AI Proposals" : "Proposals"}
                </h2>
                {activeTab === "all" && (
                  <button
                    onClick={() => setActiveTab("proposals")}
                    className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors flex items-center gap-1"
                  >
                    View all
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3">
              {filteredProposals.length === 0 && (
                <div className="text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                  <CheckCircle className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[16px] text-[#6B7280] mb-1">No proposals found</p>
                  <p className="text-[13px] text-[#9CA3AF]">All caught up</p>
                </div>
              )}
              {filteredProposals.map((proposal) => (
                <div
                  key={proposal.id}
                  className="group bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          proposal.status === "pending"
                            ? "bg-[#EFF6FF] text-[#2563EB]"
                            : proposal.status === "approved"
                            ? "bg-[#F0FDF4] text-[#10B981]"
                            : "bg-[#F3F4F6] text-[#9CA3AF]"
                        }`}
                      >
                        {proposal.status === "pending" ? (
                          <Zap className="w-4 h-4" />
                        ) : proposal.status === "approved" ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-[15px] font-semibold text-[#1F2937]">{proposal.title}</h3>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              proposal.status === "pending"
                                ? "bg-[#EFF6FF] text-[#2563EB]"
                                : proposal.status === "approved"
                                ? "bg-[#F0FDF4] text-[#10B981]"
                                : "bg-[#F3F4F6] text-[#9CA3AF]"
                            }`}
                          >
                            {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-[14px] text-[#6B7280] leading-relaxed mb-2">
                          {proposal.description}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <EntityBadge name={proposal.entity} type={proposal.entityType} />
                          <AIConfidenceDot confidence={proposal.confidence} />
                          <span className="text-[12px] text-[#9CA3AF]">{proposal.timestamp}</span>
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] text-[#9CA3AF]">Sources:</span>
                            {proposal.dataSources.map((s) => (
                              <SourceBadge key={s} source={s} />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {proposal.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleApproveProposal(proposal.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#10B981] bg-[#F0FDF4] border border-[#A7F3D0] rounded-md hover:bg-[#DCFCE7] transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectProposal(proposal.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#EF4444] bg-[#FEF2F2] border border-[#FECACA] rounded-md hover:bg-[#FEE2E2] transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}
                      {proposal.status === "approved" && (
                        <button className="inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#10B981] bg-[#F0FDF4] border border-[#A7F3D0] rounded-md hover:bg-[#DCFCE7] transition-colors">
                          <ArrowRight className="w-4 h-4" />
                          Execute
                        </button>
                      )}
                      <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
