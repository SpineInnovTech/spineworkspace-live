"use client";

import { useState } from "react";
import {
  Settings,
  Users,
  Plug,
  Brain,
  Shield,
  Key,
  AlertTriangle,
  ChevronRight,
  Save,
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Check,
  X,
  RefreshCw,
  ExternalLink,
  Lock,
  Unlock,
  Clock,
  Mail,
  Globe,
  Database,
  Zap,
  BarChart3,
  FileText,
  MessageSquare,
  MoreHorizontal,
  Search,
  Pencil,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";

/* ─── Types ─── */

type TabKey =
  | "overview"
  | "members"
  | "integrations"
  | "ai"
  | "governance"
  | "security"
  | "danger";

interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Editor" | "Viewer";
  avatar: string;
  status: "Active" | "Pending";
  lastActive: string;
}

interface Integration {
  id: string;
  name: string;
  provider: string;
  category: string;
  status: "Connected" | "Disconnected" | "Error";
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  iconBg: string;
  lastSync: string;
  syncHealth: "good" | "warning" | "error";
  records: number;
}

interface AuditEntry {
  id: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  severity: "info" | "warning" | "critical";
}

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsed: string;
  scopes: string[];
}

/* ─── Mock Data ─── */

const membersData: Member[] = [
  { id: "1", name: "Alex Chen", email: "alex@integratewise.io", role: "Owner", avatar: "AC", status: "Active", lastActive: "2 min ago" },
  { id: "2", name: "Sarah Miller", email: "sarah@integratewise.io", role: "Admin", avatar: "SM", status: "Active", lastActive: "1 hr ago" },
  { id: "3", name: "James Park", email: "james@integratewise.io", role: "Editor", avatar: "JP", status: "Active", lastActive: "3 hrs ago" },
  { id: "4", name: "Emily Davis", email: "emily@integratewise.io", role: "Editor", avatar: "ED", status: "Active", lastActive: "1 day ago" },
  { id: "5", name: "Michael Ross", email: "michael@integratewise.io", role: "Viewer", avatar: "MR", status: "Pending", lastActive: "—" },
];

const integrationsData: Integration[] = [
  { id: "1", name: "Salesforce CRM", provider: "salesforce", category: "CRM", status: "Connected", icon: Database, iconColor: "text-[#00A1E0]", iconBg: "bg-[#E8F8FF]", lastSync: "2 min ago", syncHealth: "good", records: 12480 },
  { id: "2", name: "HubSpot", provider: "hubspot", category: "CRM", status: "Connected", icon: Database, iconColor: "text-[#FF7A59]", iconBg: "bg-[#FFF0EB]", lastSync: "15 min ago", syncHealth: "good", records: 8340 },
  { id: "3", name: "Slack", provider: "slack", category: "Messaging", status: "Connected", icon: MessageSquare, iconColor: "text-[#4A154B]", iconBg: "bg-[#F4E4F5]", lastSync: "1 min ago", syncHealth: "good", records: 45200 },
  { id: "4", name: "Jira", provider: "jira", category: "Project", status: "Connected", icon: FileText, iconColor: "text-[#0052CC]", iconBg: "bg-[#E5EDFA]", lastSync: "1 hr ago", syncHealth: "warning", records: 3870 },
  { id: "5", name: "Zendesk", provider: "zendesk", category: "Support", status: "Error", icon: Mail, iconColor: "text-[#03363D]", iconBg: "bg-[#E2E8E9]", lastSync: "3 days ago", syncHealth: "error", records: 0 },
  { id: "6", name: "Google Analytics", provider: "ga", category: "Analytics", status: "Disconnected", icon: BarChart3, iconColor: "text-[#E37400]", iconBg: "bg-[#FFF0E0]", lastSync: "—", syncHealth: "error", records: 0 },
  { id: "7", name: "Notion", provider: "notion", category: "Knowledge", status: "Connected", icon: FileText, iconColor: "text-[#000000]", iconBg: "bg-[#F0F0F0]", lastSync: "5 min ago", syncHealth: "good", records: 1450 },
  { id: "8", name: "Stripe", provider: "stripe", category: "Payments", status: "Connected", icon: Zap, iconColor: "text-[#635BFF]", iconBg: "bg-[#EFEDFF]", lastSync: "8 min ago", syncHealth: "good", records: 8920 },
];

const auditLogData: AuditEntry[] = [
  { id: "1", action: "Approved AI proposal: Update 47 contact records", actor: "Alex Chen", target: "Salesforce", timestamp: "2024-07-04 14:32", severity: "info" },
  { id: "2", action: "Integration reconnected: Zendesk", actor: "Sarah Miller", target: "Zendesk", timestamp: "2024-07-04 12:15", severity: "warning" },
  { id: "3", action: "Role changed: James Park → Admin", actor: "Alex Chen", target: "James Park", timestamp: "2024-07-03 09:47", severity: "info" },
  { id: "4", action: "Confidence threshold lowered to 0.72", actor: "Sarah Miller", target: "AI Settings", timestamp: "2024-07-02 16:22", severity: "warning" },
  { id: "5", action: "New member invited: michael@integratewise.io", actor: "Alex Chen", target: "Workspace", timestamp: "2024-07-01 11:05", severity: "info" },
  { id: "6", action: "API key regenerated: Production Key", actor: "Alex Chen", target: "API Keys", timestamp: "2024-06-30 18:40", severity: "critical" },
  { id: "7", action: "HITL override: Blocked auto-merge of 120 duplicates", actor: "Sarah Miller", target: "Governance", timestamp: "2024-06-29 10:18", severity: "warning" },
  { id: "8", action: "Knowledge graph rebuilt (3.2M entities)", actor: "System", target: "Continuity", timestamp: "2024-06-28 03:00", severity: "info" },
];

const apiKeysData: ApiKey[] = [
  { id: "1", name: "Production Key", prefix: "iw_live_••••••••••a3f2", createdAt: "2024-01-15", lastUsed: "2 min ago", scopes: ["read", "write", "admin"] },
  { id: "2", name: "Staging Key", prefix: "iw_test_••••••••••b8c1", createdAt: "2024-03-22", lastUsed: "1 hr ago", scopes: ["read", "write"] },
  { id: "3", name: "Analytics Export", prefix: "iw_read_••••••••••d4e5", createdAt: "2024-05-10", lastUsed: "3 days ago", scopes: ["read"] },
];

/* ─── Helpers ─── */

const roleBadge = (role: Member["role"]) => {
  const styles = {
    Owner: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    Admin: "bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]",
    Editor: "bg-[#F0FDF4] text-[#22C55E] border-[#BBF7D0]",
    Viewer: "bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]",
  };
  return styles[role];
};

const healthDot = (health: Integration["syncHealth"]) => {
  const colors = {
    good: "bg-[#10B981]",
    warning: "bg-[#F59E0B]",
    error: "bg-[#EF4444]",
  };
  return colors[health];
};

const severityBadge = (severity: AuditEntry["severity"]) => {
  const styles = {
    info: "bg-[#F3F4F6] text-[#374151]",
    warning: "bg-[#FFFBEB] text-[#B45309]",
    critical: "bg-[#FEF2F2] text-[#EF4444]",
  };
  return styles[severity];
};

/* ─── Component ─── */

export default function SettingsWorkspacePage() {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [workspaceName, setWorkspaceName] = useState("Business Operations");
  const [workspaceDesc, setWorkspaceDesc] = useState("Primary workspace for sales and marketing operations across all territories.");
  const [timezone, setTimezone] = useState("America/Los_Angeles");
  const [autoSave, setAutoSave] = useState(true);
  const [hitlEnabled, setHitlEnabled] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(75);
  const [ambientAI, setAmbientAI] = useState(true);
  const [autoApproveLow, setAutoApproveLow] = useState(false);
  const [auditRetention, setAuditRetention] = useState("90");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [searchMembers, setSearchMembers] = useState("");
  const [searchIntegrations, setSearchIntegrations] = useState("");
  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "overview", label: "Overview", icon: Settings },
    { key: "members", label: "Members", icon: Users },
    { key: "integrations", label: "Integrations", icon: Plug },
    { key: "ai", label: "AI Preferences", icon: Brain },
    { key: "governance", label: "Governance", icon: Shield },
    { key: "security", label: "Security & API", icon: Key },
    { key: "danger", label: "Danger Zone", icon: AlertTriangle },
  ];

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filteredMembers = membersData.filter(
    (m) =>
      m.name.toLowerCase().includes(searchMembers.toLowerCase()) ||
      m.email.toLowerCase().includes(searchMembers.toLowerCase())
  );

  const filteredIntegrations = integrationsData.filter(
    (i) =>
      i.name.toLowerCase().includes(searchIntegrations.toLowerCase()) ||
      i.category.toLowerCase().includes(searchIntegrations.toLowerCase())
  );

  /* ─── Render ─── */

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* ── Sidebar ── */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] sticky top-14 h-[calc(100vh-56px)] flex flex-col">
        <div className="px-4 py-4">
          <h2 className="text-[12px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-3">Workspace Settings</h2>
          <nav className="flex flex-col gap-0.5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all ${
                    isActive
                      ? "bg-[#EFF6FF] text-[#2563EB]"
                      : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#374151]"
                  }`}
                >
                  <tab.icon className={`w-4.5 h-4.5 ${isActive ? "text-[#2563EB]" : "text-[#9CA3AF]"}`} />
                  <span>{tab.label}</span>
                  {tab.key === "danger" && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-4 py-4 border-t border-[#E5E7EB]">
          <div className="bg-[#F9FAFB] rounded-lg p-3 border border-[#E5E7EB]">
            <p className="text-[12px] font-medium text-[#374151] mb-1">Workspace ID</p>
            <div className="flex items-center gap-2">
              <code className="text-[12px] text-[#6B7280] font-mono">ws_bx9k2m7p</code>
              <button
                onClick={() => navigator.clipboard.writeText("ws_bx9k2m7p")}
                className="p-1 rounded hover:bg-[#E5E7EB] text-[#9CA3AF] transition-colors"
                title="Copy ID"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-bold text-[#1F2937] tracking-tight">{tabs.find((t) => t.key === activeTab)?.label}</h1>
            <p className="text-[13px] text-[#6B7280] mt-0.5">
              {activeTab === "overview" && "Manage your workspace identity and basic preferences"}
              {activeTab === "members" && "Invite and manage team access"}
              {activeTab === "integrations" && "Connect, sync, and control data sources"}
              {activeTab === "ai" && "Tune AI behavior and confidence thresholds"}
              {activeTab === "governance" && "Approval gates, audit trails, and compliance"}
              {activeTab === "security" && "API keys and access controls"}
              {activeTab === "danger" && "Irreversible actions. Proceed with caution."}
            </p>
          </div>
          {activeTab !== "danger" && activeTab !== "security" && (
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[13px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors"
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? "Saved" : "Save Changes"}
            </button>
          )}
        </div>

        {/* ═══ OVERVIEW ═══ */}
        {activeTab === "overview" && (
          <div className="flex flex-col gap-5">
            {/* Identity Card */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[15px] font-semibold text-[#1F2937]">Workspace Identity</h3>
                <span className="text-[12px] font-medium text-[#10B981] bg-[#F0FDF4] px-2.5 py-1 rounded-full border border-[#BBF7D0]">Active</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Workspace Name</label>
                  <input
                    type="text"
                    value={workspaceName}
                    onChange={(e) => setWorkspaceName(e.target.value)}
                    className="w-full h-10 px-3 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Timezone</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full h-10 pl-9 pr-3 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all appearance-none"
                    >
                      <option value="America/Los_Angeles">America/Los Angeles (PST)</option>
                      <option value="America/New_York">America/New York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                      <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Description</label>
                  <textarea
                    value={workspaceDesc}
                    onChange={(e) => setWorkspaceDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2.5 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Workspace Stats */}
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: "Members", value: "5", icon: Users, color: "text-[#2563EB]", bg: "bg-[#EFF6FF]" },
                { label: "Integrations", value: "6", icon: Plug, color: "text-[#10B981]", bg: "bg-[#F0FDF4]" },
                { label: "Entities", value: "42.1K", icon: Database, color: "text-[#7C3AED]", bg: "bg-[#F5F3FF]" },
                { label: "AI Proposals", value: "1,240", icon: Brain, color: "text-[#F59E0B]", bg: "bg-[#FFFBEB]" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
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

            {/* Preferences */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-4">Preferences</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-[14px] font-medium text-[#1F2937]">Auto-save drafts</p>
                    <p className="text-[13px] text-[#6B7280]">Automatically save entity edits every 5 seconds</p>
                  </div>
                  <button onClick={() => setAutoSave(!autoSave)} className="transition-transform">
                    {autoSave ? (
                      <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-[#D1D5DB]" />
                    )}
                  </button>
                </div>
                <div className="border-t border-[#E5E7EB]" />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-[14px] font-medium text-[#1F2937]">Compact view</p>
                    <p className="text-[13px] text-[#6B7280]">Reduce card padding and show denser tables</p>
                  </div>
                  <ToggleLeft className="w-9 h-9 text-[#D1D5DB]" />
                </div>
                <div className="border-t border-[#E5E7EB]" />
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-[14px] font-medium text-[#1F2937]">Email notifications</p>
                    <p className="text-[13px] text-[#6B7280]">Receive daily digest and AI proposal alerts</p>
                  </div>
                  <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ MEMBERS ═══ */}
        {activeTab === "members" && (
          <div className="flex flex-col gap-5">
            {/* Search + Invite */}
            <div className="flex items-center gap-4">
              <div className="relative w-[320px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchMembers}
                  onChange={(e) => setSearchMembers(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
              </div>
              <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[13px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors ml-auto">
                <Plus className="w-4 h-4" />
                Invite Member
              </button>
            </div>

            {/* Members Table */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Member</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Role</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Last Active</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => (
                    <tr key={member.id} className="border-b border-[#E5E7EB] last:border-b-0 hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] flex items-center justify-center text-white text-[12px] font-semibold">
                            {member.avatar}
                          </div>
                          <div>
                            <p className="text-[14px] font-medium text-[#1F2937]">{member.name}</p>
                            <p className="text-[12px] text-[#6B7280]">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-[12px] font-medium px-2.5 py-1 rounded-full border ${roleBadge(member.role)}`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-[12px] font-medium ${member.status === "Active" ? "text-[#10B981]" : "text-[#F59E0B]"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${member.status === "Active" ? "bg-[#10B981]" : "bg-[#F59E0B]"}`} />
                          {member.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[13px] text-[#6B7280]">{member.lastActive}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors" title="Edit role">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button className="p-2 rounded-md hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition-colors" title="Remove">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredMembers.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-[14px] text-[#6B7280]">No members found</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ INTEGRATIONS ═══ */}
        {activeTab === "integrations" && (
          <div className="flex flex-col gap-5">
            {/* Search + Connect */}
            <div className="flex items-center gap-4">
              <div className="relative w-[320px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <input
                  type="text"
                  placeholder="Search integrations..."
                  value={searchIntegrations}
                  onChange={(e) => setSearchIntegrations(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-[14px] bg-white border border-[#E5E7EB] rounded-lg text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
                />
              </div>
              <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[13px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors ml-auto">
                <Plus className="w-4 h-4" />
                Add Integration
              </button>
            </div>

            {/* Integration Cards */}
            <div className="grid grid-cols-2 gap-4">
              {filteredIntegrations.map((integration) => (
                <div
                  key={integration.id}
                  className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] hover:border-[#D1D5DB] transition-all duration-150"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${integration.iconBg} flex items-center justify-center`}>
                        <integration.icon className={`w-5 h-5 ${integration.iconColor}`} />
                      </div>
                      <div>
                        <h4 className="text-[14px] font-semibold text-[#1F2937]">{integration.name}</h4>
                        <p className="text-[12px] text-[#6B7280]">{integration.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                        integration.status === "Connected"
                          ? "bg-[#F0FDF4] text-[#10B981]"
                          : integration.status === "Error"
                          ? "bg-[#FEF2F2] text-[#EF4444]"
                          : "bg-[#F3F4F6] text-[#6B7280]"
                      }`}>
                        {integration.status}
                      </span>
                      {integration.status === "Connected" && (
                        <span className={`w-2 h-2 rounded-full ${healthDot(integration.syncHealth)}`} title="Sync health" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mb-4 text-[12px] text-[#6B7280]">
                    <span className="flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Last sync: {integration.lastSync}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5" />
                      {integration.records.toLocaleString()} records
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {integration.status === "Connected" ? (
                      <>
                        <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-md border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
                          <RefreshCw className="w-4 h-4" />
                          Sync Now
                        </button>
                        <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-md border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
                          <Settings className="w-4 h-4" />
                          Configure
                        </button>
                        <button className="flex items-center justify-center px-3 py-2 text-[13px] font-medium rounded-md border border-[#FEF2F2] text-[#EF4444] hover:bg-[#FEF2F2] transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : integration.status === "Error" ? (
                      <>
                        <button className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors">
                          <RefreshCw className="w-4 h-4" />
                          Reconnect
                        </button>
                        <button className="flex items-center justify-center px-3 py-2 text-[13px] font-medium rounded-md border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-md bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors">
                        <Plug className="w-4 h-4" />
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {filteredIntegrations.length === 0 && (
              <div className="text-center py-12 bg-white border border-[#E5E7EB] rounded-xl">
                <Plug className="w-10 h-10 text-[#D1D5DB] mx-auto mb-3" />
                <p className="text-[14px] text-[#6B7280]">No integrations found</p>
                <p className="text-[13px] text-[#9CA3AF]">Try adjusting your search</p>
              </div>
            )}
          </div>
        )}

        {/* ═══ AI PREFERENCES ═══ */}
        {activeTab === "ai" && (
          <div className="flex flex-col gap-5">
            {/* Ambient AI */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Ambient AI</h3>
                  <p className="text-[13px] text-[#6B7280] mt-0.5">Let AI run in the background, surfacing proposals as you work</p>
                </div>
                <button onClick={() => setAmbientAI(!ambientAI)} className="transition-transform">
                  {ambientAI ? (
                    <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-[#D1D5DB]" />
                  )}
                </button>
              </div>
              {ambientAI && (
                <div className="bg-[#EFF6FF] rounded-lg p-3 border border-[#BFDBFE] flex items-start gap-2">
                  <Brain className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                  <p className="text-[13px] text-[#1D4ED8]">
                    AI is currently watching 8 data streams and has 3 pending proposals for your review in the AI Workbench.
                  </p>
                </div>
              )}
            </div>

            {/* Confidence Threshold */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-1">Confidence Threshold</h3>
              <p className="text-[13px] text-[#6B7280] mb-4">AI proposals above this threshold require human approval. Lower = more proposals.</p>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={confidenceThreshold}
                  onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                  className="flex-1 h-2 bg-[#E5E7EB] rounded-full appearance-none accent-[#2563EB] cursor-pointer"
                />
                <span className="text-[18px] font-bold text-[#2563EB] w-16 text-right">{confidenceThreshold}%</span>
              </div>
              <div className="flex items-center justify-between mt-2 text-[12px] text-[#9CA3AF]">
                <span>Permissive (0%)</span>
                <span>Strict (100%)</span>
              </div>
            </div>

            {/* HITL Toggle */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Human-in-the-Loop (HITL)</h3>
                  <p className="text-[13px] text-[#6B7280] mt-0.5">Require explicit approval before any AI writes data to connected systems</p>
                </div>
                <button onClick={() => setHitlEnabled(!hitlEnabled)} className="transition-transform">
                  {hitlEnabled ? (
                    <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-[#D1D5DB]" />
                  )}
                </button>
              </div>
            </div>

            {/* Auto-approve Low Risk */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Auto-approve Low Risk</h3>
                  <p className="text-[13px] text-[#6B7280] mt-0.5">Allow AI to execute proposals scoring &lt; 0.3 risk without approval</p>
                </div>
                <button onClick={() => setAutoApproveLow(!autoApproveLow)} className="transition-transform">
                  {autoApproveLow ? (
                    <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                  ) : (
                    <ToggleLeft className="w-9 h-9 text-[#D1D5DB]" />
                  )}
                </button>
              </div>
            </div>

            {/* AI Models */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-4">Model Configuration</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Primary Model</label>
                  <select className="w-full h-10 px-3 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all appearance-none">
                    <option>GPT-4o (OpenAI)</option>
                    <option>Claude 3.5 Sonnet (Anthropic)</option>
                    <option>Gemini 1.5 Pro (Google)</option>
                    <option>Llama 3.1 70B (Meta)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#374151] mb-1.5">Embedding Model</label>
                  <select className="w-full h-10 px-3 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all appearance-none">
                    <option>text-embedding-3-large</option>
                    <option>text-embedding-3-small</option>
                    <option>cohere-embed-v3</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ GOVERNANCE ═══ */}
        {activeTab === "governance" && (
          <div className="flex flex-col gap-5">
            {/* Approval Gates */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-4">Approval Gates</h3>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Entity writes to CRM", desc: "Any AI update to Salesforce, HubSpot, etc.", locked: true },
                  { label: "Bulk operations (>100 records)", desc: "Mass updates, deduplication, merges", locked: true },
                  { label: "Data deletion", desc: "Removing entities or relationships from Spine", locked: true },
                  { label: "Integration configuration changes", desc: "Adding/removing connected sources", locked: false },
                ].map((gate) => (
                  <div key={gate.label} className="flex items-center justify-between py-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-[14px] font-medium text-[#1F2937]">{gate.label}</p>
                        {gate.locked && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#EF4444] bg-[#FEF2F2] px-1.5 py-0.5 rounded border border-[#FECACA]">
                            <Lock className="w-3 h-3" />
                            Required
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#6B7280]">{gate.desc}</p>
                    </div>
                    <ToggleRight className="w-9 h-9 text-[#2563EB]" />
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Retention */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-4">Audit Log Retention</h3>
              <div className="flex items-center gap-3 mb-4">
                <select
                  value={auditRetention}
                  onChange={(e) => setAuditRetention(e.target.value)}
                  className="h-10 px-3 text-[14px] bg-[#F9FAFB] border border-[#D1D5DB] rounded-lg text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all appearance-none"
                >
                  <option value="30">30 days</option>
                  <option value="90">90 days</option>
                  <option value="180">180 days</option>
                  <option value="365">1 year</option>
                  <option value="forever">Forever</option>
                </select>
                <span className="text-[13px] text-[#6B7280]">All governance events and AI decisions are retained for compliance.</span>
              </div>
            </div>

            {/* Audit Log Table */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[#1F2937]">Recent Audit Events</h3>
                <button className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors">
                  View All
                </button>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Event</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Actor</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Target</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Time</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogData.map((entry) => (
                    <tr key={entry.id} className="border-b border-[#E5E7EB] last:border-b-0 hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-5 py-3.5 text-[13px] text-[#1F2937] font-medium">{entry.action}</td>
                      <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{entry.actor}</td>
                      <td className="px-5 py-3.5 text-[13px] text-[#6B7280]">{entry.target}</td>
                      <td className="px-5 py-3.5 text-[13px] text-[#9CA3AF]">{entry.timestamp}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${severityBadge(entry.severity)}`}>
                          {entry.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═══ SECURITY ═══ */}
        {activeTab === "security" && (
          <div className="flex flex-col gap-5">
            {/* API Keys */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">API Keys</h3>
                  <p className="text-[13px] text-[#6B7280] mt-0.5">Manage programmatic access to your workspace</p>
                </div>
                <button className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] text-white text-[13px] font-medium rounded-md hover:bg-[#1D4ED8] transition-colors">
                  <Plus className="w-4 h-4" />
                  New Key
                </button>
              </div>
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-[#F9FAFB]">
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Name</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Key</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Scopes</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider">Last Used</th>
                    <th className="px-5 py-3 text-[12px] font-semibold text-[#6B7280] uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {apiKeysData.map((key) => (
                    <tr key={key.id} className="border-b border-[#E5E7EB] last:border-b-0 hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-5 py-4">
                        <p className="text-[14px] font-medium text-[#1F2937]">{key.name}</p>
                        <p className="text-[12px] text-[#9CA3AF]">Created {key.createdAt}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <code className="text-[13px] text-[#6B7280] font-mono">
                            {showApiKey[key.id] ? "iw_live_a3f2c8d1e5b7" : key.prefix}
                          </code>
                          <button
                            onClick={() => setShowApiKey((prev) => ({ ...prev, [key.id]: !prev[key.id] }))}
                            className="p-1 rounded hover:bg-[#E5E7EB] text-[#9CA3AF] transition-colors"
                          >
                            {showApiKey[key.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => navigator.clipboard.writeText("iw_live_a3f2c8d1e5b7")}
                            className="p-1 rounded hover:bg-[#E5E7EB] text-[#9CA3AF] transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          {key.scopes.map((scope) => (
                            <span key={scope} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#374151] border border-[#E5E7EB]">
                              {scope}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[13px] text-[#6B7280]">{key.lastUsed}</td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-2 rounded-md hover:bg-[#F3F4F6] text-[#6B7280] hover:text-[#374151] transition-colors" title="Regenerate">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button className="p-2 rounded-md hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition-colors" title="Revoke">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* RBAC Summary */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <h3 className="text-[15px] font-semibold text-[#1F2937] mb-4">Role Permissions</h3>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { role: "Owner", perms: "Full access", color: "text-[#2563EB]", bg: "bg-[#EFF6FF]" },
                  { role: "Admin", perms: "Manage workspace, members, integrations", color: "text-[#7C3AED]", bg: "bg-[#F5F3FF]" },
                  { role: "Editor", perms: "Create, edit, and approve AI proposals", color: "text-[#22C55E]", bg: "bg-[#F0FDF4]" },
                  { role: "Viewer", perms: "Read-only access to entities and insights", color: "text-[#6B7280]", bg: "bg-[#F9FAFB]" },
                ].map((r) => (
                  <div key={r.role} className="rounded-lg border border-[#E5E7EB] p-4">
                    <span className={`text-[12px] font-semibold px-2 py-1 rounded-full ${r.bg} ${r.color} border border-current/20`}>
                      {r.role}
                    </span>
                    <p className="text-[13px] text-[#6B7280] mt-2 leading-relaxed">{r.perms}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ═══ DANGER ZONE ═══ */}
        {activeTab === "danger" && (
          <div className="flex flex-col gap-5">
            <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-5 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#EF4444] shrink-0 mt-0.5" />
              <div>
                <p className="text-[14px] font-semibold text-[#EF4444]">Danger Zone</p>
                <p className="text-[13px] text-[#B91C1C] mt-0.5">These actions are irreversible. Proceed with extreme caution.</p>
              </div>
            </div>

            {/* Delete Workspace */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Delete Workspace</h3>
                  <p className="text-[13px] text-[#6B7280] mt-1 max-w-lg">
                    This will permanently delete the workspace, all entities, relationships, knowledge, and integration configurations. This action cannot be undone.
                  </p>
                </div>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 bg-[#EF4444] text-white text-[13px] font-medium rounded-md hover:bg-[#DC2626] transition-colors"
                >
                  Delete Workspace
                </button>
              </div>

              {showDeleteConfirm && (
                <div className="mt-5 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                  <p className="text-[14px] font-medium text-[#EF4444] mb-3">
                    Type <span className="font-mono font-bold">{workspaceName}</span> to confirm deletion
                  </p>
                  <input
                    type="text"
                    value={deleteInput}
                    onChange={(e) => setDeleteInput(e.target.value)}
                    placeholder={`Type "${workspaceName}" to confirm`}
                    className="w-full max-w-md h-10 px-3 text-[14px] bg-white border border-[#FECACA] rounded-lg text-[#1F2937] placeholder:text-[#FCA5A5] focus:outline-none focus:border-[#EF4444] focus:ring-2 focus:ring-[#EF4444]/10 transition-all mb-3"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      disabled={deleteInput !== workspaceName}
                      className={`px-4 py-2 text-[13px] font-medium rounded-md transition-colors ${
                        deleteInput === workspaceName
                          ? "bg-[#EF4444] text-white hover:bg-[#DC2626]"
                          : "bg-[#FECACA] text-[#F87171] cursor-not-allowed"
                      }`}
                    >
                      Yes, Delete Everything
                    </button>
                    <button
                      onClick={() => { setShowDeleteConfirm(false); setDeleteInput(""); }}
                      className="px-4 py-2 text-[13px] font-medium rounded-md border border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB] transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Reset Data */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Reset Knowledge Graph</h3>
                  <p className="text-[13px] text-[#6B7280] mt-1 max-w-lg">
                    Clear all AI-learned relationships and inferred knowledge while keeping raw integration data. The graph will rebuild from scratch.
                  </p>
                </div>
                <button className="px-4 py-2 border border-[#EF4444] text-[#EF4444] text-[13px] font-medium rounded-md hover:bg-[#FEF2F2] transition-colors">
                  Reset Graph
                </button>
              </div>
            </div>

            {/* Disconnect All */}
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1F2937]">Disconnect All Integrations</h3>
                  <p className="text-[13px] text-[#6B7280] mt-1 max-w-lg">
                    Revoke all OAuth tokens and remove all connected data sources. Entity data will be archived but no longer synced.
                  </p>
                </div>
                <button className="px-4 py-2 border border-[#EF4444] text-[#EF4444] text-[13px] font-medium rounded-md hover:bg-[#FEF2F2] transition-colors">
                  Disconnect All
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
