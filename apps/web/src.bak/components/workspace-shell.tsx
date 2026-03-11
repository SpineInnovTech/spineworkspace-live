import { useState, useEffect, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocation, useNavigate } from "react-router";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { IntelligenceOverlay } from "./intelligence-overlay-new";
import { CommandPalette } from "./command-palette";
import { type CTXEnum, type L1Module, type IntelligenceAlert } from "./spine/types";
import { useSpine } from "./spine/spine-client";
import { L1ModuleContent } from "./l1-module-content";
import { AlertTriangle, X, Zap, ChevronRight } from "lucide-react";
import { useTheme } from "./theme-provider";

import { AccountSuccessShell } from "./domains/account-success/shell";
import { PersonalShell } from "./domains/personal/shell";
import { RevOpsShell } from "./domains/revops/shell";
import { SalesOpsShell } from "./domains/salesops/shell";
import { DynamicWorkView } from "./domains/dynamic/DynamicWorkView";
import { domainConfigs } from "./domains/domain-types";
import { connector } from "@/lib/api-client";

export type DeepDiveDomain = "account-success" | "personal" | "revops" | "salesops" | "custom-dynamic" | null;

const L1_TO_MODULE_ID: Partial<Record<L1Module, string>> = {
  Home: "dashboard",
  Projects: "projects",
  Accounts: "accounts",
  Contacts: "contacts",
  Meetings: "meetings",
  Docs: "docs",
  Tasks: "tasks",
  Calendar: "calendar",
  Notes: "notes",
  "Knowledge Space": "knowledge-space",
  Team: "team",
  Pipeline: "pipeline",
  Risks: "risks",
  Expansion: "expansion",
  Analytics: "analytics",
  Integrations: "integrations",
  Settings: "settings",
  Campaigns: "campaigns",
  Workflows: "workflows",
  Deals: "deals",
  Forecasting: "forecasting",
  Activities: "activities",
  Quotes: "quotes",
  Attribution: "attribution",
  Forms: "forms",
  Social: "social",
  "Email Studio": "email",
  Blog: "blog",
  SEO: "seo",
  "Media Library": "media",
  Pages: "pages",
  Theme: "theme",
  Website: "website",
  Approvals: "approvals",
  Admin: "admin",
};

const CTX_MODULES: Record<CTXEnum, L1Module[]> = {
  CTX_CS: ["Home", "Accounts", "Contacts", "Meetings", "Docs", "Tasks", "Calendar", "Risks", "Expansion", "Analytics", "Workflows", "Projects"],
  CTX_SALES: ["Home", "Pipeline", "Deals", "Accounts", "Contacts", "Forecasting", "Activities", "Quotes", "Meetings", "Tasks", "Calendar", "Docs", "Analytics"],
  CTX_SUPPORT: ["Home", "Accounts", "Contacts", "Tasks", "Calendar", "Knowledge Space", "Analytics"],
  CTX_PM: ["Home", "Projects", "Tasks", "Docs", "Meetings", "Calendar", "Knowledge Space", "Analytics", "Workflows"],
  CTX_MARKETING: ["Home", "Campaigns", "Email Studio", "Social", "Attribution", "Forms", "Blog", "SEO", "Pages", "Media Library", "Theme", "Website", "Analytics", "Contacts", "Docs", "Calendar"],
  CTX_BIZOPS: ["Home", "Projects", "Accounts", "Contacts", "Meetings", "Docs", "Tasks", "Calendar", "Notes", "Knowledge Space", "Team", "Pipeline", "Risks", "Expansion", "Analytics", "Workflows", "Deals", "Forecasting", "Campaigns", "Website", "RBAC", "Approvals", "Admin"],
  CTX_TECH: ["Home", "Projects", "Tasks", "Docs", "Knowledge Space", "Analytics", "Workflows"],
  CTX_HR: ["Home", "Team", "Tasks", "Docs", "Meetings", "Analytics"],
  CTX_FINANCE: ["Home", "Accounts", "Docs", "Analytics"],
  CTX_LEGAL: ["Home", "Docs", "Tasks", "Analytics"],
};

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
    source: "Jira → Data Spine",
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
] as const;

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
    critical: { bg: "bg-red-500/10 border-red-500/20", text: "text-red-400", icon: "text-red-400", badge: "bg-red-500" },
    warning: { bg: "bg-amber-500/10 border-amber-500/20", text: "text-amber-400", icon: "text-amber-400", badge: "bg-amber-500" },
    info: { bg: "bg-sky-500/10 border-sky-500/20", text: "text-sky-400", icon: "text-sky-400", badge: "bg-sky-500" },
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
          {activeAlerts.length > 1 && <span className="text-[9px] font-bold opacity-60">+{activeAlerts.length - 1} more</span>}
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
            className="p-0.5 rounded hover:bg-white/40"
            aria-label="Dismiss alert"
            title="Dismiss alert"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function ConnectorSetupBanner({ onNavigateToIntegrations }: { onNavigateToIntegrations: () => void }) {
  const [dismissed, setDismissed] = useState(false);
  const [pendingConnectors, setPendingConnectors] = useState<string[]>([]);

  useEffect(() => {
    try {
      const keys = Object.keys(localStorage);
      const onboardingKey = keys.find(k => k.startsWith('iw_onboarding_'));
      if (onboardingKey) {
        const data = JSON.parse(localStorage.getItem(onboardingKey) || '{}');
        const connectors = data.connectors || {};
        const selected = Object.values(connectors).filter(Boolean) as string[];
        if (selected.length > 0) {
          connector.list().then((list: any) => {
            const connected = Array.isArray(list)
              ? list.filter((c: any) => c.status === 'connected').map((c: any) => c.provider || c.name)
              : [];
            const pending = selected.filter(s => !connected.includes(s));
            setPendingConnectors(pending);
          }).catch(() => setPendingConnectors(selected));
        }
      }
    } catch { /* ignore */ }
  }, []);

  if (dismissed || pendingConnectors.length === 0) return null;

  return (
    <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-2 flex items-center gap-3 shrink-0">
      <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
      <span className="text-xs text-emerald-300 flex-1">
        Complete your setup: connect <strong>{pendingConnectors.join(', ')}</strong> to see real data in your workspace.
      </span>
      <button
        onClick={onNavigateToIntegrations}
        className="text-xs font-bold px-3 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 transition-colors"
      >
        Connect Now
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="p-0.5 rounded hover:bg-white/10"
        aria-label="Dismiss connector setup banner"
      >
        <X className="w-3 h-3 text-emerald-400/60" />
      </button>
    </div>
  );
}

interface WorkspaceShellProps {
  children?: ReactNode;
  initialCtx?: CTXEnum;
  initialModule?: L1Module;
  initialDeepDive?: DeepDiveDomain;
  onNavigateToOverview?: () => void;
}

export function WorkspaceShell({
  children,
  initialCtx,
  initialModule,
  initialDeepDive,
  onNavigateToOverview,
}: WorkspaceShellProps) {
  const spine = useSpine();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [mockOverride, setMockOverride] = useState<{ role: string; ctx: CTXEnum } | null>(null);
  const currentRole = mockOverride ? mockOverride.role : spine.role;
  const currentInitialCtx = mockOverride ? mockOverride.ctx : (initialCtx || "CTX_BIZOPS");

  const [activeCtx, setActiveCtx] = useState<CTXEnum>(currentInitialCtx);
  const [activeModule, setActiveModule] = useState<L1Module>(initialModule || "Home");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [intelligenceOpen, setIntelligenceOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [alerts, setAlerts] = useState(DEMO_ALERTS);
  const [deepDiveMode, setDeepDiveMode] = useState<DeepDiveDomain>(initialDeepDive || null);
  const [showMockSwitcher, setShowMockSwitcher] = useState(false);

  useEffect(() => {
    if (mockOverride) setActiveCtx(mockOverride.ctx);
  }, [mockOverride]);

  const isBusinessUser = currentInitialCtx === "CTX_BIZOPS" || currentRole.toLowerCase().includes("business");
  const allowedContexts = isBusinessUser ? (Object.keys(CTX_MODULES) as CTXEnum[]) : [currentInitialCtx];

  const allowedDeepDives: string[] = ["personal"];
  if (!isBusinessUser) {
    if (currentInitialCtx === "CTX_CS" || currentRole.toLowerCase().includes("success")) allowedDeepDives.push("account-success");
    if (currentInitialCtx === "CTX_SALES" || currentRole.toLowerCase().includes("sales")) {
      allowedDeepDives.push("salesops");
      allowedDeepDives.push("revops");
    }
    if (currentInitialCtx === "CTX_MARKETING" || currentRole.toLowerCase().includes("marketing")) allowedDeepDives.push("revops");
  }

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
      if (e.key === "Escape" && deepDiveMode) {
        setDeepDiveMode(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deepDiveMode]);

  const currentModules = CTX_MODULES[activeCtx] || CTX_MODULES.CTX_BIZOPS;
  const dismissAlert = (id: string) => setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, dismissed: true } : a)));
  const handleAlertAction = (alert: IntelligenceAlert) => {
    if (alert.title.includes("FinanceFlow")) setActiveModule("Accounts");
    dismissAlert(alert.id);
  };

  const handleDeepDive = useCallback((domain: string) => {
    setDeepDiveMode(domain as DeepDiveDomain);
  }, []);
  const handleExitDeepDive = useCallback(() => {
    setDeepDiveMode(null);
  }, []);

  if (deepDiveMode) {
    const domainConfig = domainConfigs[deepDiveMode];
    if (domainConfig?.mode === "dynamicWorkspace") {
      return <DynamicWorkView domainId={deepDiveMode} onSwitchDomain={handleExitDeepDive} />;
    }

    const shellProps = { onSwitchDomain: handleExitDeepDive };
    switch (deepDiveMode) {
      case "account-success":
        return <AccountSuccessShell {...shellProps} />;
      case "personal":
        return <PersonalShell {...shellProps} />;
      case "revops":
        return <RevOpsShell {...shellProps} />;
      case "salesops":
        return <SalesOpsShell {...shellProps} />;
    }
  }

  const renderContent = () => {
    return children || <L1ModuleContent module={activeModule} activeCtx={activeCtx} />;
  };

  useEffect(() => {
    const deepDivePathMap: Partial<Record<Exclude<DeepDiveDomain, null>, string>> = {
      personal: "/app/personal/dashboard",
      "account-success": "/app/work/account-health",
      revops: "/app/work/revenue",
      salesops: "/app/work/pipeline",
      "custom-dynamic": "/app/work/dashboard",
    };

    const targetPath = deepDiveMode
      ? deepDivePathMap[deepDiveMode] || "/app/work/dashboard"
      : `/app/work/${L1_TO_MODULE_ID[activeModule] || "dashboard"}`;

    if (location.pathname !== targetPath) {
      navigate(targetPath, { replace: true });
    }
  }, [activeModule, deepDiveMode, location.pathname, navigate]);

  return (
    <div className="h-screen w-screen flex overflow-hidden font-sans bg-background text-foreground">
      <Sidebar
        activeModule={activeModule}
        onModuleChange={(m) => setActiveModule(m as L1Module)}
        activeCtx={activeCtx}
        onCtxChange={(ctx) => {
          setActiveCtx(ctx);
          setActiveModule("Home");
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
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopBar
          activeModule={activeModule}
          activeView=""
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onNavigate={(m) => setActiveModule(m as L1Module)}
          onNavigateToOverview={onNavigateToOverview}
        />

        <IntelligenceAlertBanner alerts={alerts} onDismiss={dismissAlert} onAction={handleAlertAction} />

        <ConnectorSetupBanner onNavigateToIntegrations={() => setActiveModule("Integrations" as L1Module)} />

        <main className="flex-1 overflow-hidden relative">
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
                  className="text-muted-foreground hover:text-foreground"
                  aria-label="Close role switcher"
                  title="Close role switcher"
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
                      mockOverride?.role === profile.role ? "bg-emerald-500/10 text-emerald-400 font-medium" : ""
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
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-semibold shadow-lg transition-colors flex items-center gap-2"
        >
          <Zap className="w-3.5 h-3.5" /> Dev: Test Roles
        </button>
      </div>

    </div>
  );
}
