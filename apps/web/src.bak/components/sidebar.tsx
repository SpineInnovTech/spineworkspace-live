import { useState } from "react";
import {
  LayoutDashboard, Building2, GitBranch, CheckSquare, FileText,
  Calendar, BarChart3, Users, Target, DollarSign, TrendingUp,
  ClipboardList, Activity, Settings, ShieldCheck, UserCog, Landmark,
  ChevronsUpDown, BookOpen, MessageSquare, Brain, AlertTriangle,
  Zap, StickyNote, Home, Briefcase, Factory, LogOut, Plug, Bot,
  CreditCard, User, Blocks, RefreshCw, ChevronDown, ChevronRight,
  Phone, FileSignature, PieChart, FormInput, Share2, Mail,
  FileEdit, Search as SearchIcon, Image, Globe, Palette, Shield,
  HeartPulse, Compass, Sun, Moon, Monitor,
} from "lucide-react";
import { type CTXEnum, type L1Module } from "./spine/types";
import { useSpine } from "./spine/spine-client";
import { useGoalsSafe } from "./goal-framework/goal-context";
import { Logo, LogoMark } from "./landing/logo";
import { useTheme, type ThemeMode } from "./theme-provider";

interface SidebarProps {
  activeModule: L1Module;
  onModuleChange: (module: L1Module) => void;
  activeCtx: CTXEnum;
  onCtxChange: (ctx: CTXEnum) => void;
  modules: L1Module[];
  isDark: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenCommandPalette: () => void;
  onOpenIntelligence: () => void;
  onDeepDive?: (domain: string) => void;
  allowedContexts?: CTXEnum[];
  showAllDomains?: boolean;
  allowedDeepDives?: string[];
  roleOverride?: string;
}

const MODULE_ICONS: Record<string, any> = {
  "Home": Home, "Projects": Briefcase, "Accounts": Building2,
  "Contacts": Users, "Meetings": MessageSquare, "Docs": FileText,
  "Tasks": CheckSquare, "Calendar": Calendar, "Notes": StickyNote,
  "Knowledge Space": Brain, "Team": Users, "Pipeline": DollarSign,
  "Risks": AlertTriangle, "Expansion": TrendingUp, "Analytics": BarChart3,
  "Integrations": Plug, "AI Chat": Bot, "Settings": Settings,
  "Subscriptions": CreditCard, "Profile": User,
  "Campaigns": Target, "Workflows": RefreshCw, "Deals": Landmark,
  "Forecasting": Activity,
  "Activities": Phone, "Quotes": FileSignature,
  "Attribution": PieChart, "Forms": FormInput, "Social": Share2,
  "Email Studio": Mail, "Blog": FileEdit, "SEO": SearchIcon,
  "Media Library": Image, "Pages": Globe, "Theme": Palette,
  "Website": Globe, "RBAC": Shield, "Approvals": ShieldCheck,
  "Admin": UserCog,
};

const CTX_CONFIG: Record<CTXEnum, { label: string; icon: string; color: string }> = {
  CTX_CS: { label: "Customer Success", icon: "💚", color: "bg-emerald-600" },
  CTX_SALES: { label: "Sales Operations", icon: "🎯", color: "bg-emerald-700" },
  CTX_SUPPORT: { label: "Customer Support", icon: "🎧", color: "bg-teal-700" },
  CTX_PM: { label: "Project Management", icon: "📁", color: "bg-teal-600" },
  CTX_MARKETING: { label: "Marketing", icon: "📣", color: "bg-emerald-500" },
  CTX_BIZOPS: { label: "Business Operations", icon: "🌏", color: "bg-emerald-600" },
  CTX_TECH: { label: "Engineering", icon: "💻", color: "bg-teal-800" },
  CTX_HR: { label: "People & Culture", icon: "👥", color: "bg-emerald-800" },
  CTX_FINANCE: { label: "Finance", icon: "💰", color: "bg-teal-900" },
  CTX_LEGAL: { label: "Legal", icon: "⚖️", color: "bg-slate-700" },
};

const DEEP_DIVE_DOMAINS = [
  { id: "account-success", label: "Account Success", icon: "💚", darkColor: "text-emerald-400", lightColor: "text-emerald-600" },
  { id: "personal", label: "Personal", icon: "👤", darkColor: "text-emerald-300", lightColor: "text-emerald-500" },
  { id: "revops", label: "RevOps", icon: "📈", darkColor: "text-emerald-400", lightColor: "text-emerald-600" },
  { id: "salesops", label: "SalesOps", icon: "🎯", darkColor: "text-teal-400", lightColor: "text-teal-600" },
];

const SYSTEM_MODULES: L1Module[] = ["Integrations", "AI Chat", "Settings", "Subscriptions", "Profile"];

const THEME_OPTIONS: { value: ThemeMode; icon: any; label: string }[] = [
  { value: "light", icon: Sun, label: "Light" },
  { value: "system", icon: Monitor, label: "System" },
  { value: "dark", icon: Moon, label: "Dark" },
];

export function Sidebar({
  activeModule, onModuleChange, activeCtx, onCtxChange,
  modules, isDark, collapsed, onOpenCommandPalette, onOpenIntelligence,
  onDeepDive, allowedContexts, showAllDomains = false, allowedDeepDives, roleOverride,
}: SidebarProps) {
  const [ctxDropdownOpen, setCtxDropdownOpen] = useState(false);
  const [personalExpanded, setPersonalExpanded] = useState(true);
  const [teamExpanded, setTeamExpanded] = useState(true);
  const [workExpanded, setWorkExpanded] = useState(true);
  const [systemExpanded, setSystemExpanded] = useState(false);
  const spine = useSpine();
  const goalsCtx = useGoalsSafe();
  const { theme, setTheme } = useTheme();
  const ctxInfo = CTX_CONFIG[activeCtx];

  const displayRole = roleOverride || spine.role;
  const availableContexts = allowedContexts || [activeCtx];

  const navInactive = isDark
    ? "text-slate-400 hover:bg-white/5 hover:text-slate-200"
    : "text-gray-500 hover:bg-gray-100 hover:text-gray-800";

  const navActive = isDark
    ? "bg-emerald-500/15 text-emerald-300 font-semibold"
    : "bg-emerald-50 text-emerald-700 font-semibold";

  const navActiveIcon = isDark ? "text-emerald-400" : "text-emerald-600";
  const sectionLabel = isDark ? "text-slate-500" : "text-gray-400";
  const sectionChevron = isDark ? "text-slate-600" : "text-gray-300";
  const borderColor = isDark ? "border-white/5" : "border-gray-100";
  const ctxText = isDark ? "text-slate-200" : "text-gray-800";
  const ctxSubText = isDark ? "text-slate-500" : "text-gray-400";
  const ctxHover = isDark ? "hover:bg-white/5" : "hover:bg-gray-50";
  const dropdownItemText = isDark ? "text-slate-300" : "text-gray-700";
  const dropdownHover = isDark ? "hover:bg-white/5" : "hover:bg-gray-50";
  const bottomText = isDark ? "text-slate-200" : "text-gray-800";
  const bottomSubText = isDark ? "text-slate-500" : "text-gray-400";
  const logoutText = isDark ? "text-slate-500 hover:text-slate-300" : "text-gray-400 hover:text-gray-600";
  const intelligenceBtn = isDark ? "text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20" : "text-emerald-600 bg-emerald-50 hover:bg-emerald-100";
  const brandText = isDark ? "text-white" : "text-gray-900";

  const NavItem = ({ mod, icon: Icon }: { mod: L1Module; icon: any }) => {
    const isActive = activeModule === mod;
    return (
      <button
        onClick={() => onModuleChange(mod)}
        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-all ${
          isActive ? navActive : navInactive
        } ${collapsed ? "justify-center px-0" : ""}`}
      >
        <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? navActiveIcon : ""}`} />
        {!collapsed && <span className="truncate">{mod}</span>}
      </button>
    );
  };

  const SectionHeader = ({ label, expanded, onToggle }: { label: string; expanded: boolean; onToggle: () => void }) => {
    if (collapsed) return null;
    return (
      <button onClick={onToggle} className="flex items-center justify-between w-full px-2.5 pt-4 pb-1 group">
        <span className={`text-[9px] ${sectionLabel} uppercase tracking-[0.12em] font-bold`}>{label}</span>
        {expanded ? <ChevronDown className={`w-2.5 h-2.5 ${sectionChevron}`} /> : <ChevronRight className={`w-2.5 h-2.5 ${sectionChevron}`} />}
      </button>
    );
  };

  return (
    <div className={`h-full flex flex-col border-r border-border bg-sidebar transition-all duration-300 ${collapsed ? "w-[56px]" : "w-[220px]"}`}>
      <div className={`flex items-center border-b ${borderColor} shrink-0 ${collapsed ? "justify-center py-2.5" : "px-3 py-2.5 gap-2"}`}>
        {collapsed ? <LogoMark size={24} /> : (
          <>
            <Logo width={24} />
            <span className={`text-sm font-bold tracking-tight ${brandText}`}>
              Integrate<span className="text-emerald-500">Wise</span>
            </span>
          </>
        )}
      </div>

      <div className={`p-2 border-b ${borderColor} shrink-0`}>
        <div className="relative">
          <button onClick={() => !collapsed && setCtxDropdownOpen(!ctxDropdownOpen)} className={`w-full flex items-center gap-2 ${ctxHover} rounded-md p-1.5 transition-colors`}>
            <div className={`w-7 h-7 rounded-lg ${ctxInfo.color} flex items-center justify-center flex-shrink-0 text-white text-xs shadow-sm`}>{ctxInfo.icon}</div>
            {!collapsed && (
              <>
                <div className="overflow-hidden flex-1 text-left">
                  <div className={`text-xs font-semibold truncate ${ctxText}`}>{ctxInfo.label}</div>
                  <div className={`text-[8px] ${ctxSubText} truncate uppercase tracking-tighter flex items-center gap-0.5`}>
                    {goalsCtx?.orgType === "PRODUCT" ? <Factory className="w-2 h-2" /> : <Briefcase className="w-2 h-2" />}
                    {goalsCtx?.orgType || "PRODUCT"} Org
                  </div>
                </div>
                <ChevronsUpDown className={`w-3 h-3 ${ctxSubText} flex-shrink-0`} />
              </>
            )}
          </button>
          {ctxDropdownOpen && !collapsed && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setCtxDropdownOpen(false)} />
              <div className="absolute top-full left-0 right-0 mt-1 z-50 bg-card border border-border rounded-lg shadow-xl overflow-hidden py-1 max-h-[300px] overflow-y-auto">
                <button onClick={() => { if (onDeepDive) onDeepDive("personal"); setCtxDropdownOpen(false); }} className={`w-full flex items-center gap-2 px-3 py-1.5 text-left ${dropdownHover} transition-colors`}>
                  <span className="text-sm">👤</span>
                  <span className={`text-xs font-medium ${dropdownItemText}`}>Personal Workspace</span>
                </button>
                <div className="h-px bg-border my-1" />
                {availableContexts.map((key) => {
                  const cfg = CTX_CONFIG[key];
                  return (
                    <button key={key} onClick={() => { onCtxChange(key); setCtxDropdownOpen(false); }} className={`w-full flex items-center gap-2 px-3 py-1.5 text-left ${dropdownHover} transition-colors ${key === activeCtx ? "bg-emerald-500/10" : ""}`}>
                      <span className="text-sm">{cfg.icon}</span>
                      <span className={`text-xs font-medium ${dropdownItemText}`}>{cfg.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 scrollbar-none">
        <SectionHeader label="Personal View" expanded={personalExpanded} onToggle={() => setPersonalExpanded(!personalExpanded)} />
        {(personalExpanded || collapsed) && (
          <nav className="space-y-0.5">
            {onDeepDive && (
              <button
                onClick={() => onDeepDive("personal")}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-all ${navInactive} ${collapsed ? "justify-center px-0" : ""}`}
                title={collapsed ? "Personal Dashboard" : undefined}
              >
                <Compass className={`w-3.5 h-3.5 shrink-0 ${isDark ? "text-emerald-400" : "text-emerald-500"}`} />
                {!collapsed && (
                  <span className="truncate flex items-center gap-1.5">
                    <span>👤</span>
                    <span>Personal Dashboard</span>
                  </span>
                )}
              </button>
            )}
            {modules.filter(m => ["Tasks", "Calendar", "Notes", "Profile"].includes(m)).map((mod) => (
              <NavItem key={mod} mod={mod} icon={MODULE_ICONS[mod] || Home} />
            ))}
          </nav>
        )}

        <SectionHeader label="Team View" expanded={teamExpanded} onToggle={() => setTeamExpanded(!teamExpanded)} />
        {(teamExpanded || collapsed) && (
          <nav className="space-y-0.5">
            {modules.filter(m => ["Team", "Meetings", "Knowledge Space", "Projects"].includes(m)).map((mod) => (
              <NavItem key={mod} mod={mod} icon={MODULE_ICONS[mod] || Home} />
            ))}
          </nav>
        )}

        <SectionHeader label={`Work View (${ctxInfo.label})`} expanded={workExpanded} onToggle={() => setWorkExpanded(!workExpanded)} />
        {(workExpanded || collapsed) && (
          <nav className="space-y-0.5">
            {modules.filter(m => !["Tasks", "Calendar", "Notes", "Profile", "Team", "Meetings", "Knowledge Space", "Projects", ...SYSTEM_MODULES].includes(m)).map((mod) => (
              <NavItem key={mod} mod={mod} icon={MODULE_ICONS[mod] || Home} />
            ))}
            {onDeepDive && (showAllDomains ? DEEP_DIVE_DOMAINS : DEEP_DIVE_DOMAINS.filter(d => allowedDeepDives?.includes(d.id))).filter(d => d.id !== "personal").map((domain) => (
              <button
                key={domain.id}
                onClick={() => onDeepDive(domain.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-all ${navInactive} ${collapsed ? "justify-center px-0" : ""}`}
                title={collapsed ? domain.label : undefined}
              >
                <Compass className={`w-3.5 h-3.5 shrink-0 ${isDark ? domain.darkColor : domain.lightColor}`} />
                {!collapsed && (
                  <span className="truncate flex items-center gap-1.5">
                    <span>{domain.icon}</span>
                    <span>{domain.label}</span>
                  </span>
                )}
              </button>
            ))}
          </nav>
        )}

        <SectionHeader label="System & Connect" expanded={systemExpanded} onToggle={() => setSystemExpanded(!systemExpanded)} />
        {(systemExpanded || collapsed) && (
          <nav className="space-y-0.5">
            <NavItem mod="Integrations" icon={Plug} />
            <NavItem mod="AI Chat" icon={Bot} />
            <NavItem mod="Settings" icon={Settings} />
            <NavItem mod="Subscriptions" icon={CreditCard} />
          </nav>
        )}
      </div>

      <div className={`p-2 border-t ${borderColor} space-y-1.5 shrink-0`}>
        <button onClick={onOpenIntelligence} className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold ${intelligenceBtn} transition-all ${collapsed ? "justify-center px-0" : ""}`}>
          <Zap className="w-3.5 h-3.5" />
          {!collapsed && <span>Intelligence ⌘J</span>}
        </button>

        {!collapsed && (
          <div className={`flex items-center rounded-lg p-0.5 gap-0.5 ${isDark ? "bg-white/5" : "bg-gray-100"}`}>
            {THEME_OPTIONS.map(({ value, icon: Icon, label }) => {
              const isActive = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  title={label}
                  className={`flex-1 flex items-center justify-center gap-1 py-1 rounded-md text-[10px] font-semibold transition-all ${
                    isActive
                      ? isDark
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-white text-emerald-700 shadow-sm border border-gray-200"
                      : isDark
                        ? "text-slate-500 hover:text-slate-300"
                        : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {collapsed && (
          <button
            onClick={() => {
              const next: ThemeMode = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
              setTheme(next);
            }}
            title={`Theme: ${theme}`}
            className={`w-full flex justify-center py-1.5 rounded-lg transition-all ${isDark ? "text-slate-400 hover:text-emerald-400 hover:bg-white/5" : "text-gray-400 hover:text-emerald-600 hover:bg-gray-100"}`}
          >
            {theme === "dark" ? <Moon className="w-3.5 h-3.5" /> : theme === "light" ? <Sun className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
          </button>
        )}

        <button onClick={() => onModuleChange("Profile")} className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg ${ctxHover} transition-colors ${collapsed ? "justify-center px-0" : ""}`}>
          <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-white text-[9px] font-bold shrink-0">
            {spine.userName?.charAt(0) || "U"}
          </div>
          {!collapsed && (
            <div className="overflow-hidden flex-1 text-left">
              <div className={`text-[11px] font-semibold truncate ${bottomText}`}>{spine.userName}</div>
              <div className={`text-[9px] ${bottomSubText} truncate uppercase`}>{displayRole}</div>
            </div>
          )}
        </button>

        <button
          onClick={() => { document.documentElement.classList.remove("dark"); window.location.hash = ""; }}
          className={`w-full flex items-center gap-2.5 px-2.5 py-1 rounded-lg text-[10px] ${logoutText} transition-all ${collapsed ? "justify-center px-0" : ""}`}
        >
          <LogOut className="w-3 h-3" />
          {!collapsed && <span>Back to Site</span>}
        </button>
      </div>
    </div>
  );
}
