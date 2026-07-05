"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  RefreshCw,
  Check,
  X,
  Eye,
  ArrowRight,
  Zap,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Mail,
  MessageSquare,
  User,
  Building2,
  DollarSign,
  FileText,
  Megaphone,
  HeadphonesIcon,
  Clock,
  ChevronDown,
  Bell,
  ShieldCheck,
  BarChart3,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  Target,
  Sparkles,
  Inbox,
  CheckCircle2,
  Circle,
  Flag,
} from "lucide-react";

/* ───────────────────────────────────────────────────────────────────────────
   Types
   ─────────────────────────────────────────────────────────────────────────── */

type SignalStatus = "pending" | "approved" | "dismissed" | "acted";
type SignalPriority = "critical" | "high" | "medium" | "low";
type EntityType = "contact" | "company" | "deal" | "ticket" | "campaign" | "content";

interface Signal {
  id: string;
  title: string;
  description: string;
  entityType: EntityType;
  entityName: string;
  entityDetail: string;
  priority: SignalPriority;
  status: SignalStatus;
  confidence: number; // 0-100
  sources: string[];
  timestamp: string;
  suggestedAction: string;
  crossToolData: { tool: string; value: string; trend?: "up" | "down" | "neutral" }[];
  aiInsight: string;
}

/* ───────────────────────────────────────────────────────────────────────────
   Mock Data
   ─────────────────────────────────────────────────────────────────────────── */

const signals: Signal[] = [
  {
    id: "sig-001",
    title: "Lead Score Surged — Engaged with 3 Emails in 24h",
    description:
      "Sarah Chen opened 3 nurture emails and visited the pricing page twice. Her lead score jumped from 42 to 78.",
    entityType: "contact",
    entityName: "Sarah Chen",
    entityDetail: "VP Product at CloudScale Inc",
    priority: "high",
    status: "pending",
    confidence: 94,
    sources: ["HubSpot", "Apollo"],
    timestamp: "12 min ago",
    suggestedAction: "Send personalized demo invite",
    crossToolData: [
      { tool: "HubSpot", value: "Lead Score: 78 (↑36)", trend: "up" },
      { tool: "Apollo", value: "3 email opens, 1 click", trend: "up" },
      { tool: "Website", value: "2× pricing page visit", trend: "up" },
    ],
    aiInsight:
      "Pricing-page behavior + email engagement pattern matches 87% of closed-won deals in the last 90 days.",
  },
  {
    id: "sig-002",
    title: "Company Raised $12M Series B — Expansion Signal",
    description:
      "CloudScale Inc closed a $12M Series B led by Andreessen Horowitz. Hiring velocity up 340% on engineering roles.",
    entityType: "company",
    entityName: "CloudScale Inc",
    entityDetail: "Cloud infrastructure, 180 employees",
    priority: "critical",
    status: "pending",
    confidence: 99,
    sources: ["Crunchbase", "LinkedIn", "AngelList"],
    timestamp: "34 min ago",
    suggestedAction: "Schedule executive outreach",
    crossToolData: [
      { tool: "Crunchbase", value: "$12M Series B, a16z lead", trend: "up" },
      { tool: "LinkedIn", value: "42 open eng roles (↑340%)", trend: "up" },
      { tool: "Gong", value: "No active opp in pipeline", trend: "neutral" },
    ],
    aiInsight:
      "Funded companies in infrastructure vertical show 4.2× higher close rate within 60 days of funding announcement.",
  },
  {
    id: "sig-003",
    title: "Deal at Risk — Champion Changed Jobs",
    description:
      "Your champion, Marcus Johnson, left DataForge and joined CompetitorX. No new contact mapped at DataForge.",
    entityType: "deal",
    entityName: "DataForge Enterprise",
    entityDetail: "$84,000 ARR deal · Stage: Negotiation",
    priority: "critical",
    status: "pending",
    confidence: 97,
    sources: ["LinkedIn", "Salesforce"],
    timestamp: "1h ago",
    suggestedAction: "Map new champion immediately",
    crossToolData: [
      { tool: "LinkedIn", value: "Marcus Johnson → CompetitorX", trend: "down" },
      { tool: "Salesforce", value: "Deal $84K, Negotiation", trend: "neutral" },
      { tool: "Gong", value: "Last call: 14 days ago", trend: "down" },
    ],
    aiInsight:
      "Deals with unmapped champions stall 73% of the time. Suggest immediate multi-threading outreach to CTO and CRO.",
  },
  {
    id: "sig-004",
    title: "Support Ticket Pattern — Billing Complaint Cluster",
    description:
      "7 tickets in 48h mention 'unexpected charge' on the Enterprise plan. Pattern suggests a UX confusion, not a bug.",
    entityType: "ticket",
    entityName: "Billing UX Confusion",
    entityDetail: "7 tickets · Enterprise plan · 48h window",
    priority: "high",
    status: "acted",
    confidence: 91,
    sources: ["Zendesk", "Intercom"],
    timestamp: "2h ago",
    suggestedAction: "Update checkout copy + notify CSMs",
    crossToolData: [
      { tool: "Zendesk", value: "5 tickets, avg CSAT 2.1", trend: "down" },
      { tool: "Intercom", value: "2 chats, churn risk flagged", trend: "down" },
      { tool: "Stripe", value: "$0 refunds initiated", trend: "neutral" },
    ],
    aiInsight:
      "UX-language confusion (not product defect) detected. Updating checkout copy reduced similar tickets by 68% in a past case.",
  },
  {
    id: "sig-005",
    title: "Campaign Fatigue — CTR Dropped 40% in 3 Days",
    description:
      "The 'Q3 Product Launch' Meta campaign CTR fell from 2.8% to 1.7%. Frequency crossed 4.2× threshold.",
    entityType: "campaign",
    entityName: "Q3 Product Launch — Meta",
    entityDetail: "Budget: $24,000 · Spent: $18,400",
    priority: "medium",
    status: "pending",
    confidence: 88,
    sources: ["Meta Ads", "Google Ads", "Slack"],
    timestamp: "3h ago",
    suggestedAction: "Pause and refresh creative assets",
    crossToolData: [
      { tool: "Meta Ads", value: "CTR 1.7% (↓40%)", trend: "down" },
      { tool: "Google Ads", value: "CTR 2.1% (stable)", trend: "neutral" },
      { tool: "Slack", value: "Creative team offsite today", trend: "neutral" },
    ],
    aiInsight:
      "Frequency > 4× historically correlates with 35%+ CTR drop. Rotating 2 new creatives typically recovers 80% of baseline CTR.",
  },
  {
    id: "sig-006",
    title: "Content Opportunity — LinkedIn Post Going Viral",
    description:
      "Your 'AI-Driven Sales Ops' blog post is being shared by 3 Gartner analysts. Reach is 8× above average.",
    entityType: "content",
    entityName: "AI-Driven Sales Ops (Blog)",
    entityDetail: "Published 6 days ago · 4,200 views",
    priority: "medium",
    status: "approved",
    confidence: 85,
    sources: ["LinkedIn", "Notion", "Slack"],
    timestamp: "5h ago",
    suggestedAction: "Amplify with paid LinkedIn boost",
    crossToolData: [
      { tool: "LinkedIn", value: "8× reach, 3 Gartner shares", trend: "up" },
      { tool: "Notion", value: "Blog doc, 2,400 words", trend: "neutral" },
      { tool: "Slack", value: "#marketing discussing it", trend: "up" },
    ],
    aiInsight:
      "Analyst engagement is a strong leading indicator for inbound demo requests. Past posts with analyst shares generated 3.1× more MQLs.",
  },
  {
    id: "sig-007",
    title: "Contact Changed Role — New Decision-Maker",
    description:
      "Elena Voss was promoted from Director to VP of Engineering at BuildFast. She now owns vendor procurement.",
    entityType: "contact",
    entityName: "Elena Voss",
    entityDetail: "VP Engineering at BuildFast",
    priority: "high",
    status: "pending",
    confidence: 96,
    sources: ["LinkedIn", "Apollo"],
    timestamp: "6h ago",
    suggestedAction: "Send congratulations + re-qualify",
    crossToolData: [
      { tool: "LinkedIn", value: "VP Eng (promoted today)", trend: "up" },
      { tool: "Apollo", value: "Prev: Director, prev score 61", trend: "neutral" },
      { tool: "Salesforce", value: "No active opp", trend: "neutral" },
    ],
    aiInsight:
      "New VPs in engineering roles make tooling decisions within 90 days of promotion 64% of the time. Timing is critical.",
  },
  {
    id: "sig-008",
    title: "Meeting Sentiment Declined — Renewal at Risk",
    description:
      "Last QBR with Acme Corp had a 23% negative sentiment score. 'Budget pressure' mentioned 4 times by their CFO.",
    entityType: "deal",
    entityName: "Acme Corp Renewal",
    entityDetail: "$156,000 ARR · Renewal in 42 days",
    priority: "critical",
    status: "acted",
    confidence: 92,
    sources: ["Gong", "Salesforce", "Calendly"],
    timestamp: "8h ago",
    suggestedAction: "Schedule exec alignment call",
    crossToolData: [
      { tool: "Gong", value: "Sentiment: -23% (↓)", trend: "down" },
      { tool: "Salesforce", value: "$156K renewal, 42 days", trend: "neutral" },
      { tool: "Calendly", value: "No follow-up booked", trend: "down" },
    ],
    aiInsight:
      "Negative sentiment + 'budget' mentions + no follow-up = 71% non-renewal probability. Proactive exec outreach reduces this to 34%.",
  },
  {
    id: "sig-009",
    title: "Competitor Mention Spike — 12 Times in Calls",
    description:
      "CompetitorX was mentioned in 12 Gong calls this week, up from 2 last week. 8 mentions were in open deals.",
    entityType: "company",
    entityName: "CompetitorX",
    entityDetail: "Competitor · Mentioned in 12 calls",
    priority: "medium",
    status: "dismissed",
    confidence: 89,
    sources: ["Gong", "Salesforce"],
    timestamp: "10h ago",
    suggestedAction: "Brief sales team on battlecards",
    crossToolData: [
      { tool: "Gong", value: "12 mentions (8 in open deals)", trend: "up" },
      { tool: "Salesforce", value: "3 deals at risk stage", trend: "down" },
      { tool: "Notion", value: "Battlecard last updated 3mo ago", trend: "down" },
    ],
    aiInsight:
      "Competitor mention spikes in open deals correlate with 28% longer sales cycles. Updated battlecards reduce this impact by 40%.",
  },
  {
    id: "sig-010",
    title: "New Intent Signal — 4 Contacts from Same Account",
    description:
      "4 contacts from TechNova visited your website, downloaded the SOC-2 whitepaper, and attended the webinar.",
    entityType: "company",
    entityName: "TechNova Systems",
    entityDetail: "Cybersecurity, 340 employees",
    priority: "high",
    status: "pending",
    confidence: 93,
    sources: ["Website", "HubSpot", "Zoom"],
    timestamp: "12h ago",
    suggestedAction: "Create ABM campaign for TechNova",
    crossToolData: [
      { tool: "Website", value: "4 unique visitors, 12 pageviews", trend: "up" },
      { tool: "HubSpot", value: "1 whitepaper download", trend: "up" },
      { tool: "Zoom", value: "2 webinar attendees", trend: "up" },
    ],
    aiInsight:
      "Multi-contact intent from the same account has a 5.4× higher conversion rate than single-contact signals. ABM playbook recommended.",
  },
];

/* ───────────────────────────────────────────────────────────────────────────
   Helpers
   ─────────────────────────────────────────────────────────────────────────── */

const tabs = ["All", "High Priority", "Pending Approval", "Resolved"] as const;
type TabValue = (typeof tabs)[number];

const priorityOrder: Record<SignalPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function priorityColor(p: SignalPriority): string {
  switch (p) {
    case "critical":
      return "bg-[#EF4444]";
    case "high":
      return "bg-[#F59E0B]";
    case "medium":
      return "bg-[#2563EB]";
    case "low":
      return "bg-[#10B981]";
  }
}

function priorityText(p: SignalPriority): string {
  switch (p) {
    case "critical":
      return "text-[#EF4444]";
    case "high":
      return "text-[#F59E0B]";
    case "medium":
      return "text-[#2563EB]";
    case "low":
      return "text-[#10B981]";
  }
}

function priorityBg(p: SignalPriority): string {
  switch (p) {
    case "critical":
      return "bg-[#FEF2F2]";
    case "high":
      return "bg-[#FFFBEB]";
    case "medium":
      return "bg-[#EFF6FF]";
    case "low":
      return "bg-[#F0FDF4]";
  }
}

function entityIcon(type: EntityType) {
  switch (type) {
    case "contact":
      return User;
    case "company":
      return Building2;
    case "deal":
      return DollarSign;
    case "ticket":
      return HeadphonesIcon;
    case "campaign":
      return Megaphone;
    case "content":
      return FileText;
  }
}

function entityBadgeBg(type: EntityType): string {
  switch (type) {
    case "contact":
      return "bg-[#F5F3FF] text-[#7C3AED]";
    case "company":
      return "bg-[#F0FDF4] text-[#10B981]";
    case "deal":
      return "bg-[#EFF6FF] text-[#2563EB]";
    case "ticket":
      return "bg-[#FFFBEB] text-[#F59E0B]";
    case "campaign":
      return "bg-[#FEF2F2] text-[#EF4444]";
    case "content":
      return "bg-[#F3F4F6] text-[#6B7280]";
  }
}

function sourceIcon(source: string) {
  const map: Record<string, string> = {
    HubSpot: "HS",
    Apollo: "AP",
    Salesforce: "SF",
    LinkedIn: "LI",
    Crunchbase: "CB",
    AngelList: "AL",
    Zendesk: "ZD",
    Intercom: "IC",
    "Meta Ads": "MA",
    "Google Ads": "GA",
    Slack: "SL",
    Notion: "NO",
    Gong: "GO",
    Calendly: "CA",
    Website: "WS",
    Zoom: "ZM",
    Stripe: "ST",
  };
  return map[source] ?? source.slice(0, 2).toUpperCase();
}

function sourceColor(source: string): string {
  const colors: Record<string, string> = {
    HubSpot: "bg-[#FF7A59] text-white",
    Apollo: "bg-[#0D1B2A] text-white",
    Salesforce: "bg-[#00A1E0] text-white",
    LinkedIn: "bg-[#0A66C2] text-white",
    Crunchbase: "bg-[#0284C7] text-white",
    AngelList: "bg-[#000000] text-white",
    Zendesk: "bg-[#03363D] text-white",
    Intercom: "bg-[#1F8DED] text-white",
    "Meta Ads": "bg-[#0668E1] text-white",
    "Google Ads": "bg-[#4285F4] text-white",
    Slack: "bg-[#4A154B] text-white",
    Notion: "bg-[#000000] text-white",
    Gong: "bg-[#4A2D8E] text-white",
    Calendly: "bg-[#006BFF] text-white",
    Website: "bg-[#6B7280] text-white",
    Zoom: "bg-[#2D8CFF] text-white",
    Stripe: "bg-[#635BFF] text-white",
  };
  return colors[source] ?? "bg-[#6B7280] text-white";
}

/* ───────────────────────────────────────────────────────────────────────────
   Component
   ─────────────────────────────────────────────────────────────────────────── */

export default function SignalsIntelligencePage() {
  const [activeTab, setActiveTab] = useState<TabValue>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [signalList, setSignalList] = useState<Signal[]>(signals);
  const [expandedId, setExpandedId] = useState<string | null>("sig-001");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = signalList
    .filter((s) => {
      if (activeTab === "All") return true;
      if (activeTab === "High Priority") return s.priority === "critical" || s.priority === "high";
      if (activeTab === "Pending Approval") return s.status === "pending";
      if (activeTab === "Resolved") return s.status === "approved" || s.status === "dismissed" || s.status === "acted";
      return true;
    })
    .filter((s) => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        s.title.toLowerCase().includes(q) ||
        s.entityName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  const stats = {
    total: signalList.length,
    highPriority: signalList.filter((s) => s.priority === "critical" || s.priority === "high").length,
    pending: signalList.filter((s) => s.status === "pending").length,
    resolved: signalList.filter((s) => s.status === "approved" || s.status === "dismissed" || s.status === "acted").length,
  };

  function handleApprove(id: string) {
    setSignalList((prev) => prev.map((s) => (s.id === id ? { ...s, status: "approved" as SignalStatus } : s)));
  }

  function handleDismiss(id: string) {
    setSignalList((prev) => prev.map((s) => (s.id === id ? { ...s, status: "dismissed" as SignalStatus } : s)));
  }

  function handleAct(id: string) {
    setSignalList((prev) => prev.map((s) => (s.id === id ? { ...s, status: "acted" as SignalStatus } : s)));
  }

  function handleRefresh() {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      {/* ── Page Header ── */}
      <div className="px-6 py-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F5F3FF] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#7C3AED]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1F2937] tracking-tight">Signals Intelligence</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 px-3 py-2 bg-white text-[#6B7280] text-[13px] font-medium rounded-md border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151] transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[13px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
              <Zap className="w-4 h-4" />
              Create Signal
            </button>
          </div>
        </div>
        <p className="text-[14px] text-[#6B7280] ml-12">
          AI-generated intelligence signals across your connected tools. Approve, dismiss, or act on each signal.
        </p>
      </div>

      {/* ── Stats Row ── */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total Signals", value: stats.total, icon: Inbox, color: "text-[#6B7280]", bg: "bg-[#F3F4F6]" },
            { label: "High Priority", value: stats.highPriority, icon: Flag, color: "text-[#F59E0B]", bg: "bg-[#FFFBEB]" },
            { label: "Pending Approval", value: stats.pending, icon: Clock, color: "text-[#2563EB]", bg: "bg-[#EFF6FF]" },
            { label: "Resolved Today", value: stats.resolved, icon: CheckCircle2, color: "text-[#10B981]", bg: "bg-[#F0FDF4]" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] text-[#6B7280] mb-1">{stat.label}</p>
                  <p className="text-[28px] font-bold text-[#1F2937] leading-tight">{stat.value}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Filters + Search ── */}
      <div className="px-6 mb-4 flex items-center gap-4">
        <div className="relative w-[320px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            placeholder="Search signals, entities, or sources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-[13px] font-medium rounded-lg transition-all ${
                  isActive
                    ? "bg-[#2563EB] text-white"
                    : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
        <div className="flex-1" />
        <button className="inline-flex items-center gap-2 px-3 py-2 bg-white text-[#6B7280] text-[13px] font-medium rounded-md border border-[#E5E7EB] hover:bg-[#F9FAFB] hover:text-[#374151] transition-colors">
          <Filter className="w-4 h-4" />
          Filter
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ── Signal Feed ── */}
      <div className="px-6 pb-8">
        <div className="flex flex-col gap-3">
          {filtered.map((signal) => {
            const isExpanded = expandedId === signal.id;
            const Icon = entityIcon(signal.entityType);
            const isPending = signal.status === "pending";
            const isApproved = signal.status === "approved";
            const isDismissed = signal.status === "dismissed";
            const isActed = signal.status === "acted";

            return (
              <div
                key={signal.id}
                className={`bg-white border rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all duration-150 ${
                  isExpanded
                    ? "border-[#2563EB] ring-1 ring-[#2563EB]/10 shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
                    : "border-[#E5E7EB] hover:border-[#D1D5DB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
                }`}
              >
                {/* Top Row */}
                <div className="flex items-start gap-4">
                  {/* Ambient AI Indicator + Entity Avatar */}
                  <div className="relative shrink-0">
                    <div
                      className={`w-10 h-10 rounded-full ${entityBadgeBg(signal.entityType)} flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {/* 8px colored dot — ambient AI indicator */}
                    <span
                      className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${priorityColor(signal.priority)}`}
                      title={`${signal.priority} priority`}
                    />
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-[15px] font-semibold text-[#1F2937] truncate">{signal.title}</h3>
                          <span
                            className={`shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full ${priorityBg(signal.priority)} ${priorityText(signal.priority)}`}
                          >
                            {signal.priority}
                          </span>
                          {isApproved && (
                            <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#10B981]">
                              Approved
                            </span>
                          )}
                          {isDismissed && (
                            <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#9CA3AF]">
                              Dismissed
                            </span>
                          )}
                          {isActed && (
                            <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB]">
                              Acted
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-[#6B7280] leading-relaxed">{signal.description}</p>
                      </div>

                      {/* Meta column */}
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <span className="text-[12px] text-[#9CA3AF]">{signal.timestamp}</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-16 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                signal.confidence >= 90
                                  ? "bg-[#10B981]"
                                  : signal.confidence >= 80
                                  ? "bg-[#2563EB]"
                                  : "bg-[#F59E0B]"
                              }`}
                              style={{ width: `${signal.confidence}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-medium text-[#1F2937]">{signal.confidence}%</span>
                        </div>
                        <span className="text-[11px] text-[#9CA3AF]">confidence</span>
                      </div>
                    </div>

                    {/* Source badges + Entity link */}
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-[12px] text-[#6B7280]">Sources:</span>
                      <div className="flex items-center gap-1.5">
                        {signal.sources.map((src) => (
                          <span
                            key={src}
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${sourceColor(src)}`}
                            title={src}
                          >
                            {sourceIcon(src)}
                          </span>
                        ))}
                      </div>
                      <span className="text-[#E5E7EB]">|</span>
                      <Link
                        href="#"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                      >
                        <span className="text-[#6B7280]">{signal.entityType}:</span>
                        {signal.entityName}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Action Buttons — ALWAYS present, actionable */}
                    <div className="flex items-center gap-2 mt-3">
                      {isPending ? (
                        <>
                          <button
                            onClick={() => handleAct(signal.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] text-white text-[12px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            {signal.suggestedAction}
                          </button>
                          <button
                            onClick={() => handleApprove(signal.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] text-[#10B981] text-[12px] font-medium rounded-md border border-[#10B981]/20 hover:bg-[#DCFCE7] transition-colors"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleDismiss(signal.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#9CA3AF] text-[12px] font-medium rounded-md border border-[#E5E7EB] hover:bg-[#F3F4F6] hover:text-[#6B7280] transition-colors"
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                            Dismiss
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#9CA3AF]">
                          {isApproved && <Check className="w-3.5 h-3.5 text-[#10B981]" />}
                          {isDismissed && <X className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                          {isActed && <Zap className="w-3.5 h-3.5 text-[#2563EB]" />}
                          {isApproved && "Approved"}
                          {isDismissed && "Dismissed"}
                          {isActed && "Acted on"}
                          {" · "}
                          <button
                            onClick={() => {
                              setSignalList((prev) =>
                                prev.map((s) => (s.id === signal.id ? { ...s, status: "pending" as SignalStatus } : s))
                              );
                            }}
                            className="text-[#2563EB] hover:text-[#1D4ED8] underline underline-offset-2"
                          >
                            Undo
                          </button>
                        </span>
                      )}

                      <div className="flex-1" />

                      <button
                        onClick={() => setExpandedId(isExpanded ? null : signal.id)}
                        className="inline-flex items-center gap-1.5 text-[12px] text-[#6B7280] hover:text-[#374151] transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isExpanded ? "Hide details" : "View details"}
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Detail Section — Cross-Tool Data + AI Insight */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-[#F3F4F6]">
                    <div className="grid grid-cols-3 gap-4">
                      {/* Cross-Tool Data Column */}
                      <div className="col-span-2">
                        <h4 className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-3">
                          Cross-Tool Data
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          {signal.crossToolData.map((data) => (
                            <div
                              key={data.tool}
                              className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-3"
                            >
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${sourceColor(data.tool)}`}>
                                  {sourceIcon(data.tool)}
                                </span>
                                <span className="text-[11px] font-medium text-[#6B7280]">{data.tool}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[13px] font-medium text-[#1F2937]">{data.value}</span>
                                {data.trend === "up" && <TrendingUp className="w-3.5 h-3.5 text-[#10B981]" />}
                                {data.trend === "down" && <TrendingDown className="w-3.5 h-3.5 text-[#EF4444]" />}
                                {data.trend === "neutral" && <BarChart3 className="w-3.5 h-3.5 text-[#9CA3AF]" />}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* AI Insight Box */}
                        <div className="mt-3 bg-[#F5F3FF] border border-[#DDD6FE] rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <Sparkles className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                            <div>
                              <span className="text-[11px] font-semibold text-[#7C3AED] uppercase tracking-wider">
                                AI Insight
                              </span>
                              <p className="text-[13px] text-[#4B5563] mt-1 leading-relaxed">{signal.aiInsight}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Entity Quick Info */}
                      <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-4">
                        <h4 className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-3">
                          Entity
                        </h4>
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`w-10 h-10 rounded-full ${entityBadgeBg(signal.entityType)} flex items-center justify-center`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[14px] font-semibold text-[#1F2937]">{signal.entityName}</p>
                            <p className="text-[12px] text-[#6B7280]">{signal.entityDetail}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="text-[#6B7280]">Type</span>
                            <span className="text-[#1F2937] capitalize">{signal.entityType}</span>
                          </div>
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="text-[#6B7280]">Confidence</span>
                            <span className="text-[#1F2937] font-medium">{signal.confidence}%</span>
                          </div>
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="text-[#6B7280]">Priority</span>
                            <span className={`font-medium capitalize ${priorityText(signal.priority)}`}>
                              {signal.priority}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[13px]">
                            <span className="text-[#6B7280]">Status</span>
                            <span className="text-[#1F2937] capitalize">{signal.status}</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
                          <Link
                            href="#"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                          >
                            Open full entity
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#F3F4F6] flex items-center justify-center">
              <Inbox className="w-8 h-8 text-[#9CA3AF]" />
            </div>
            <p className="text-[16px] text-[#6B7280] mb-2">No signals found</p>
            <p className="text-[13px] text-[#9CA3AF]">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>
    </div>
  );
}
