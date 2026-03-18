import { useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { IntelligenceOverlay } from "./intelligence-overlay-new";
import { CommandPalette } from "./command-palette";
import {
  type CTXEnum,
  type L1Module,
  type ViewContext,
  type IntelligenceAlert,
} from "./spine/types";
import { useSpine } from "./spine/spine-client";
import { setViewContext, getApiBaseUrl } from "../lib/api-client";
import { createSignalStream } from "../lib/stream-client";
import { L1ModuleContent } from "./l1-module-content";
import { IntegrationsHub } from "./integrations-hub";
import { SettingsPage } from "./settings-page";
import { SubscriptionsPage } from "./subscriptions-page";
import { ProfilePage } from "./profile-page";
import { AIChat } from "./ai-chat";
import { AlertTriangle, X, Zap, ChevronRight } from "lucide-react";
import { useTheme } from "./theme-provider";

// ── Domain Deep Dive Shells ──
import { AccountSuccessShell } from "./domains/account-success/shell";
import { PersonalShell } from "./domains/personal/shell";
import { RevOpsShell } from "./domains/revops/shell";
import { SalesOpsShell } from "./domains/salesops/shell";
import { DynamicWorkView } from "./domains/dynamic/DynamicWorkView";
import { domainConfigs } from "./domains/domain-types";

// ── Deep Dive domain type (all 12 domains) ──
export type DeepDiveDomain =
  | "integratewise-apac"
  | "personal"
  | "account-success"
  | "revops"
  | "salesops"
  | "marketing"
  | "support"
  | "finance"
  | "legal"
  | "hr"
  | "tech"
  | "custom-dynamic"
  | null;

// Module mapping for CTX
const CTX_MODULES: Record<CTXEnum, L1Module[]> = {
  CTX_CS: [
    "Home",
    "Accounts",
    "Contacts",
    "Meetings",
    "Docs",
    "Tasks",
    "Calendar",
    "Risks",
    "Expansion",
    "Analytics",
    "Workflows",
    "Projects",
  ],
  CTX_SALES: [
    "Home",
    "Pipeline",
    "Deals",
    "Accounts",
    "Contacts",
    "Forecasting",
    "Activities",
    "Quotes",
    "Meetings",
    "Tasks",
    "Calendar",
    "Docs",
    "Analytics",
  ],
  CTX_SUPPORT: [
    "Home",
    "Triage",
    "Accounts",
    "Contacts",
    "Tasks",
    "Calendar",
    "Knowledge Space",
    "Analytics",
  ],
  CTX_PM: [
    "Home",
    "Projects",
    "Tasks",
    "Docs",
    "Meetings",
    "Calendar",
    "Knowledge Space",
    "Analytics",
    "Workflows",
  ],
  CTX_MARKETING: [
    "Home",
    "Campaigns",
    "Email Studio",
    "Social",
    "Attribution",
    "Forms",
    "Blog",
    "SEO",
    "Pages",
    "Media Library",
    "Theme",
    "Website",
    "Analytics",
    "Contacts",
    "Docs",
    "Calendar",
  ],
  CTX_BIZOPS: [
    "Home",
    "Projects",
    "Accounts",
    "Contacts",
    "Meetings",
    "Docs",
    "Tasks",
    "Calendar",
    "Notes",
    "Knowledge Space",
    "Team",
    "Triage",
    "Pipeline",
    "Risks",
    "Expansion",
    "Analytics",
    "Workflows",
    "Deals",
    "Forecasting",
    "Campaigns",
    "Website",
    "RBAC",
    "Approvals",
    "Admin",
  ],
  CTX_TECH: ["Home", "Projects", "Tasks", "Docs", "Knowledge Space", "Analytics", "Workflows"],
  CTX_HR: ["Home", "Team", "Tasks", "Docs", "Meetings", "Analytics"],
  CTX_FINANCE: ["Home", "AR/AP", "Accounts", "Docs", "Analytics", "Approvals"],
  CTX_LEGAL: ["Home", "Docs", "Tasks", "Analytics", "Approvals"],
  // Additional CTX keys to satisfy exhaustive Record<CTXEnum, ...>
  CTX_REVOPS: ["Home", "Pipeline", "Deals", "Accounts", "Analytics", "Workflows"],
  CTX_PRODUCT: ["Home", "Projects", "Tasks", "Docs", "Analytics", "Knowledge Space"],
  CTX_SUPPLY_CHAIN: ["Home", "Accounts", "Tasks", "Analytics"],
  CTX_SERVICE_OPS: ["Home", "Accounts", "Tasks", "Analytics", "Workflows"],
  CTX_EXECUTIVE: ["Home", "Analytics", "Accounts", "Docs"],
};

// Simulated intelligence alerts
const DEMO_ALERTS: IntelligenceAlert[] = [
  {
    id: "a1",
    severity: "critical",
    title: "Renewal Risk — FinanceFlow Solutions",
    message: "3 P1 tickets, champion silent for 12 days, payment failed twice. Renewal in 29 days.",
    source: "Salesforce + Zendesk + Stripe",
    timestamp: "2 min ago",
    actionLabel: "View Account",
  },
  {
    id: "a2",
    severity: "warning",
    title: "Schema Drift Detected — Jira Integration",
    message: "2 fields changed upstream. Auto-correction proposed and ready for review.",
    source: "Jira → SSOT",
    timestamp: "8 min ago",
    actionLabel: "Review",
  },
];

const MOCK_PROFILES = [
  { role: "business-ops", ctx: "CTX_BIZOPS", label: "Admin (Full Access)" },
  { role: "sales", ctx: "CTX_SALES", label: "Sales (SalesOps & RevOps)" },
  { role: "success", ctx: "CTX_CS", label: "CS (Account Success)" },
  { role: "marketing", ctx: "CTX_MARKETING", label: "Marketing (RevOps)" },
  { role: "tech", ctx: "CTX_TECH", label: "Tech (Personal Only)" },
];

function IntelligenceAlertBanner({
  alerts,
  onDismiss,
  onAction,
}: {
  alerts: IntelligenceAlert[];
  onDismiss: (id: string) => void;
  onAction: (alert: IntelligenceAlert) => void;
}) {
  const activeAlerts = alerts.filter((a) => !a.dismissed);
  if (activeAlerts.length === 0) return null;

  const alert = activeAlerts[0];
  const colors = {
    critical: {
      bg: "bg-red-500/10 border-red-500/20",
      text: "text-red-400",
      icon: "text-red-400",
      badge: "bg-red-500",
    },
    warning: {
      bg: "bg-amber-500/10 border-amber-500/20",
      text: "text-amber-400",
      icon: "text-amber-400",
      badge: "bg-amber-500",
    },
    info: {
      bg: "bg-primary/10 border-primary/20",
      text: "text-primary",
      icon: "text-primary",
      badge: "bg-primary",
    },
  };
  const c = colors[alert.severity];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className={`${c.bg} border-b ${c.text} px-4 py-2 flex items-center gap-3 shrink-0`}
      >
        <div className="flex items-center gap-2 shrink-0">
          <div className={`w-2 h-2 rounded-full ${c.badge} animate-pulse`} />
          <AlertTriangle className={`w-3.5 h-3.5 ${c.icon}`} />
        </div>
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <span className="text-xs font-bold truncate">{alert.title}</span>
          <span className="hidden sm:inline text-[10px] opacity-70 truncate">{alert.message}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[9px] opacity-50">{alert.timestamp}</span>
          {activeAlerts.length > 1 && (
            <span className="text-[9px] font-bold opacity-60">+{activeAlerts.length - 1} more</span>
          )}
          {alert.actionLabel && (
            <button
              onClick={() => onAction(alert)}
              className="text-[10px] font-bold px-2 py-0.5 rounded bg-white/60 hover:bg-white/80 transition-all flex items-center gap-1"
            >
              {alert.actionLabel} <ChevronRight className="w-2.5 h-2.5" />
            </button>
          )}
          <button
            onClick={() => onDismiss(alert.id)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded hover:bg-white/40"
            aria-label="Dismiss alert"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

interface WorkspaceShellProps {
  children?: ReactNode;
  initialCtx?: CTXEnum;
  onNavigateToOverview?: () => void;
  onLogout?: () => void;
}

export function WorkspaceShell({
  children,
  initialCtx,
  onNavigateToOverview,
  onLogout,
}: WorkspaceShellProps) {
  const spine = useSpine();
  const { isDark } = useTheme();

  // Mock Profile Override State
  const [mockOverride, setMockOverride] = useState<{ role: string; ctx: CTXEnum } | null>(null);

  const currentRole = mockOverride ? mockOverride.role : spine.role;
  const currentInitialCtx = mockOverride ? mockOverride.ctx : initialCtx || "CTX_BIZOPS";

  const initialDeepDiveMode = useMemo(() => {
    switch (currentInitialCtx) {
      case "CTX_CS":
        return "account-success";
      case "CTX_SALES":
        return "salesops";
      case "CTX_MARKETING":
        return "marketing";
      case "CTX_SUPPORT":
        return "support";
      case "CTX_FINANCE":
        return "finance";
      case "CTX_LEGAL":
        return "legal";
      case "CTX_HR":
        return "hr";
      case "CTX_TECH":
        return "tech";
      case "CTX_PM":
        return "personal";
      case "CTX_BIZOPS":
        return "integratewise-apac";
      case "CTX_REVOPS":
        return "revops";
      case "CTX_PRODUCT":
      case "CTX_SUPPLY_CHAIN":
      case "CTX_SERVICE_OPS":
        return "custom-dynamic";
      case "CTX_EXECUTIVE":
        return "integratewise-apac";
      default:
        return null;
    }
  }, [currentInitialCtx]);

  const [activeCtx, setActiveCtx] = useState<CTXEnum>(currentInitialCtx);

  // Better default module based on domain (not just "Home")
  const getInitialModuleForCtx = (ctx: CTXEnum): L1Module => {
    switch (ctx) {
      case "CTX_CS":
        return "Accounts"; // Customer Success → start with accounts
      case "CTX_SALES":
        return "Pipeline"; // Sales → start with pipeline
      case "CTX_MARKETING":
        return "Campaigns"; // Marketing → start with campaigns
      case "CTX_REVOPS":
        return "Pipeline"; // RevOps → start with pipeline
      case "CTX_FINANCE":
        return "AR/AP"; // Finance → start with AR/AP
      case "CTX_SUPPORT":
        return "Triage"; // Support → start with triage
      case "CTX_TECH":
        return "Projects"; // Engineering → start with projects
      default:
        return "Home"; // Default fallback
    }
  };

  const [activeModule, setActiveModule] = useState<L1Module>(
    getInitialModuleForCtx(currentInitialCtx)
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [intelligenceOpen, setIntelligenceOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [alerts, setAlerts] = useState(DEMO_ALERTS);
  const [deepDiveMode, setDeepDiveMode] = useState<DeepDiveDomain>(
    initialDeepDiveMode as DeepDiveDomain
  );
  const [showMockSwitcher, setShowMockSwitcher] = useState(false);

  // When mock override changes, update the activeCtx
  useEffect(() => {
    if (mockOverride) {
      setActiveCtx(mockOverride.ctx);
    }
  }, [mockOverride]);

  // L1→L2: Sync activeCtx to API client for x-view-context header
  useEffect(() => {
    setViewContext(activeCtx);
  }, [activeCtx]);

  // When initial context changes (e.g. from onboarding), update active module to domain-relevant default
  useEffect(() => {
    setActiveModule(getInitialModuleForCtx(currentInitialCtx));
  }, [currentInitialCtx]);

  // L1→L3: Connect SignalStream for real-time updates (when API is configured)
  useEffect(() => {
    const baseUrl = getApiBaseUrl();
    if (!baseUrl) return; // No backend — skip
    if (!spine.tenantId || spine.tenantId === "anonymous") return; // No authenticated user yet

    const stream = createSignalStream({
      tenantId: spine.tenantId,
      userId: spine.userName || "anonymous",
      channels: ["signal.*", "analytics"],
    });

    stream.onStatus((status) => {
      console.log(`[WorkspaceShell] Stream status: ${status}`);
    });

    stream.connect();
    return () => stream.disconnect();
  }, [spine.tenantId, spine.userName]);

  const isBusinessUser =
    currentInitialCtx === "CTX_BIZOPS" || currentRole.toLowerCase().includes("business");
  const allowedContexts = isBusinessUser
    ? (Object.keys(CTX_MODULES) as CTXEnum[])
    : [currentInitialCtx];

  // All 12 domains for business users; role-scoped for others
  const allowedDeepDives: string[] = ["personal"];
  if (isBusinessUser) {
    allowedDeepDives.push(
      "integratewise-apac",
      "account-success",
      "revops",
      "salesops",
      "marketing",
      "support",
      "finance",
      "legal",
      "hr",
      "tech",
      "custom-dynamic"
    );
  } else {
    if (currentInitialCtx === "CTX_CS" || currentRole.toLowerCase().includes("success"))
      allowedDeepDives.push("account-success");
    if (currentInitialCtx === "CTX_SALES" || currentRole.toLowerCase().includes("sales")) {
      allowedDeepDives.push("salesops", "revops");
    }
    if (currentInitialCtx === "CTX_MARKETING" || currentRole.toLowerCase().includes("marketing"))
      allowedDeepDives.push("revops", "marketing");
    if (currentInitialCtx === "CTX_SUPPORT" || currentRole.toLowerCase().includes("support"))
      allowedDeepDives.push("support");
    if (currentInitialCtx === "CTX_FINANCE" || currentRole.toLowerCase().includes("finance"))
      allowedDeepDives.push("finance");
    if (currentInitialCtx === "CTX_LEGAL" || currentRole.toLowerCase().includes("legal"))
      allowedDeepDives.push("legal");
    if (currentInitialCtx === "CTX_HR" || currentRole.toLowerCase().includes("hr"))
      allowedDeepDives.push("hr");
    if (currentInitialCtx === "CTX_REVOPS" || currentRole.toLowerCase().includes("revops"))
      allowedDeepDives.push("revops");
    if (currentInitialCtx === "CTX_PRODUCT" || currentRole.toLowerCase().includes("product"))
      allowedDeepDives.push("custom-dynamic");
    if (currentInitialCtx === "CTX_SUPPLY_CHAIN" || currentRole.toLowerCase().includes("supply"))
      allowedDeepDives.push("custom-dynamic");
    if (currentInitialCtx === "CTX_SERVICE_OPS" || currentRole.toLowerCase().includes("service"))
      allowedDeepDives.push("custom-dynamic");
    if (currentInitialCtx === "CTX_TECH" || currentRole.toLowerCase().includes("tech"))
      allowedDeepDives.push("tech");
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        setIntelligenceOpen((prev) => !prev);
      }
      // Escape exits Deep Dive
      if (e.key === "Escape" && deepDiveMode) {
        setDeepDiveMode(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deepDiveMode]);

  // Analytics (tenant/org-level reports) is admin-only; Profile keeps user-scoped stats only
  const isAdminRole =
    (currentRole || "").toLowerCase().includes("admin") ||
    (currentRole || "").toLowerCase() === "owner" ||
    (currentRole || "").toLowerCase() === "super_admin";
  const baseModules = CTX_MODULES[activeCtx] || CTX_MODULES.CTX_BIZOPS;
  const currentModules = isAdminRole ? baseModules : baseModules.filter((m) => m !== "Analytics");

  const dismissAlert = (id: string) =>
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, dismissed: true } : a)));
  const handleAlertAction = (alert: IntelligenceAlert) => {
    if (alert.title.includes("FinanceFlow")) setActiveModule("Accounts");
    else setIntelligenceOpen(true);
    dismissAlert(alert.id);
  };

  const handleDeepDive = useCallback((domain: string) => {
    setDeepDiveMode(domain as DeepDiveDomain);
  }, []);

  const handleExitDeepDive = useCallback(() => {
    setDeepDiveMode(null);
  }, []);

  // ── Deep Dive Mode: Render full domain shell ──
  if (deepDiveMode) {
    const domainConfig = domainConfigs[deepDiveMode as keyof typeof domainConfigs];
    let DeepDiveComponent = null;

    if (domainConfig?.mode === "dynamicWorkspace") {
      DeepDiveComponent = (
        <DynamicWorkView
          domainId={deepDiveMode}
          onSwitchDomain={handleExitDeepDive}
          userRole={domainConfig?.defaultRole}
          onOpenIntelligence={() => setIntelligenceOpen(true)}
        />
      );
    } else {
      const shellProps = {
        onSwitchDomain: handleExitDeepDive,
        onOpenIntelligence: () => setIntelligenceOpen(true),
      };
      switch (deepDiveMode) {
        case "account-success":
          DeepDiveComponent = <AccountSuccessShell {...shellProps} />;
          break;
        case "personal":
          DeepDiveComponent = <PersonalShell {...shellProps} />;
          break;
        case "revops":
          DeepDiveComponent = <RevOpsShell {...shellProps} />;
          break;
        case "salesops":
          DeepDiveComponent = <SalesOpsShell {...shellProps} />;
          break;
        default:
          DeepDiveComponent = (
            <DynamicWorkView
              domainId={deepDiveMode}
              onSwitchDomain={handleExitDeepDive}
              userRole={domainConfig?.defaultRole}
              onOpenIntelligence={() => setIntelligenceOpen(true)}
            />
          );
      }
    }

    return (
      <div className="relative w-full h-full overflow-hidden flex bg-background">
        {DeepDiveComponent}
        <IntelligenceOverlay
          isOpen={intelligenceOpen}
          onClose={() => setIntelligenceOpen(false)}
          activeCtx={activeCtx}
        />
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          onNavigate={(m) => setActiveModule(m as L1Module)}
          onDeepDive={handleDeepDive}
        />
      </div>
    );
  }

  // Route to correct view
  const renderContent = () => {
    return children || <L1ModuleContent module={activeModule} activeCtx={activeCtx} />;
  };

  return (
    <div className="h-screen w-screen flex overflow-hidden font-sans bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:block focus:h-auto focus:w-auto focus:px-4 focus:py-3 focus:rounded-md focus:bg-iw-primary focus:text-white focus:outline-none focus:ring-2 focus:ring-iw-primary focus:min-h-[44px] focus:min-w-[44px]"
      >
        Skip to main content
      </a>
      <Sidebar
        activeModule={activeModule}
        onModuleChange={(m) => setActiveModule(m as L1Module)}
        activeCtx={activeCtx}
        onCtxChange={(ctx) => {
          setActiveCtx(ctx);
          setActiveModule(getInitialModuleForCtx(ctx));
        }}
        modules={currentModules}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenIntelligence={() => setIntelligenceOpen(true)}
        isDark={isDark}
        onDeepDive={handleDeepDive}
        allowedContexts={allowedContexts}
        showAllDomains={isBusinessUser}
        allowedDeepDives={allowedDeepDives}
        roleOverride={mockOverride?.role}
        onLogout={onLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopBar
          activeModule={activeModule as any}
          activeView={"" as any}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onNavigate={(m) => setActiveModule(m as L1Module)}
          onNavigateToOverview={onNavigateToOverview}
        />

        {/* Intelligence Alert Banner */}
        <IntelligenceAlertBanner
          alerts={alerts}
          onDismiss={dismissAlert}
          onAction={handleAlertAction}
        />

        <main
          id="main-content"
          className="flex-1 overflow-hidden overflow-x-auto relative"
          tabIndex={-1}
        >
          {renderContent()}
          <IntelligenceOverlay
            isOpen={intelligenceOpen}
            onClose={() => setIntelligenceOpen(false)}
            activeCtx={activeCtx}
          />
        </main>
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={(m) => setActiveModule(m as L1Module)}
        onDeepDive={handleDeepDive}
      />

      {/* Dev Tool: Mock Profile Switcher — ONLY in dev mode */}
      {import.meta.env.DEV && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
          <AnimatePresence>
            {showMockSwitcher && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="mb-2 w-64 bg-card border border-border rounded-xl shadow-2xl overflow-hidden text-sm"
              >
                <div className="p-3 border-b border-border bg-muted/50 font-semibold flex justify-between items-center">
                  Test Role Views
                  <button
                    onClick={() => setShowMockSwitcher(false)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label="Close test role views"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-2 space-y-1">
                  {MOCK_PROFILES.map((profile) => (
                    <button
                      key={profile.label}
                      onClick={() => {
                        setMockOverride({ role: profile.role, ctx: profile.ctx as CTXEnum });
                        setShowMockSwitcher(false);
                        setDeepDiveMode(null);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md hover:bg-secondary transition-colors ${
                        mockOverride?.role === profile.role
                          ? "bg-primary/10 text-primary font-medium"
                          : ""
                      }`}
                    >
                      {profile.label}
                    </button>
                  ))}
                  <div className="h-px bg-border my-1" />
                  <button
                    onClick={() => {
                      setMockOverride(null);
                      setShowMockSwitcher(false);
                      setDeepDiveMode(null);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-secondary transition-colors text-muted-foreground"
                  >
                    Reset to Actual User
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <button
            onClick={() => setShowMockSwitcher(!showMockSwitcher)}
            className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full text-xs font-semibold shadow-lg transition-colors flex items-center gap-2"
          >
            <Zap className="w-3.5 h-3.5" /> Dev: Test Roles
          </button>
        </div>
      )}
    </div>
  );
}
