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
  "Today": "/personal/hub-today",
  "Knowledge Hub": "/personal/knowledge-hub",
  "Pending review": "/work/pending-review",
  "Decision log": "/work/decision-log",
  "Revenue Command Center": "/work/revenue-command",
  "Pipeline Forecasting": "/work/pipeline-forecasting",
  "Collections": "/work/collections",
  "Payment Portal": "/work/payment-portal",
  "Compliance": "/work/compliance",
  "Data Governance": "/work/data-governance",
  "Invoice Approvals": "/work/invoice-approvals",
  "Billing": "/work/billing",
  "Accounting": "/work/accounting",
  "Tax Compliance": "/work/tax",
  "Payroll": "/work/payroll",
  "Pipeline View": "/work/pipeline-view",
  "Inventory": "/work/inventory",
  "Incident Queue": "/work/incident-queue",
  "Ops Command Center": "/work/ops-command-center",
  "SLA Dashboard": "/work/sla-dashboard",
  "Renewals": "/work/renewals",
  "At-risk students": "/work/at-risk",
};

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

const DEFAULT_WORK_PATH = "/work/dashboard";
const DEFAULT_PERSONAL_PATH = "/personal/dashboard";

export function WorkspaceShellNew({ domain, userName, department, initialView = "WORK", initialPath, onLogout }: WorkspaceShellNewProps) {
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
  const currentNav = activeView === "PERSONAL" ? getPersonalNavigation() : getWorkNavigation(domain);
  
  // Extract moduleId from activePath: "/work/dashboard" → "dashboard"
  const moduleId = activePath.split("/").pop() || "dashboard";
  // For content routing, personal view uses PERSONAL domain
  const contentDomain = activeView === "PERSONAL" ? "PERSONAL" as Domain : domain;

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

  const handleNavigate = useCallback((pathOrModule: string) => {
    const path = resolveNavigationTarget(pathOrModule);
    setActivePath(path);
    // Determine view from path
    if (path.startsWith("/personal")) {
      setActiveView("PERSONAL");
    } else if (path.startsWith("/work")) {
      setActiveView("WORK");
    }
  }, [resolveNavigationTarget]);

  const handleDeepDive = useCallback((target: string) => {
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
  }, [handleNavigate]);
  
  return (
    <L2DrawerProvider>
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#0C1222] text-white font-sans" style={{ fontFamily: "var(--font-sans)" }}>
      {/* ─── HEADER (Figma: 64px top bar) ───────────────────────────────────── */}
      <header className="h-16 border-b border-white/[0.08] bg-[#0C1222] flex items-center px-4 gap-6 shrink-0" style={{ minHeight: 64 }}>
        {/* Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <LogoMark size={28} color="currentColor" />
          <span className="font-bold text-sm hidden sm:inline text-white">IntegrateWise</span>
        </div>
        
        {/* View Tabs (Figma: domain color for Work active state) */}
        <div className="flex items-center gap-1 rounded-lg p-0.5" style={{ background: "var(--iw-bg-tertiary)" }}>
          {(["PERSONAL", "WORK"] as const).map(view => (
            <motion.button
              key={view}
              onClick={() => {
                setActiveView(view);
                setActivePath(view === "PERSONAL" ? "/personal/dashboard" : "/work/dashboard");
                // View switch triggers hydration of appropriate scoped slots:
                // PERSONAL loads: personal slots (tasks, calendar, notes)
                // WORK loads: work slots (signals, entities, knowledge, goals)
              }}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                activeView === view
                  ? "text-white"
                  : "text-slate-400 hover:text-white"
              }`}
              style={activeView === view ? { backgroundColor: domainConfig.color } : undefined}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              layout
            >
              {view === "PERSONAL" ? "Personal" : "Work"}
            </motion.button>
          ))}
        </div>
        
        {/* Search (Figma: bg #1E2535, border rgba(255,255,255,0.1)) */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex-1 max-w-md h-9 px-3 rounded-lg flex items-center gap-2 text-sm transition-colors hover:border-white/20"
          style={{
            background: "var(--iw-bg-tertiary)",
            border: "1px solid var(--iw-border-light)",
            color: "var(--iw-text-tertiary)",
          }}
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">Search... (⌘K)</span>
          <span className="sm:hidden">Search...</span>
        </button>
        
        <div className="flex-1" />
        
        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Fabric Status Indicator */}
          <button
            onClick={() => handleNavigate("/work/fabric-admin")}
            className="h-9 px-2.5 rounded-lg bg-black/20 hover:bg-white/10 transition-colors flex items-center gap-1.5"
            title={`Hydration Fabric: ${fabricStatus.initialized ? "Active" : fabricStatus.initializing ? "Loading" : "Idle"} · ${fabricStatus.slotCount} slots · ${fabricStatus.activeProviders.length} providers`}
          >
            <GitBranch className="w-3.5 h-3.5 text-[#0EA5E9]" />
            <span className={`w-1.5 h-1.5 rounded-full ${
              fabricStatus.error ? "bg-red-400" :
              fabricStatus.initialized ? "bg-emerald-400" :
              fabricStatus.initializing ? "bg-amber-400 animate-pulse" :
              "bg-slate-500"
            }`} />
            <span className="text-[10px] text-slate-400 hidden lg:inline">
              {fabricStatus.slotCount}
            </span>
          </button>
          
          {/* Notifications */}
          <button
            onClick={() => setNotificationOpen(true)}
            aria-label="Open notifications"
            title="Open notifications"
            className="w-9 h-9 rounded-lg bg-black/20 hover:bg-white/10 transition-colors flex items-center justify-center relative"
          >
            <Bell className="w-4 h-4" />
            <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
          </button>
          
          {/* User Menu */}
          <div className="relative">
            <button
              onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
              className="h-9 px-3 rounded-lg bg-black/20 hover:bg-white/10 transition-colors flex items-center gap-2"
            >
              <div className="w-6 h-6 rounded-full bg-sky-500 flex items-center justify-center text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium hidden sm:inline">{userName}</span>
            </button>
            
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 top-12 w-48 bg-[#0F1629] border border-white/10 rounded-lg shadow-xl z-50"
              >
                <div className="p-2 space-y-1">
                  <button
                    onClick={() => handleNavigate("/personal/dashboard")}
                    className="w-full px-3 py-2 rounded-md hover:bg-white/5 flex items-center gap-2 text-sm"
                  >
                    <UserIcon className="w-4 h-4" />
                    Profile
                  </button>
                  <button
                    onClick={() => handleNavigate("/work/settings")}
                    className="w-full px-3 py-2 rounded-md hover:bg-white/5 flex items-center gap-2 text-sm"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <button
                    onClick={onLogout}
                    className="w-full px-3 py-2 rounded-md hover:bg-white/5 flex items-center gap-2 text-sm text-red-400"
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
        {/* ─── LEFT NAVIGATION ──────────────────────────────────────────────── */}
        <nav className="w-64 border-r border-white/10 bg-[#0F1629] flex flex-col overflow-hidden shrink-0">
          {/* Domain Badge (Work view only) */}
          {activeView === "WORK" && (
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-sm">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-lg shrink-0"
                  style={{ backgroundColor: `${domainConfig.color}20` }}
                >
                  {domainConfig.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-xs text-white truncate">
                    {domainConfig.label}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {department || "Domain"}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Navigation Sections */}
          <div className="flex-1 overflow-y-auto p-3 space-y-6">
            {currentNav.map(section => (
              <div key={section.label}>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-2">
                  {section.label}
                </div>
                <StaggerChildren stagger={0.03}>
                  <div className="space-y-0.5">
                    {section.items.map((item, idx) => {
                      const Icon = ICON_MAP[item.icon] || Home;
                      const isActive = activePath === item.path;
                      
                      return (
                        <StaggerItem key={item.id}>
                          <motion.button
                            onClick={() => handleNavigate(item.path)}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                              isActive
                                ? "bg-sky-500/20 text-sky-300 font-semibold"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }`}
                            whileHover={{ x: 4, scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="flex-1 truncate">{item.label}</span>
                            {item.badge && (
                              <motion.span 
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500 text-white"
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
          
          {/* Bottom Actions */}
          <div className="p-3 border-t border-white/10 space-y-1">
            <button
              onClick={() => handleNavigate("/work/fabric-admin")}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                moduleId === "fabric-admin"
                  ? "bg-[#0EA5E9]/20 text-[#0EA5E9] font-semibold"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <GitBranch className="w-4 h-4" />
              <span className="flex-1 text-left">Fabric Admin</span>
              <span className={`w-1.5 h-1.5 rounded-full ${
                fabricStatus.initialized ? "bg-emerald-400" : "bg-slate-500"
              }`} />
            </button>
            <button
              onClick={() => handleNavigate("/work/settings")}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-all"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-white/5 hover:text-white transition-all"
            >
              <Command className="w-4 h-4" />
              <span className="flex-1 text-left">Command</span>
              <span className="text-xs text-slate-500">⌘K</span>
            </button>
          </div>
        </nav>
        
        {/* ─── MAIN CONTENT AREA ────────────────────────────────────────────── */}
        <main className="flex-1 overflow-hidden bg-[#0C1222]">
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