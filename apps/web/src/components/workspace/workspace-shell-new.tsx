/**
 * Workspace Shell (NEW ARCHITECTURE)
 *
 * 2 Views: Personal | Work
 * - Personal: Same for everyone (tasks, calendar, notes)
 * - Work: Domain-specific content (role-based)
 * - Team: IGNORED FOR NOW (appears only when org adopts)
 *
 * Navigation: Header tabs (not sidebar context switcher)
 * AI Layer: Hidden by default (Cmd+K only)
 *
 * Content: Rendered via ContentRouter (lazy-loaded, density-gated)
 */

import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { FadeIn, StaggerChildren, StaggerItem, SlideUp, ScaleIn } from "@/components/motion";
import {
  LayoutDashboard,
  Search,
  Bell,
  User as UserIcon,
  Command,
  CheckSquare,
  CheckCircle,
  Calendar,
  CalendarDays,
  StickyNote,
  FileText,
  Briefcase,
  Bookmark,
  Home,
  Building2,
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Code,
  Mail,
  ShoppingCart,
  Wrench,
  GraduationCap,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Activity,
  MessageSquare,
  Phone,
  RefreshCw,
  AlertTriangle,
  Map,
  Shield,
  Plug,
  BookOpen,
  Heart,
  Zap,
  Repeat,
  Package,
  GitBranch,
  CreditCard,
  PieChart,
  Share2,
  Globe,
  Award,
  ShieldCheck,
  Ticket,
  TrendingDown,
  FormInput,
  FilePen,
  HeartPulse,
  ChevronDown,
} from "lucide-react";
import { LogoMark } from "../landing/Logo";
import { CommandPalette } from "../navigation/command-palette";
import { NotificationCenter } from "../notifications/notification-center";
import type { Domain } from "./workspace-config";
import { getDomainConfig, getWorkNavigation, getPersonalNavigation } from "./workspace-config";
import { ContentRouter } from "./content-router";
import { AnimatedContentRouter, FadeInSection } from "./animated-content-router";
import { L2DrawerProvider } from "../cognitive/l2-drawer-animated";
import { useFabricStatus, useScopedSlots } from "../hydration";

export type WorkspaceView = "PERSONAL" | "WORK";

interface WorkspaceShellNewProps {
  domain: Domain;
  userName: string;
  /** Department from onboarding (e.g. Customer Success, Sales) */
  department?: string;
  initialView?: WorkspaceView;
  /** Deep link path e.g. /work/dashboard or /personal/calendar */
  initialPath?: string;
  onLogout?: () => void;
}

// ─── ICON MAP ───────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, any> = {
  LayoutDashboard,
  CheckSquare,
  CheckCircle,
  Calendar,
  CalendarDays,
  StickyNote,
  FileText,
  Briefcase,
  Bookmark,
  Building2,
  Users,
  Target,
  TrendingUp,
  DollarSign,
  Code,
  Mail,
  ShoppingCart,
  Wrench,
  GraduationCap,
  BarChart3,
  Home,
  Activity,
  MessageSquare,
  Phone,
  RefreshCw,
  AlertTriangle,
  Map,
  Shield,
  Plug,
  BookOpen,
  Heart,
  Zap,
  Repeat,
  Package,
  GitBranch,
  CreditCard,
  PieChart,
  Share2,
  Globe,
  Award,
  ShieldCheck,
  Ticket,
  TrendingDown,
  FormInput,
  FileEdit: FilePen,
  HeartPulse,
};

const MODULE_PATH_MAP: Record<string, string> = {
  Home: "/work/dashboard",
  Projects: "/work/projects",
  Accounts: "/work/accounts",
  Contacts: "/work/contacts",
  Meetings: "/work/meetings",
  Docs: "/work/docs",
  Tasks: "/work/tasks",
  Calendar: "/personal/calendar",
  Notes: "/personal/notes",
  "Knowledge Space": "/work/docs",
  Team: "/work/team",
  Pipeline: "/work/pipeline",
  Risks: "/work/risks",
  Expansion: "/work/expansion",
  Analytics: "/work/analytics",
  Integrations: "/work/integrations",
  "AI Chat": "/work/dashboard",
  Settings: "/work/settings",
  Subscriptions: "/work/subscriptions",
  Profile: "/personal/dashboard",
  Campaigns: "/work/campaigns",
  Workflows: "/work/workflows",
  Deals: "/work/deals",
  Forecasting: "/work/forecasting",
  Activities: "/work/activities",
  Quotes: "/work/quotes",
  Attribution: "/work/attribution",
  Forms: "/work/forms",
  Social: "/work/social",
  "Email Studio": "/work/email",
  Blog: "/work/blog",
  SEO: "/work/seo",
  "Media Library": "/work/media",
  Pages: "/work/pages",
  Theme: "/work/theme",
  Website: "/work/website",
  RBAC: "/work/permissions",
  Approvals: "/work/compliance",
  Admin: "/work/users",
  "Account Health": "/work/account-health",
  "Account Team": "/work/account-team",
  "Tasks & Actions": "/work/tasks-cards",
  "Hub Home": "/personal/hub-home",
  Today: "/personal/hub-today",
  "Knowledge Hub": "/personal/knowledge-hub",
  "Pending review": "/work/pending-review",
  "Decision log": "/work/decision-log",
  "Revenue Command Center": "/work/revenue-command",
  "Pipeline Forecasting": "/work/pipeline-forecasting",
  Collections: "/work/collections",
  "Payment Portal": "/work/payment-portal",
  Compliance: "/work/compliance",
  "Data Governance": "/work/data-governance",
  "Invoice Approvals": "/work/invoice-approvals",
  Billing: "/work/billing",
  Accounting: "/work/accounting",
  "Tax Compliance": "/work/tax",
  Payroll: "/work/payroll",
  "Pipeline View": "/work/pipeline-view",
  Inventory: "/work/inventory",
  "Incident Queue": "/work/incident-queue",
  "Ops Command Center": "/work/ops-command-center",
  "SLA Dashboard": "/work/sla-dashboard",
  Renewals: "/work/renewals",
  "At-risk students": "/work/at-risk",
};

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

const DEFAULT_WORK_PATH = "/work/dashboard";
const DEFAULT_PERSONAL_PATH = "/personal/dashboard";

export function WorkspaceShellNew({
  domain,
  userName,
  department,
  initialView = "WORK",
  initialPath,
  onLogout,
}: WorkspaceShellNewProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const pathFromUrl = (() => {
    const p = location.pathname;
    if (p === "/app/settings") return "/work/settings";
    if (p.startsWith("/app/work/") || p.startsWith("/app/personal/")) {
      return p.slice(4); // "/app/work/dashboard" -> "/work/dashboard"
    }
    return null;
  })();

  const defaultPath = initialView === "PERSONAL" ? DEFAULT_PERSONAL_PATH : DEFAULT_WORK_PATH;
  const [activeView, setActiveView] = useState<WorkspaceView>(initialView);
  const [activePath, setActivePath] = useState(pathFromUrl || initialPath || defaultPath);

  // Sync URL when activePath changes (e.g. nav click)
  useEffect(() => {
    const targetPath = `/app${activePath}`;
    if (location.pathname !== targetPath) {
      navigate(targetPath, { replace: true });
    }
  }, [activePath, navigate, location.pathname]);

  // Sync activePath when URL changes externally (e.g. browser back, deep link)
  useEffect(() => {
    if (pathFromUrl && pathFromUrl !== activePath) {
      setActivePath(pathFromUrl);
      if (pathFromUrl.startsWith("/personal")) setActiveView("PERSONAL");
      else if (pathFromUrl.startsWith("/work")) setActiveView("WORK");
    }
  }, [pathFromUrl, activePath]);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Hydration Fabric status — live indicator in header
  const fabricStatus = useFabricStatus();

  // Scoped slots for view-based data routing
  // Each view loads only its relevant slots (personal, work, or team)
  const personalSlots = useScopedSlots("personal");
  const workSlots = useScopedSlots("work");
  const teamSlots = useScopedSlots("team");

  const domainConfig = getDomainConfig(domain);
  const currentNav =
    activeView === "PERSONAL" ? getPersonalNavigation() : getWorkNavigation(domain);

  // Extract moduleId from activePath: "/work/dashboard" → "dashboard"
  const moduleId = activePath.split("/").pop() || "dashboard";
  // For content routing, personal view uses PERSONAL domain
  const contentDomain = activeView === "PERSONAL" ? ("PERSONAL" as Domain) : domain;

  // ─── View Scope Documentation ──────────────────────────────────────────────
  // The workspace uses view-scoped slot loading for data optimization:
  //
  // PERSONAL view: Loads only personal slots (tasks, calendar, notes)
  //   - Same for all users regardless of domain
  //   - Typical slots: {tasks, calendar, notes, dashboard}
  //
  // WORK view: Loads domain-specific work slots
  //   - Content varies by domain (SALES, CS, REVOPS, etc.)
  //   - Typical slots: {signals, entities, knowledge, goals, connectors}
  //
  // TEAM view: Loads organization-level collaboration data
  //   - Presence and activity feeds shared across org
  //   - Typical slots: {team.presence, team.activity}
  // ─────────────────────────────────────────────────────────────────────────

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close user menu on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClick = () => setUserMenuOpen(false);
    const timer = setTimeout(() => document.addEventListener("click", handleClick), 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClick);
    };
  }, [userMenuOpen]);

  const resolveNavigationTarget = useCallback((value: string) => {
    if (value.startsWith("/")) return value;
    return MODULE_PATH_MAP[value] || "/work/dashboard";
  }, []);

  const handleNavigate = useCallback(
    (pathOrModule: string) => {
      const path = resolveNavigationTarget(pathOrModule);
      setActivePath(path);
      // Determine view from path
      if (path.startsWith("/personal")) {
        setActiveView("PERSONAL");
      } else if (path.startsWith("/work")) {
        setActiveView("WORK");
      }
    },
    [resolveNavigationTarget]
  );

  const handleDeepDive = useCallback(
    (target: string) => {
      // Maps landing use cases + command palette deep dives to workspace paths
      const deepDivePathMap: Record<string, string> = {
        "account-success": "/work/accounts",
        "customer-success": "/work/accounts",
        personal: "/personal/dashboard",
        revops: "/work/revenue",
        salesops: "/work/pipeline",
        sales: "/work/pipeline",
        marketing: "/work/campaigns",
        product: "/work/roadmap",
        bizops: "/work/projects",
        finance: "/work/revenue",
      };
      handleNavigate(deepDivePathMap[target] || "/work/dashboard");
    },
    [handleNavigate]
  );

  return (
    <L2DrawerProvider>
      <div
        className="h-screen w-screen flex flex-col overflow-hidden bg-page-surface-grey text-page-navy-dark font-sans"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {/* ─── HEADER (Enhanced with gradient and modern styling) ───────────────────── */}
        <header
          className="h-16 border-b border-[#D5DAE5] bg-white/95 backdrop-blur-xl flex items-center px-4 gap-6 shrink-0 text-page-navy-dark shadow-[0_1px_0_rgba(213,218,229,0.8)]"
          style={{ minHeight: 64 }}
        >
          {/* Logo with enhanced styling */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <LogoMark size={28} color="currentColor" />
              <div className="absolute inset-0 rounded-lg blur-xl bg-[linear-gradient(90deg,rgba(65,84,163,0.22),rgba(235,67,121,0.22))]" />
            </div>
            <span className="hidden bg-[linear-gradient(90deg,#6B7DC4,#F26694)] bg-clip-text text-sm font-bold text-transparent sm:inline">
              IntegrateWise
            </span>
          </div>

          {/* Enhanced View Tabs with modern styling */}
          <div className="flex items-center gap-1 rounded-xl border border-[#E8ECF2] bg-[#F0F2F7] p-1">
            {(["PERSONAL", "WORK"] as const).map((view) => (
              <motion.button
                key={view}
                onClick={() => {
                  setActiveView(view);
                  setActivePath(view === "PERSONAL" ? "/personal/dashboard" : "/work/dashboard");
                  // View switch triggers hydration of appropriate scoped slots:
                  // PERSONAL loads: personal slots (tasks, calendar, notes)
                  // WORK loads: work slots (signals, entities, knowledge, goals)
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeView === view
                    ? "text-white shadow-lg"
                    : "text-[#5F6E93] hover:bg-white hover:text-[#1B2544]"
                }`}
                style={
                  activeView === view
                    ? {
                        background: domainConfig.theme.accentGradient,
                        boxShadow: domainConfig.theme.accentStrongShadow,
                      }
                    : undefined
                }
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                layout
              >
                {view === "PERSONAL" ? "Personal" : "Work"}
              </motion.button>
            ))}
          </div>

          {/* Enhanced Search */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex-1 max-w-md h-10 px-4 rounded-xl flex items-center gap-3 text-sm transition-all duration-200 hover:scale-[1.02] group"
            style={{
              background: "#F0F2F7",
              border: "1px solid #E8ECF2",
              color: "#5F6E93",
              backdropFilter: "blur(8px)",
            }}
          >
            <div className="relative">
              <Search className="w-4 h-4" />
              <div className="absolute inset-0 rounded-full bg-page-primary/20 blur-sm opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <span className="hidden sm:inline font-medium">Search across all tools... (⌘K)</span>
            <span className="sm:hidden font-medium">Search...</span>
            <div className="ml-auto rounded-md border border-[#D5DAE5] bg-white px-2 py-1 text-xs text-[#5F6E93]">
              ⌘K
            </div>
          </button>

          <div className="flex-1" />

          {/* Enhanced Right Actions */}
          <div className="flex items-center gap-3">
            {/* Fabric Status Indicator */}
            <motion.button
              onClick={() => handleNavigate("/work/fabric-admin")}
              className="h-10 px-3 rounded-xl border border-[#E8ECF2] bg-white transition-all duration-200 flex items-center gap-2 group shadow-sm hover:border-[#D5DAE5]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={`Hydration Fabric: ${fabricStatus.initialized ? "Active" : fabricStatus.initializing ? "Loading" : "Idle"} · ${fabricStatus.slotCount} slots · ${fabricStatus.activeProviders.length} providers`}
            >
              <div className="relative">
                <GitBranch className="w-4 h-4 text-[#0EA5E9]" />
                <div className="absolute inset-0 rounded-full bg-page-primary/20 blur-sm opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <span
                className={`w-2 h-2 rounded-full ${
                  fabricStatus.error
                    ? "bg-red-400"
                    : fabricStatus.initialized
                      ? "bg-page-accent"
                      : "bg-yellow-400"
                } animate-pulse`}
              />
            </motion.button>

            {/* Enhanced Notifications */}
            <motion.button
              onClick={() => setNotificationOpen(true)}
              aria-label="Open notifications"
              title="Open notifications"
              className="w-10 h-10 rounded-xl border border-[#E8ECF2] bg-white transition-all duration-200 flex items-center justify-center relative group shadow-sm hover:border-[#D5DAE5]"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="relative">
                <Bell className="w-4 h-4 text-[#5F6E93]" />
                <div className="absolute inset-0 rounded-full bg-page-primary/10 blur-sm opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-gradient-to-r from-red-400 to-pink-400 animate-pulse shadow-lg shadow-red-400/50" />
            </motion.button>

            {/* Enhanced User Menu */}
            <div className="relative">
              <motion.button
                onClick={(e) => {
                  e.stopPropagation();
                  setUserMenuOpen(!userMenuOpen);
                }}
                className="h-10 px-3 rounded-xl border border-[#E8ECF2] bg-white transition-all duration-200 flex items-center gap-2 group shadow-sm hover:border-[#D5DAE5]"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="relative">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[linear-gradient(90deg,#4154A3,#EB4379)] text-xs font-bold text-white shadow-lg">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute inset-0 rounded-full bg-[linear-gradient(90deg,rgba(65,84,163,0.32),rgba(235,67,121,0.32))] blur-md opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#7B8AAD] transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                />
              </motion.button>

              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-[#E8ECF2] bg-white shadow-xl"
                >
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => handleNavigate("/personal/dashboard")}
                      className="w-full px-3 py-2 rounded-md hover:bg-[#F0F2F7] flex items-center gap-2 text-sm text-[#1B2544]"
                    >
                      <UserIcon className="w-4 h-4" />
                      Profile
                    </button>
                    <button
                      onClick={() => handleNavigate("/work/settings")}
                      className="w-full px-3 py-2 rounded-md hover:bg-[#F0F2F7] flex items-center gap-2 text-sm text-[#1B2544]"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                    <div className="my-1 h-px bg-[#E8ECF2]" />
                    <button
                      onClick={onLogout}
                      className="w-full px-3 py-2 rounded-md hover:bg-[#FFF1F2] flex items-center gap-2 text-sm text-[#D03568]"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </header>

        {/* ─── MAIN CONTENT ───────────────────────────────────────────────────── */}
        <div className="flex-1 flex overflow-hidden">
          {/* ─── ENHANCED LEFT NAVIGATION ──────────────────────────────────────────────── */}
          <nav className="w-64 border-r border-[#E8ECF2] bg-[#F8FAFC] backdrop-blur-xl flex flex-col overflow-hidden shrink-0 text-[#1B2544]">
            {/* Domain Badge (Work view only) */}
            {activeView === "WORK" && (
              <div className="border-b border-[#E8ECF2] bg-white/90 p-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="relative">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 shadow-lg"
                      style={{
                        background: domainConfig.theme.accentSoftSurface,
                        border: `1px solid ${domainConfig.theme.accentSoftBorder}`,
                      }}
                    >
                      {domainConfig.icon}
                    </div>
                    <div
                      className="absolute inset-0 rounded-xl"
                      style={{
                        background: domainConfig.theme.accentGlow,
                        filter: "blur(8px)",
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="truncate text-sm font-semibold text-[#1B2544]">
                      {domainConfig.label}
                    </div>
                    <div className="truncate text-xs text-[#7B8AAD]">{department || "Domain"}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Navigation Sections */}
            <div className="flex-1 overflow-y-auto p-3 space-y-6">
              {currentNav.map((section) => (
                <div key={section.label}>
                  <div className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-[#7B8AAD]">
                    {section.label}
                  </div>
                  <StaggerChildren stagger={0.03}>
                    <div className="space-y-1">
                      {section.items.map((item, idx) => {
                        const Icon = ICON_MAP[item.icon] || Home;
                        const isActive = activePath === item.path;

                        return (
                          <StaggerItem key={item.id}>
                            <motion.button
                              onClick={() => handleNavigate(item.path)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group ${
                                isActive
                                  ? "font-semibold text-[#1B2544] shadow-sm"
                                  : "text-[#5F6E93] hover:text-[#1B2544]"
                              }`}
                              style={
                                isActive
                                  ? {
                                      background: domainConfig.theme.accentSoftSurface,
                                      border: `1px solid ${domainConfig.theme.accentSoftBorder}`,
                                      boxShadow: domainConfig.theme.accentShadow,
                                    }
                                  : {
                                      background: "rgba(255, 255, 255, 0.6)",
                                      border: "1px solid transparent",
                                    }
                              }
                              whileHover={{
                                x: 6,
                                scale: 1.02,
                                background: isActive ? undefined : "#FFFFFF",
                              }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div className="relative">
                                <Icon className="w-4 h-4 shrink-0" />
                                {!isActive && (
                                  <div className="absolute inset-0 rounded-lg bg-page-primary/10 blur-sm opacity-0 transition-opacity group-hover:opacity-100" />
                                )}
                              </div>
                              <span className="flex-1 truncate font-medium">{item.label}</span>
                              {item.badge && (
                                <motion.span
                                  className="px-2 py-1 rounded-md text-xs font-bold bg-gradient-to-r from-red-400 to-pink-400 text-white shadow-lg shadow-red-400/30"
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                                >
                                  {item.badge}
                                </motion.span>
                              )}
                            </motion.button>
                          </StaggerItem>
                        );
                      })}
                    </div>
                  </StaggerChildren>
                </div>
              ))}
            </div>

            {/* Enhanced Bottom Actions */}
            <div className="space-y-2 border-t border-[#E8ECF2] bg-white/70 p-3">
              <motion.button
                onClick={() => handleNavigate("/work/fabric-admin")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group ${
                  moduleId === "fabric-admin"
                    ? "font-semibold text-[#1B2544] shadow-sm"
                    : "text-[#5F6E93] hover:text-[#1B2544]"
                }`}
                style={
                  moduleId === "fabric-admin"
                    ? {
                        background: domainConfig.theme.accentSoftSurface,
                        border: `1px solid ${domainConfig.theme.accentSoftBorder}`,
                        boxShadow: domainConfig.theme.accentShadow,
                      }
                    : {
                        background: "rgba(255, 255, 255, 0.6)",
                        border: "1px solid transparent",
                      }
                }
                whileHover={{
                  scale: 1.02,
                  background: moduleId === "fabric-admin" ? undefined : "#FFFFFF",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <GitBranch className="w-4 h-4" />
                <span className="flex-1 text-left font-medium">Fabric Admin</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    fabricStatus.initialized ? "bg-page-accent" : "bg-slate-500"
                  } ${fabricStatus.initialized ? "animate-pulse" : ""}`}
                />
              </motion.button>
              <motion.button
                onClick={() => handleNavigate("/work/settings")}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#5F6E93] hover:text-[#1B2544] transition-all duration-200 group"
                style={{
                  background: "rgba(255, 255, 255, 0.6)",
                  border: "1px solid transparent",
                }}
                whileHover={{
                  scale: 1.02,
                  background: "#FFFFFF",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Settings className="w-4 h-4" />
                <span className="font-medium">Settings</span>
              </motion.button>
              <motion.button
                onClick={() => setCommandPaletteOpen(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#5F6E93] hover:text-[#1B2544] transition-all duration-200 group"
                style={{
                  background: "rgba(255, 255, 255, 0.6)",
                  border: "1px solid transparent",
                }}
                whileHover={{
                  scale: 1.02,
                  background: "#FFFFFF",
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Command className="w-4 h-4" />
                <span className="flex-1 text-left font-medium">Command</span>
                <span className="text-xs text-[#9BA8C2]">⌘K</span>
              </motion.button>
            </div>
          </nav>

          {/* ─── ENHANCED MAIN CONTENT AREA ────────────────────────────────────────────── */}
          <main className="flex-1 overflow-hidden bg-page-surface-grey">
            <div className="h-full overflow-y-auto">
              <FadeInSection delay={0.1}>
                <AnimatedContentRouter
                  domain={contentDomain}
                  moduleId={moduleId}
                  forceRender={true}
                />
              </FadeInSection>
            </div>
          </main>
        </div>

        {/* Command Palette */}
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={handleNavigate}
          onDeepDive={handleDeepDive}
        />

        <NotificationCenter
          isOpen={notificationOpen}
          onClose={() => setNotificationOpen(false)}
          onNavigate={(module) => handleNavigate(module)}
        />
      </div>
    </L2DrawerProvider>
  );
}
