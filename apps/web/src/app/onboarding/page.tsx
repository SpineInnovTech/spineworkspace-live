"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Zap,
  Shield,
  Building2,
  Users,
  Globe,
  Database,
  Mail,
  MessageSquare,
  Calendar,
  FileText,
  GitBranch,
  Brain,
  SlidersHorizontal,
  Eye,
  CheckCircle2,
  Rocket,
  ChevronRight,
  ChevronLeft,
  Check,
  Search,
  BarChart3,
  Layers,
  Settings,
  X,
  RefreshCw,
  Plug,
  Unplug,
  CircleDot,
  Info,
  AlertTriangle,
  User,
  Briefcase,
  Store,
  HeartPulse,
  GraduationCap,
  Factory,
  Car,
  ShoppingCart,
  Landmark,
  Truck,
  Radio,
  Building,
  LayoutDashboard,
  Link2,
  BookOpen,
  Workflow,
  Target,
  Lightbulb,
  Wrench,
  Cpu,
  Cloud,
  HardDrive,
  Lock,
  CreditCard,
  TrendingUp,
  ArrowRight,
  Loader2,
  ExternalLink,
  Sparkle,
  Pin,
  Hash,
  Bell,
  Gauge,
  Minus,
  Server,
  Box,
  PanelsTopLeft,
  Component,
  Pencil,
  Flame,
  Handshake,
  Crown,
  ChevronDown,
} from "lucide-react";

import {
  onboardingStep,
  onboardingComplete,
  type OnboardingStartResponse,
} from "@/lib/api";

/* ═══════════════════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════════════════ */

type StepKey =
  | "usage-type"
  | "industry"
  | "department-role"
  | "company-size"
  | "connectors"
  | "desired-outcome"
  | "workspace-review";

interface StepDef {
  key: StepKey;
  label: string;
}

interface ConnectorDef {
  id: string;
  name: string;
  group: string;
  icon: React.ReactNode;
  description: string;
  entities: string[];
  connected: boolean;
  syncStatus: "idle" | "syncing" | "success" | "error";
}

interface AIPreferenceDef {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

/* ═══════════════════════════════════════════════════════════════════════════
   PERSONA MATRIX DATA (extracted from persona-matrix.json)
   ═══════════════════════════════════════════════════════════════════════════ */

const INDUSTRIES = [
  { id: "saas", name: "SaaS / Technology", icon: <Cpu className="w-5 h-5" />, compliance: [] as string[] },
  { id: "professional-services", name: "Professional Services", icon: <Briefcase className="w-5 h-5" />, compliance: [] },
  { id: "healthcare", name: "Healthcare", icon: <HeartPulse className="w-5 h-5" />, compliance: ["HIPAA", "HITECH", "FDA"] },
  { id: "education", name: "Education", icon: <GraduationCap className="w-5 h-5" />, compliance: ["FERPA"] },
  { id: "manufacturing", name: "Manufacturing", icon: <Factory className="w-5 h-5" />, compliance: ["ISO9001", "OSHA"] },
  { id: "automotive", name: "Automotive", icon: <Car className="w-5 h-5" />, compliance: ["NHTSA", "EPA"] },
  { id: "retail", name: "Retail / Commerce", icon: <ShoppingCart className="w-5 h-5" />, compliance: ["PCI-DSS"] },
  { id: "financial-services", name: "Financial Services", icon: <Landmark className="w-5 h-5" />, compliance: ["SOX", "GDPR", "PCI-DSS", "KYC/AML"] },
  { id: "logistics", name: "Logistics", icon: <Truck className="w-5 h-5" />, compliance: ["DOT", "CBP"] },
  { id: "media", name: "Media", icon: <Radio className="w-5 h-5" />, compliance: ["COPPA", "GDPR"] },
  { id: "public-sector", name: "Public Sector", icon: <Building className="w-5 h-5" />, compliance: ["FOIA", "FISMA", "FedRAMP"] },
];

interface DeptDef {
  id: string;
  name: string;
  group: string;
  subRoles: string[];
  defaultGreeting: string;
}

const DEPARTMENTS: DeptDef[] = [
  { id: "sales", name: "Sales", group: "Revenue", subRoles: ["AE", "SDR", "Manager", "Director", "VP"], defaultGreeting: "sales_ae_saas" },
  { id: "marketing", name: "Marketing", group: "Revenue", subRoles: ["Content Marketer", "Demand Gen", "Manager", "Director", "CMO"], defaultGreeting: "marketing_content_retail" },
  { id: "revops", name: "RevOps", group: "Revenue", subRoles: ["Analyst", "Lead", "Manager", "Director"], defaultGreeting: "revops_lead_financial" },
  { id: "customer-success", name: "Customer Success", group: "Customer-Facing", subRoles: ["CSM", "CS-Lead", "VP", "Director"], defaultGreeting: "cs_csm_healthcare" },
  { id: "support", name: "Support", group: "Customer-Facing", subRoles: ["Agent", "Manager", "Director"], defaultGreeting: "support_manager_saas" },
  { id: "product", name: "Product", group: "Product & Engineering", subRoles: ["PM", "Sr PM", "Group PM", "Director", "CPO"], defaultGreeting: "product_pm_saas" },
  { id: "engineering", name: "Engineering", group: "Product & Engineering", subRoles: ["IC", "Manager", "Director", "VP", "CTO"], defaultGreeting: "eng_em_manufacturing" },
  { id: "finance", name: "Finance", group: "Operations", subRoles: ["Analyst", "Manager", "Director", "CFO", "VP"], defaultGreeting: "finance_fpa_saas" },
  { id: "legal", name: "Legal", group: "Operations", subRoles: ["Paralegal", "Counsel", "Sr Counsel", "GC"], defaultGreeting: "legal_counsel_enterprise" },
  { id: "hr", name: "HR", group: "Operations", subRoles: ["HRBP", "HR-Ops", "CHRO", "Director", "Manager"], defaultGreeting: "hr_hrbp_professional_services" },
  { id: "supply-chain", name: "Supply Chain", group: "Operations", subRoles: ["Analyst", "Manager", "Director", "VP"], defaultGreeting: "supply_chain_manager_logistics" },
  { id: "service-operations", name: "Service Operations", group: "Operations", subRoles: ["Technician", "Dispatcher", "Manager", "Director"], defaultGreeting: "service_ops_field_manager_automotive" },
];

const GREETING_LINES: Record<string, { overnight: string; critical: string; invite: string; chips: string[] }> = {
  sales_ae_saas: { overnight: "Pipeline Scout ran at 6 AM. Coverage at 3.1× against 4× — 5 deals slipped, 3 going cold.", critical: "CFO reply waiting on Skyline.", invite: "Want me to draft the CFO reply?", chips: ["Draft Reply", "View Skyline", "Schedule Follow-up"] },
  cs_csm_healthcare: { overnight: "Renewal Watchdog scanned 47 accounts. Mercy Health BAA stalled 18 days at stage 4.", critical: "Lisa Wong pattern matches 3 prior cases.", invite: "Should I escalate Mercy\u2019s BAA?", chips: ["Escalate BAA", "View Account", "Schedule QBR"] },
  revops_lead_financial: { overnight: "6 reconciliation issues pending. 4 deals slipping Q3→Q4 where Accounting has them in Q3.", critical: "Forecast variance 2.3% from yesterday.", invite: "Shall I flag the reconciliation deltas?", chips: ["Flag Deltas", "View Forecast", "Notify Sales"] },
  marketing_content_retail: { overnight: "Winter launch post staged in Sanity. Hero image unsigned in DAM.", critical: "Last teaser pulled 1,400 organic visits.", invite: "Want me to compose the launch from Notion draft?", chips: ["Compose Launch", "Sign Image", "Schedule Post"] },
  eng_em_manufacturing: { overnight: "P1 incident on Helix — bulk export timing out 02:14 UTC, deploy correlation 0.83.", critical: "Rollback candidate ready.", invite: "Should I pre-draft the rollback?", chips: ["Pre-draft Rollback", "View Incident", "Schedule Post-mortem"] },
  finance_fpa_saas: { overnight: "ARR rollup $1.42M committed, 0.7% variance. 3 renewal forecasts missing rev-rec mapping.", critical: "NetSuite delta: 4 invoices unsettled.", invite: "Want me to close the unsettled invoices?", chips: ["Close Invoices", "View ARR", "Reconcile Forecasts"] },
  hr_hrbp_professional_services: { overnight: "Engagement declining 4 weeks in consulting practice. 11 flight-risk people identified.", critical: "I can defend with evidence.", invite: "Show me the defense?", chips: ["View Defense", "Schedule 1:1s", "Pull Engagement Data"] },
  product_pm_saas: { overnight: "Adoption funnel drops at step 3. 6 feature requests correlate to the drop.", critical: "Beta cohort engagement +12% over cohort 1.", invite: "Want me to prioritize the correlated requests?", chips: ["Prioritize Requests", "View Funnel", "Schedule Experiment"] },
  support_manager_saas: { overnight: "P0 queue clear. P1 backlog 12. SLA breach risk on 3 enterprise tickets.", critical: "Deflection pattern: \u2018export to CSV\u2019 returning empty rows.", invite: "Should I draft the KB fix?", chips: ["Draft KB Fix", "View Backlog", "Escalate Tickets"] },
  legal_counsel_enterprise: { overnight: "3 NDAs awaiting counter-signature >48h. 1 contract redline vs. playbook.", critical: "SOC2 evidence pack 12 days from due date.", invite: "Want me to draft the SOC2 reminder?", chips: ["Draft Reminder", "View NDAs", "Compare Redline"] },
  supply_chain_manager_logistics: { overnight: "Carrier exception rate +14% on Route-7. Lead time slipped on 2 critical SKUs.", critical: "Sourcing alternative flagged for Vendor-204.", invite: "Should I approve the alternative sourcing?", chips: ["Approve Sourcing", "View Route-7", "Contact Vendor"] },
  service_ops_field_manager_automotive: { overnight: "4 dispatch slots unassigned in NE region. 1 SLA at risk.", critical: "Uptime anomaly on tower 14 resolved.", invite: "Want me to reassign the dispatch slots?", chips: ["Reassign Slots", "View SLA Risk", "Schedule Maintenance"] },
};

const COMPANY_SIZES = [
  { label: "1\u201310", value: "1-10", connectors: 3, cadence: "Every 15 min" },
  { label: "11\u201350", value: "11-50", connectors: 5, cadence: "Every 10 min" },
  { label: "51\u2013200", value: "51-200", connectors: 10, cadence: "Every 5 min" },
  { label: "201\u2013500", value: "201-500", connectors: 15, cadence: "Every 3 min" },
  { label: "501\u20131k", value: "501-1000", connectors: 25, cadence: "Every 2 min" },
  { label: "1k\u20135k", value: "1000-5000", connectors: 40, cadence: "Real-time" },
  { label: "5k+", value: "5000+", connectors: 60, cadence: "Real-time" },
];

/* ═══════════════════════════════════════════════════════════════════════════
   CONNECTORS
   ═══════════════════════════════════════════════════════════════════════════ */

const INITIAL_CONNECTORS: ConnectorDef[] = [
  // Continuity Bridge (required, pre-selected)
  { id: "continuity-bridge", name: "Continuity Bridge", group: "Continuity Bridge", icon: <Link2 className="w-5 h-5" />, description: "Required base layer. Syncs all entity changes across your workspace.", entities: ["All Entities"], connected: true, syncStatus: "success" },
  // Storage
  { id: "google-drive", name: "Google Drive", group: "Storage", icon: <HardDrive className="w-5 h-5" />, description: "Sync documents, folders, and shared drives", entities: ["Files", "Folders", "Permissions"], connected: false, syncStatus: "idle" },
  { id: "onedrive", name: "OneDrive", group: "Storage", icon: <Cloud className="w-5 h-5" />, description: "Sync Microsoft 365 files and shared libraries", entities: ["Files", "Folders", "Permissions"], connected: false, syncStatus: "idle" },
  { id: "notion", name: "Notion", group: "Storage", icon: <BookOpen className="w-5 h-5" />, description: "Sync pages, databases, and wiki content", entities: ["Pages", "Databases", "Blocks"], connected: false, syncStatus: "idle" },
  { id: "confluence", name: "Confluence", group: "Storage", icon: <FileText className="w-5 h-5" />, description: "Sync spaces, pages, and knowledge base articles", entities: ["Spaces", "Pages", "Comments"], connected: false, syncStatus: "idle" },
  { id: "slack-history", name: "Slack History", group: "Storage", icon: <MessageSquare className="w-5 h-5" />, description: "Sync message history, channels, and threads", entities: ["Messages", "Channels", "Threads"], connected: false, syncStatus: "idle" },
  // MCP Servers
  { id: "mcp-stdio", name: "MCP Stdio", group: "MCP Servers", icon: <Server className="w-5 h-5" />, description: "Local stdio-based MCP server integration", entities: ["Commands", "Responses", "Sessions"], connected: false, syncStatus: "idle" },
  { id: "mcp-sse", name: "MCP SSE", group: "MCP Servers", icon: <Server className="w-5 h-5" />, description: "Server-Sent Events MCP transport", entities: ["Events", "Streams", "Contexts"], connected: false, syncStatus: "idle" },
  // AI Providers
  { id: "claude", name: "Claude", group: "AI Providers", icon: <Sparkle className="w-5 h-5" />, description: "Anthropic Claude for reasoning and analysis", entities: ["Completions", "Embeddings"], connected: false, syncStatus: "idle" },
  { id: "gpt", name: "OpenAI GPT", group: "AI Providers", icon: <Brain className="w-5 h-5" />, description: "OpenAI GPT-4 for generation and summarization", entities: ["Completions", "Embeddings"], connected: false, syncStatus: "idle" },
  { id: "gemini", name: "Google Gemini", group: "AI Providers", icon: <Zap className="w-5 h-5" />, description: "Google Gemini for multimodal AI tasks", entities: ["Completions", "Embeddings"], connected: false, syncStatus: "idle" },
  // Native
  { id: "salesforce", name: "Salesforce", group: "Native", icon: <Database className="w-5 h-5" />, description: "Sync contacts, accounts, opportunities, and activities", entities: ["Contacts", "Accounts", "Opportunities", "Tasks"], connected: false, syncStatus: "idle" },
  { id: "hubspot", name: "HubSpot", group: "Native", icon: <Database className="w-5 h-5" />, description: "Sync contacts, companies, deals, and engagements", entities: ["Contacts", "Companies", "Deals", "Tickets"], connected: false, syncStatus: "idle" },
  { id: "gmail", name: "Gmail", group: "Native", icon: <Mail className="w-5 h-5" />, description: "Sync emails, threads, and calendar events", entities: ["Emails", "Threads", "Drafts"], connected: false, syncStatus: "idle" },
  { id: "slack", name: "Slack", group: "Native", icon: <MessageSquare className="w-5 h-5" />, description: "Sync messages, channels, and mentions", entities: ["Messages", "Channels", "Users"], connected: false, syncStatus: "idle" },
  { id: "calendar", name: "Google Calendar", group: "Native", icon: <Calendar className="w-5 h-5" />, description: "Sync events, meetings, and attendees", entities: ["Events", "Meetings", "Attendees"], connected: false, syncStatus: "idle" },
  { id: "zendesk", name: "Zendesk", group: "Native", icon: <FileText className="w-5 h-5" />, description: "Sync tickets, agents, and satisfaction scores", entities: ["Tickets", "Agents", "Articles"], connected: false, syncStatus: "idle" },
  { id: "github", name: "GitHub", group: "Native", icon: <GitBranch className="w-5 h-5" />, description: "Sync issues, pull requests, and commits", entities: ["Issues", "Pull Requests", "Commits"], connected: false, syncStatus: "idle" },
  { id: "jira", name: "Jira", group: "Native", icon: <Layers className="w-5 h-5" />, description: "Sync issues, projects, and sprints", entities: ["Issues", "Projects", "Sprints"], connected: false, syncStatus: "idle" },
];

const AI_PREFERENCES: AIPreferenceDef[] = [
  { id: "ambient-insights", label: "Ambient Insights", description: "AI quietly surfaces relevant context as you work", enabled: true },
  { id: "smart-suggestions", label: "Smart Suggestions", description: "Propose next actions based on entity relationships", enabled: true },
  { id: "auto-entity-link", label: "Auto Entity Link", description: "Automatically connect related entities across tools", enabled: true },
  { id: "human-approval", label: "Human Approval Required", description: "AI proposals must be approved before execution", enabled: true },
  { id: "high-confidence", label: "High Confidence Threshold", description: "Only auto-execute actions above threshold confidence", enabled: false },
  { id: "anomaly-detection", label: "Anomaly Detection", description: "Alert on unusual patterns in entity data", enabled: true },
  { id: "trend-insights", label: "Trend Insights", description: "Surface emerging trends across your workspace", enabled: true },
  { id: "cross-tool-analysis", label: "Cross-Tool Analysis", description: "Correlate signals across multiple data sources", enabled: true },
];

const PRIMARY_GOALS = [
  { id: "organize", label: "Organize", icon: <LayoutDashboard className="w-5 h-5" />, desc: "Unify scattered data into a single source of truth" },
  { id: "insights", label: "Insights", icon: <Lightbulb className="w-5 h-5" />, desc: "Surface intelligence and patterns across tools" },
  { id: "context", label: "Context", icon: <Eye className="w-5 h-5" />, desc: "Get relevant context at the right moment" },
  { id: "team", label: "Team", icon: <Users className="w-5 h-5" />, desc: "Align your team around shared knowledge" },
  { id: "automate", label: "Automate", icon: <Workflow className="w-5 h-5" />, desc: "Reduce manual work with AI-powered workflows" },
  { id: "documentation", label: "Documentation", icon: <BookOpen className="w-5 h-5" />, desc: "Auto-generate and keep docs in sync" },
];

const STEPS: StepDef[] = [
  { key: "usage-type", label: "Usage" },
  { key: "industry", label: "Industry" },
  { key: "department-role", label: "Role" },
  { key: "company-size", label: "Size" },
  { key: "connectors", label: "Connect" },
  { key: "desired-outcome", label: "Goals" },
  { key: "workspace-review", label: "Launch" },
];

/* ═══════════════════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════════════════ */

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* ═══════════════════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════════════════ */

function ProgressSteps({
  currentStep,
  completedSteps,
  onStepClick,
}: {
  currentStep: StepKey;
  completedSteps: Set<StepKey>;
  onStepClick: (step: StepKey) => void;
}) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = completedSteps.has(step.key);
          const isActive = index === currentIndex;
          const isPast = index < currentIndex;
          const clickable = isCompleted || isPast;

          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => clickable && onStepClick(step.key)}
                  disabled={!clickable}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                    isActive && "bg-[#2563EB] text-white",
                    isCompleted && "bg-[#10B981] text-white",
                    !isActive && !isCompleted && "bg-[#E5E7EB] text-[#9CA3AF]",
                    clickable && !isActive && "hover:ring-2 hover:ring-[#2563EB]/30 cursor-pointer",
                    !clickable && "cursor-default"
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
                </button>
                <span
                  className={cn(
                    "text-xs font-medium",
                    isActive && "text-[#2563EB]",
                    isCompleted && "text-[#10B981]",
                    !isActive && !isCompleted && "text-[#9CA3AF]"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-2 transition-colors",
                    isPast || isCompleted ? "bg-[#10B981]" : "bg-[#E5E7EB]"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Step 0: Usage Type ── */

function UsageTypeStep({
  value,
  onChange,
  onNext,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
}) {
  const options = [
    { id: "personal", label: "Personal", icon: <User className="w-6 h-6" />, desc: "For individual use with a single workspace" },
    { id: "work", label: "Work", icon: <Briefcase className="w-6 h-6" />, desc: "For my team or department at a company" },
    { id: "business", label: "Business", icon: <Building2 className="w-6 h-6" />, desc: "For the entire organization with multiple teams" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#2563EB]/10 text-[#2563EB] rounded-full text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          Welcome to IntegrateWise
        </div>
        <h1 className="text-3xl font-bold text-[#1F2937]">How will you use IntegrateWise?</h1>
        <p className="text-[#6B7280] max-w-lg mx-auto leading-relaxed">
          This helps us set up the right workspace model for you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              "text-left bg-white rounded-xl border p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]",
              value === opt.id
                ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                : "border-[#E5E7EB]"
            )}
          >
            <div className="w-12 h-12 rounded-md bg-[#F8F9FA] flex items-center justify-center mb-3 text-[#2563EB]">
              {opt.icon}
            </div>
            <h3 className="font-semibold text-[#1F2937] mb-1">{opt.label}</h3>
            <p className="text-sm text-[#6B7280]">{opt.desc}</p>
            {value === opt.id && (
              <div className="mt-3 flex items-center gap-1.5 text-sm text-[#2563EB] font-medium">
                <CheckCircle2 className="w-4 h-4" /> Selected
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="flex justify-center pt-2">
        <button
          onClick={onNext}
          disabled={!value}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-3 rounded-md font-medium transition-colors",
            value
              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
          )}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 1: Industry ── */

function IndustryStep({
  value,
  otherText,
  onChange,
  onOtherTextChange,
  onNext,
  onBack,
}: {
  value: string;
  otherText: string;
  onChange: (v: string) => void;
  onOtherTextChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const selectedIndustry = INDUSTRIES.find((i) => i.id === value);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">What industry are you in?</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          We tailor compliance, connectors, and language to your industry.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {INDUSTRIES.map((ind) => (
          <button
            key={ind.id}
            onClick={() => onChange(ind.id)}
            className={cn(
              "flex items-center gap-3 text-left bg-white rounded-xl border p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]",
              value === ind.id
                ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                : "border-[#E5E7EB]"
            )}
          >
            <div className="w-10 h-10 rounded-md bg-[#F8F9FA] flex items-center justify-center text-[#2563EB] flex-shrink-0">
              {ind.icon}
            </div>
            <div className="min-w-0">
              <p className="font-medium text-[#1F2937] text-sm">{ind.name}</p>
              {ind.compliance.length > 0 && (
                <div className="flex items-center gap-1 mt-1 flex-wrap">
                  {ind.compliance.map((c) => (
                    <span key={c} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#10B981]/10 text-[#10B981] rounded text-[10px] font-medium">
                      <Shield className="w-2.5 h-2.5" />
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {value === ind.id && <CheckCircle2 className="w-5 h-5 text-[#2563EB] ml-auto flex-shrink-0" />}
          </button>
        ))}

        {/* Other option */}
        <button
          onClick={() => onChange("other")}
          className={cn(
            "flex items-center gap-3 text-left bg-white rounded-xl border p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]",
            value === "other"
              ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
              : "border-[#E5E7EB]"
          )}
        >
          <div className="w-10 h-10 rounded-md bg-[#F8F9FA] flex items-center justify-center text-[#6B7280] flex-shrink-0">
            <Pencil className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-[#1F2937] text-sm">Other</p>
          </div>
          {value === "other" && <CheckCircle2 className="w-5 h-5 text-[#2563EB] ml-auto flex-shrink-0" />}
        </button>
      </div>

      {value === "other" && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
            Please specify your industry
          </label>
          <input
            type="text"
            value={otherText}
            onChange={(e) => onOtherTextChange(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[#D1D5DB] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 hover:border-[#9CA3AF] transition-colors"
            placeholder="e.g., Agriculture, Energy, Real Estate"
          />
        </div>
      )}

      {selectedIndustry && selectedIndustry.compliance.length > 0 && (
        <div className="bg-[#10B981]/5 border border-[#10B981]/20 rounded-xl p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-[#10B981]">Compliance Ready</p>
            <p className="text-sm text-[#6B7280]">
              IntegrateWise supports {selectedIndustry.compliance.join(", ")} compliance out of the box with soft-sync defaults and audit trails.
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!value || (value === "other" && !otherText.trim())}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors",
            value && (value !== "other" || otherText.trim())
              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
          )}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 2: Department & Role ── */

function DepartmentRoleStep({
  department,
  subRole,
  industry,
  onDepartmentChange,
  onSubRoleChange,
  onNext,
  onBack,
}: {
  department: string;
  subRole: string;
  industry: string;
  onDepartmentChange: (v: string) => void;
  onSubRoleChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const selectedDept = DEPARTMENTS.find((d) => d.id === department);

  const grouped = DEPARTMENTS.reduce<Record<string, DeptDef[]>>((acc, d) => {
    acc[d.group] = acc[d.group] || [];
    acc[d.group].push(d);
    return acc;
  }, {});

  const groupOrder = ["Revenue", "Customer-Facing", "Product & Engineering", "Operations"];

  // Resolve greeting based on dept + industry
  const resolveGreeting = () => {
    if (!selectedDept) return null;
    const greetingId = selectedDept.defaultGreeting;
    return GREETING_LINES[greetingId] || null;
  };

  const greeting = resolveGreeting();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">What department and role?</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          This shapes your AI twin\u2019s vocabulary, governance, and greeting style.
        </p>
      </div>

      {/* Department groups */}
      <div className="space-y-4">
        {groupOrder.map((group) => (
          <div key={group}>
            <h3 className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">{group}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {grouped[group]?.map((dept) => (
                <button
                  key={dept.id}
                  onClick={() => {
                    onDepartmentChange(dept.id);
                    onSubRoleChange(dept.subRoles[0]);
                  }}
                  className={cn(
                    "flex items-center gap-3 text-left bg-white rounded-xl border p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]",
                    department === dept.id
                      ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                      : "border-[#E5E7EB]"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#1F2937] text-sm">{dept.name}</p>
                  </div>
                  {department === dept.id && <CheckCircle2 className="w-5 h-5 text-[#2563EB] flex-shrink-0" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-role selector */}
      {selectedDept && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <label className="block text-sm font-medium text-[#1F2937] mb-3">
            Your role in {selectedDept.name}
          </label>
          <div className="flex flex-wrap gap-2">
            {selectedDept.subRoles.map((role) => (
              <button
                key={role}
                onClick={() => onSubRoleChange(role)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                  subRole === role
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#F8F9FA] border border-[#E5E7EB] text-[#6B7280] hover:text-[#1F2937]"
                )}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Twin Greeting Preview */}
      {greeting && (
        <div className="bg-[#2563EB]/5 border border-[#2563EB]/20 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-semibold text-[#2563EB]">Twin Greeting Preview</h3>
            <span className="ml-auto text-xs text-[#9CA3AF]">
              {selectedDept?.name} &middot; {INDUSTRIES.find((i) => i.id === industry)?.name || "SaaS"}
            </span>
          </div>
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-4 space-y-2">
            <p className="text-sm text-[#6B7280]">
              <span className="font-medium text-[#1F2937]">Overnight:</span> {greeting.overnight}
            </p>
            <p className="text-sm text-[#6B7280]">
              <span className="font-medium text-[#EF4444]">Critical:</span> {greeting.critical}
            </p>
            <p className="text-sm text-[#2563EB] font-medium">
              {greeting.invite}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {greeting.chips.map((chip) => (
                <span
                  key={chip}
                  className="px-2.5 py-1 bg-[#F8F9FA] border border-[#E5E7EB] rounded-full text-xs text-[#1F2937] font-medium"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!department || !subRole}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors",
            department && subRole
              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
          )}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 3: Company Size ── */

function CompanySizeStep({
  value,
  onChange,
  onNext,
  onBack,
}: {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const selected = COMPANY_SIZES.find((s) => s.value === value);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">How big is your company?</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          This determines connector quotas and sync cadence.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {COMPANY_SIZES.map((size) => (
          <button
            key={size.value}
            onClick={() => onChange(size.value)}
            className={cn(
              "text-left bg-white rounded-xl border p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]",
              value === size.value
                ? "border-[#2563EB] ring-2 ring-[#2563EB]/20"
                : "border-[#E5E7EB]"
            )}
          >
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-[#2563EB]" />
              {value === size.value && <CheckCircle2 className="w-5 h-5 text-[#2563EB]" />}
            </div>
            <p className="font-semibold text-[#1F2937]">{size.label}</p>
            <p className="text-xs text-[#6B7280] mt-1">{size.connectors} connectors</p>
            <p className="text-xs text-[#9CA3AF]">{size.cadence}</p>
          </button>
        ))}
      </div>

      {selected && (
        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <h3 className="text-sm font-semibold text-[#1F2937] mb-3">Plan Preview</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-[#9CA3AF]">Connector Quota</p>
              <p className="font-semibold text-[#1F2937]">{selected.connectors}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Sync Cadence</p>
              <p className="font-semibold text-[#1F2937]">{selected.cadence}</p>
            </div>
            <div>
              <p className="text-[#9CA3AF]">Entity Limit</p>
              <p className="font-semibold text-[#1F2937]">Unlimited</p>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!value}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors",
            value
              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
          )}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 4: Connectors ── */

function ConnectorsStep({
  connectors,
  onToggle,
  onNext,
  onBack,
}: {
  connectors: ConnectorDef[];
  onToggle: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const [showOAuthModal, setShowOAuthModal] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<string>("All");

  const groups = ["All", ...Array.from(new Set(connectors.map((c) => c.group)))];

  const filtered =
    activeGroup === "All"
      ? connectors
      : connectors.filter((c) => c.group === activeGroup);

  const connectedCount = connectors.filter((c) => c.connected).length;
  const totalCount = connectors.length;

  const handleToggle = (id: string) => {
    const conn = connectors.find((c) => c.id === id);
    if (!conn) return;

    if (!conn.connected) {
      // Simulate OAuth for non-required connectors
      if (conn.group !== "Continuity Bridge") {
        setShowOAuthModal(conn.name);
        onToggle(id); // set to syncing
        setTimeout(() => {
          setShowOAuthModal(null);
          onToggle(id); // trigger the "complete" sync effect
        }, 2000);
        return;
      }
    }
    onToggle(id);
  };

  const getSyncIcon = (status: ConnectorDef["syncStatus"]) => {
    switch (status) {
      case "syncing":
        return <RefreshCw className="w-4 h-4 text-[#2563EB] animate-spin" />;
      case "success":
        return <CheckCircle2 className="w-4 h-4 text-[#10B981]" />;
      case "error":
        return <AlertTriangle className="w-4 h-4 text-[#EF4444]" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1F2937]">Connect Your Tools</h2>
          <p className="text-sm text-[#6B7280] mt-1">
            Link your data sources to create a unified entity graph.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-[#10B981]/10 text-[#10B981] rounded-full text-sm font-medium">
          <CheckCircle2 className="w-4 h-4" />
          {connectedCount} of {totalCount} connected
        </div>
      </div>

      {/* Group filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {groups.map((g) => (
          <button
            key={g}
            onClick={() => setActiveGroup(g)}
            className={cn(
              "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
              activeGroup === g
                ? "bg-[#2563EB] text-white"
                : "bg-white border border-[#E5E7EB] text-[#6B7280] hover:text-[#1F2937]"
            )}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Connector grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((source) => (
          <div
            key={source.id}
            className={cn(
              "bg-white rounded-xl border p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all",
              source.connected
                ? "border-[#10B981] ring-1 ring-[#10B981]/20"
                : "border-[#E5E7EB] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)]"
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-md flex items-center justify-center",
                    source.connected ? "bg-[#10B981]/10" : "bg-[#F8F9FA]"
                  )}
                >
                  {source.connected ? (
                    <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  ) : (
                    <span className="text-[#6B7280]">{source.icon}</span>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-[#1F2937]">{source.name}</h3>
                  <span className="text-xs text-[#9CA3AF]">{source.group}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getSyncIcon(source.syncStatus)}
                <button
                  onClick={() => handleToggle(source.id)}
                  disabled={source.group === "Continuity Bridge"}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                    source.group === "Continuity Bridge"
                      ? "bg-[#10B981]/10 text-[#10B981] cursor-default"
                      : source.connected
                      ? "bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20"
                      : "bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                  )}
                >
                  {source.group === "Continuity Bridge" ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Required
                    </>
                  ) : source.connected ? (
                    <>
                      <Unplug className="w-3.5 h-3.5" /> Disconnect
                    </>
                  ) : (
                    <>
                      <Plug className="w-3.5 h-3.5" /> Connect
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-sm text-[#6B7280] mb-3">{source.description}</p>

            <div className="flex items-center gap-2 flex-wrap">
              {source.entities.map((entity) => (
                <span
                  key={entity}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-[#F8F9FA] rounded-full text-xs text-[#6B7280]"
                >
                  <CircleDot className="w-2.5 h-2.5 text-[#2563EB]" />
                  {entity}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* OAuth Modal */}
      {showOAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl border border-[#E5E7EB] p-8 shadow-[0_4px_24px_rgba(0,0,0,0.12)] max-w-sm w-full mx-4 text-center space-y-4">
            <div className="w-16 h-16 bg-[#2563EB]/10 rounded-full flex items-center justify-center mx-auto">
              <ExternalLink className="w-8 h-8 text-[#2563EB]" />
            </div>
            <h3 className="text-lg font-semibold text-[#1F2937]">Redirecting to Nango...</h3>
            <p className="text-sm text-[#6B7280]">
              Connecting to <span className="font-medium text-[#1F2937]">{showOAuthModal}</span>. You\u2019ll be redirected back automatically.
            </p>
            <div className="flex justify-center">
              <Loader2 className="w-6 h-6 text-[#2563EB] animate-spin" />
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-md font-medium transition-colors"
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 5: Desired Outcome ── */

function DesiredOutcomeStep({
  primaryGoal,
  onPrimaryGoalChange,
  aiPreferences,
  onTogglePreference,
  approvalThreshold,
  onThresholdChange,
  onNext,
  onBack,
}: {
  primaryGoal: string;
  onPrimaryGoalChange: (v: string) => void;
  aiPreferences: AIPreferenceDef[];
  onTogglePreference: (id: string) => void;
  approvalThreshold: number;
  onThresholdChange: (v: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">What do you want to achieve?</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          Set your primary goal and AI behavior preferences.
        </p>
      </div>

      {/* Primary Goal */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-semibold text-[#1F2937] mb-3">Primary Goal</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {PRIMARY_GOALS.map((goal) => (
            <button
              key={goal.id}
              onClick={() => onPrimaryGoalChange(goal.id)}
              className={cn(
                "text-left rounded-lg border p-4 transition-all hover:shadow-[0_2px_8px_rgba(0,0,0,0.04)]",
                primaryGoal === goal.id
                  ? "border-[#2563EB] bg-[#2563EB]/5 ring-1 ring-[#2563EB]/20"
                  : "border-[#E5E7EB] bg-white"
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="text-[#2563EB]">{goal.icon}</div>
                {primaryGoal === goal.id && <CheckCircle2 className="w-4 h-4 text-[#2563EB] ml-auto" />}
              </div>
              <p className="font-medium text-[#1F2937] text-sm">{goal.label}</p>
              <p className="text-xs text-[#6B7280] mt-1">{goal.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Approval Threshold */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
          <h3 className="font-semibold text-[#1F2937]">Approval Threshold</h3>
          <span className="ml-auto text-sm font-medium text-[#2563EB]">{approvalThreshold}%</span>
        </div>
        <input
          type="range"
          min={50}
          max={100}
          value={approvalThreshold}
          onChange={(e) => onThresholdChange(Number(e.target.value))}
          className="w-full h-2 bg-[#E5E7EB] rounded-full appearance-none cursor-pointer accent-[#2563EB]"
        />
        <div className="flex justify-between mt-2 text-xs text-[#9CA3AF]">
          <span>More Automation (50%)</span>
          <span>More Control (100%)</span>
        </div>
      </div>

      {/* AI Preferences */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <h3 className="text-sm font-semibold text-[#1F2937] mb-3">AI Preferences</h3>
        <div className="space-y-3">
          {aiPreferences.map((pref) => (
            <div
              key={pref.id}
              className="flex items-start gap-4 p-3 rounded-lg border border-[#E5E7EB] hover:bg-[#F8F9FA]/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-medium text-[#1F2937] text-sm">{pref.label}</h4>
                  <button
                    onClick={() => onTogglePreference(pref.id)}
                    className={cn(
                      "relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0",
                      pref.enabled ? "bg-[#2563EB]" : "bg-[#D1D5DB]"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        pref.enabled ? "translate-x-6" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
                <p className="text-sm text-[#6B7280] mt-0.5">{pref.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onNext}
          disabled={!primaryGoal}
          className={cn(
            "inline-flex items-center gap-2 px-6 py-2.5 rounded-md font-medium transition-colors",
            primaryGoal
              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              : "bg-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed"
          )}
        >
          Continue
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ── Step 6: Workspace Name & Review ── */

function WorkspaceReviewStep({
  workspaceName,
  onWorkspaceNameChange,
  allData,
  onBack,
  onLaunch,
}: {
  workspaceName: string;
  onWorkspaceNameChange: (v: string) => void;
  allData: OnboardingData;
  onBack: () => void;
  onLaunch: () => void;
}) {
  const [launching, setLaunching] = useState(false);
  const [launched, setLaunched] = useState(false);

  const handleLaunch = () => {
    setLaunching(true);
    onLaunch();
  };

  // Expose launch success setter to parent via a callback ref pattern
  // We'll use a local effect to handle external launch state
  useEffect(() => {
    if (allData.launchSuccess) {
      setLaunching(false);
      setLaunched(true);
    }
  }, [allData.launchSuccess]);

  const slug = slugify(workspaceName || "my-workspace");

  const connectedConnectors = allData.connectors.filter((c) => c.connected);

  if (launched) {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-[#10B981]/10 rounded-full flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="w-10 h-10 text-[#10B981]" />
          </div>
          <h2 className="text-2xl font-bold text-[#1F2937]">Workspace Launched!</h2>
          <p className="text-[#6B7280] max-w-md mx-auto">
            Your <span className="font-semibold text-[#1F2937]">{workspaceName}</span> workspace is ready.
            AI is now ambiently monitoring your connected data sources.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h3 className="font-semibold text-[#1F2937]">What\u2019s Next?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { icon: <Search className="w-4 h-4 text-[#2563EB]" />, title: "Explore Your Entities", desc: "Browse contacts, companies, and deals" },
              { icon: <Brain className="w-4 h-4 text-[#10B981]" />, title: "Review AI Insights", desc: "Check the intelligence dashboard" },
              { icon: <Users className="w-4 h-4 text-[#F59E0B]" />, title: "Invite Your Team", desc: "Collaborate with colleagues" },
              { icon: <Settings className="w-4 h-4 text-[#6B7280]" />, title: "Configure Workflows", desc: "Set up automation rules" },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 p-3 rounded-lg bg-[#F8F9FA] hover:bg-[#E5E7EB]/50 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-md bg-white flex items-center justify-center flex-shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="font-medium text-[#1F2937] text-sm">{item.title}</p>
                  <p className="text-xs text-[#6B7280]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <a
            href="/dashboard-home"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-md font-medium transition-colors"
          >
            Go to Dashboard
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">Review & Launch</h2>
        <p className="text-sm text-[#6B7280] mt-1">
          Verify your setup and name your workspace before launching.
        </p>
      </div>

      {/* Workspace Name */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <label className="block text-sm font-medium text-[#1F2937] mb-1.5">
          Workspace Name
        </label>
        <div className="relative">
          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
          <input
            type="text"
            value={workspaceName}
            onChange={(e) => onWorkspaceNameChange(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-md border border-[#D1D5DB] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 hover:border-[#9CA3AF] transition-colors"
            placeholder="e.g., Acme Corporation"
          />
        </div>
        <p className="text-xs text-[#6B7280] mt-2">
          Domain preview: <span className="font-medium text-[#2563EB]">{slug}.integratewise.ai</span>
        </p>
      </div>

      {/* Full Review Card */}
      <div className="bg-white rounded-xl border border-[#E5E7EB] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
        <h3 className="font-semibold text-[#1F2937]">Your Setup</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Usage Type</span>
            <span className="font-medium text-[#1F2937] capitalize">{allData.usageType}</span>
          </div>
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Industry</span>
            <span className="font-medium text-[#1F2937]">
              {allData.industry === "other"
                ? allData.industryOther
                : INDUSTRIES.find((i) => i.id === allData.industry)?.name || allData.industry}
            </span>
          </div>
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Department</span>
            <span className="font-medium text-[#1F2937]">
              {DEPARTMENTS.find((d) => d.id === allData.department)?.name || allData.department}
            </span>
          </div>
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Role</span>
            <span className="font-medium text-[#1F2937]">{allData.subRole}</span>
          </div>
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Company Size</span>
            <span className="font-medium text-[#1F2937]">
              {COMPANY_SIZES.find((s) => s.value === allData.companySize)?.label || allData.companySize}
            </span>
          </div>
          <div className="flex justify-between p-3 bg-[#F8F9FA] rounded-lg">
            <span className="text-[#6B7280]">Primary Goal</span>
            <span className="font-medium text-[#1F2937]">
              {PRIMARY_GOALS.find((g) => g.id === allData.primaryGoal)?.label || allData.primaryGoal}
            </span>
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#6B7280]">Connectors</span>
            <span className="text-sm font-medium text-[#10B981]">{connectedConnectors.length} connected</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {allData.connectors.map((conn) => (
              <span
                key={conn.id}
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs",
                  conn.connected
                    ? "bg-[#10B981]/10 text-[#10B981]"
                    : "bg-[#F8F9FA] text-[#9CA3AF]"
                )}
              >
                {conn.connected ? <Check className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                {conn.name}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#6B7280]">AI Preferences</span>
            <span className="text-sm font-medium text-[#2563EB]">{allData.approvalThreshold}% threshold</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {allData.aiPreferences
              .filter((p) => p.enabled)
              .map((pref) => (
                <span
                  key={pref.id}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-[#2563EB]/10 text-[#2563EB] rounded-full text-xs"
                >
                  <Check className="w-3 h-3" />
                  {pref.label}
                </span>
              ))}
          </div>
        </div>
      </div>

      <div className="bg-[#2563EB]/5 border border-[#2563EB]/20 rounded-xl p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-[#2563EB]">Ready to Launch</p>
          <p className="text-sm text-[#6B7280]">
            You can always add more connectors or adjust preferences later from workspace settings.
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D1D5DB] text-[#1F2937] rounded-md font-medium hover:bg-[#F8F9FA] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={handleLaunch}
          disabled={launching || !workspaceName.trim()}
          className={cn(
            "inline-flex items-center gap-2 px-8 py-2.5 rounded-md font-medium transition-colors",
            launching || !workspaceName.trim()
              ? "bg-[#2563EB]/80 text-white cursor-not-allowed"
              : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
          )}
        >
          {launching ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Launching...
            </>
          ) : (
            <>
              <Rocket className="w-4 h-4" />
              Launch Workspace
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN DATA INTERFACE
   ═══════════════════════════════════════════════════════════════════════════ */

interface OnboardingData {
  usageType: string;
  industry: string;
  industryOther: string;
  department: string;
  subRole: string;
  companySize: string;
  connectors: ConnectorDef[];
  primaryGoal: string;
  aiPreferences: AIPreferenceDef[];
  approvalThreshold: number;
  workspaceName: string;
  launchSuccess: boolean;
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════════════ */

export default function OnboardingPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<StepKey>("usage-type");
  const [completedSteps, setCompletedSteps] = useState<Set<StepKey>>(new Set());
  const [onboardingToken, setOnboardingToken] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [data, setData] = useState<OnboardingData>({
    usageType: "",
    industry: "",
    industryOther: "",
    department: "",
    subRole: "",
    companySize: "",
    connectors: INITIAL_CONNECTORS.map((c) => ({ ...c })),
    primaryGoal: "",
    aiPreferences: AI_PREFERENCES.map((p) => ({ ...p })),
    approvalThreshold: 85,
    workspaceName: "",
    launchSuccess: false,
  });

  // Load token from sessionStorage on mount
  useEffect(() => {
    const stored = sessionStorage.getItem("onboardingToken");
    if (stored) setOnboardingToken(stored);
  }, []);

  const stepOrder: StepKey[] = STEPS.map((s) => s.key);

  const currentIndex = stepOrder.indexOf(currentStep);

  const updateData = useCallback(
    <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const commitStep = async (stepIndex: number, payload: Record<string, unknown>) => {
    if (!onboardingToken) return true; // Allow offline progression for demo
    try {
      setSaving(true);
      setSaveError(null);
      const res = await onboardingStep(stepIndex, payload, onboardingToken);
      if (res.onboardingToken && res.onboardingToken !== onboardingToken) {
        setOnboardingToken(res.onboardingToken);
        sessionStorage.setItem("onboardingToken", res.onboardingToken);
      }
      setSaving(false);
      return res.success;
    } catch (err) {
      setSaving(false);
      setSaveError(err instanceof Error ? err.message : "Failed to save step");
      return false;
    }
  };

  const goToStep = (step: StepKey) => {
    const targetIndex = stepOrder.indexOf(step);
    if (targetIndex <= currentIndex || completedSteps.has(step)) {
      setCurrentStep(step);
      setSaveError(null);
    }
  };

  const nextStep = async () => {
    const stepIndex = currentIndex;
    let payload: Record<string, unknown> = {};

    switch (currentStep) {
      case "usage-type":
        payload = { usageType: data.usageType };
        break;
      case "industry":
        payload = {
          industry: data.industry === "other" ? data.industryOther : data.industry,
          industryRaw: data.industry,
          industryOther: data.industryOther,
        };
        break;
      case "department-role":
        payload = { department: data.department, subRole: data.subRole };
        break;
      case "company-size":
        payload = { companySize: data.companySize };
        break;
      case "connectors":
        payload = {
          connectedConnectors: data.connectors.filter((c) => c.connected).map((c) => c.id),
        };
        break;
      case "desired-outcome":
        payload = {
          primaryGoal: data.primaryGoal,
          aiPreferences: data.aiPreferences.filter((p) => p.enabled).map((p) => p.id),
          approvalThreshold: data.approvalThreshold,
        };
        break;
      case "workspace-review":
        // launch handled separately
        break;
    }

    const success = await commitStep(stepIndex, payload);
    if (!success && onboardingToken) return; // block if backend commit failed and we have a token

    setCompletedSteps((prev) => new Set(prev).add(currentStep));
    if (currentIndex < stepOrder.length - 1) {
      setCurrentStep(stepOrder[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
      setSaveError(null);
    }
  };

  const handleLaunch = async () => {
    try {
      if (onboardingToken) {
        const res = await onboardingComplete(onboardingToken);
        if (res.success && res.dashboardUrl) {
          setData((prev) => ({ ...prev, launchSuccess: true }));
          // Redirect after a short delay so the user sees the success animation
          setTimeout(() => {
            router.push(res.dashboardUrl || "/dashboard-home");
          }, 2500);
          return;
        }
      }
      // Fallback for demo / no token
      setData((prev) => ({ ...prev, launchSuccess: true }));
      setTimeout(() => {
        router.push("/dashboard-home");
      }, 2500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Launch failed");
    }
  };

  const toggleConnector = (id: string) => {
    setData((prev) => {
      const next = prev.connectors.map((c) => {
        if (c.id !== id) return c;
        if (c.group === "Continuity Bridge") return c; // cannot toggle required
        const newConnected = !c.connected;
        return {
          ...c,
          connected: newConnected,
          syncStatus: newConnected ? "syncing" : "idle" as ConnectorDef["syncStatus"],
        };
      });
      // Simulate sync completion
      const target = next.find((c) => c.id === id);
      if (target && target.connected && target.syncStatus === "syncing") {
        setTimeout(() => {
          setData((p) => ({
            ...p,
            connectors: p.connectors.map((c) =>
              c.id === id ? { ...c, syncStatus: "success" as ConnectorDef["syncStatus"] } : c
            ),
          }));
        }, 1500);
      }
      return { ...prev, connectors: next };
    });
  };

  const togglePreference = (id: string) => {
    setData((prev) => ({
      ...prev,
      aiPreferences: prev.aiPreferences.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p
      ),
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <ProgressSteps
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={goToStep}
        />

        {saveError && (
          <div className="mb-4 bg-[#EF4444]/5 border border-[#EF4444]/20 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#EF4444] flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-[#EF4444]">Error</p>
              <p className="text-sm text-[#6B7280]">{saveError}</p>
            </div>
          </div>
        )}

        {saving && (
          <div className="mb-4 flex items-center gap-2 text-sm text-[#6B7280]">
            <RefreshCw className="w-4 h-4 animate-spin text-[#2563EB]" />
            Saving...
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#E5E7EB] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          {currentStep === "usage-type" && (
            <UsageTypeStep
              value={data.usageType}
              onChange={(v) => updateData("usageType", v)}
              onNext={nextStep}
            />
          )}

          {currentStep === "industry" && (
            <IndustryStep
              value={data.industry}
              otherText={data.industryOther}
              onChange={(v) => updateData("industry", v)}
              onOtherTextChange={(v) => updateData("industryOther", v)}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {currentStep === "department-role" && (
            <DepartmentRoleStep
              department={data.department}
              subRole={data.subRole}
              industry={data.industry}
              onDepartmentChange={(v) => updateData("department", v)}
              onSubRoleChange={(v) => updateData("subRole", v)}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {currentStep === "company-size" && (
            <CompanySizeStep
              value={data.companySize}
              onChange={(v) => updateData("companySize", v)}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {currentStep === "connectors" && (
            <ConnectorsStep
              connectors={data.connectors}
              onToggle={toggleConnector}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {currentStep === "desired-outcome" && (
            <DesiredOutcomeStep
              primaryGoal={data.primaryGoal}
              onPrimaryGoalChange={(v) => updateData("primaryGoal", v)}
              aiPreferences={data.aiPreferences}
              onTogglePreference={togglePreference}
              approvalThreshold={data.approvalThreshold}
              onThresholdChange={(v) => updateData("approvalThreshold", v)}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}

          {currentStep === "workspace-review" && (
            <WorkspaceReviewStep
              workspaceName={data.workspaceName}
              onWorkspaceNameChange={(v) => updateData("workspaceName", v)}
              allData={data}
              onBack={prevStep}
              onLaunch={handleLaunch}
            />
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-[#9CA3AF]">
            Need help?{" "}
            <button className="text-[#2563EB] hover:underline">Contact Support</button>
          </p>
        </div>
      </div>
    </div>
  );
}
