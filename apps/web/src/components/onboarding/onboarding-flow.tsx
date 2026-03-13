import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, Briefcase, Users, Code, Headphones, Megaphone, Rocket,
  Building2, Target, BarChart3, Layers, DollarSign,
  Settings, Sparkles, Check, ArrowRight, Globe, Heart,
  GraduationCap, Factory, Car, ShoppingCart, Landmark, Truck,
  Monitor, Shield, Scale, UserCog, Wrench, Package,
  Stethoscope, Cpu, Clapperboard, BookOpen
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import type { 
  CTXEnum, DepartmentId, IndustryId, UserType, CompanySize 
} from "../spine/types";
import { LogoWithText } from "../landing/Logo";
import { connector, getApiBaseUrl } from "../lib/api-client";

/** Map onboarding DepartmentId to catalog department label (12 departments). */
const DEPT_ID_TO_CATALOG_LABEL: Record<DepartmentId, string> = {
  SALES: "Sales", MARKETING: "Marketing", REVOPS: "RevOps", CUSTOMER_SUCCESS: "Customer Success",
  SUPPORT: "Support", ENGINEERING: "Engineering", PRODUCT: "Product", FINANCE: "Finance",
  LEGAL: "Legal", HR: "HR", SUPPLY_CHAIN: "Supply Chain", SERVICE_OPS: "Service Operations",
};

// ── Onboarding data shape ────────────────────────────────────────────────────

export interface OnboardingData {
  userName: string;
  userType: UserType;
  industry: IndustryId;
  departments: DepartmentId[];
  activeCtx: CTXEnum;
  companySize: CompanySize;
  connectedApps: string[];
  desiredOutcome: string;
  workspaceName: string;
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  /** Called when advancing to the next step with partial data collected so far (for progressive spine hydration). */
  onStepComplete?: (stepIndex: number, partial: Partial<OnboardingData>) => void;
}

// ── Step definitions ─────────────────────────────────────────────────────────

const STEPS = [
  { id: "usage-type",   label: "Type" },
  { id: "industry",     label: "Industry" },
  { id: "department",   label: "Department" },
  { id: "company-size", label: "Size" },
  { id: "tools",        label: "Tools" },
  { id: "outcome",      label: "Outcome" },
  { id: "workspace",    label: "Workspace" },
];

// ── Option data ──────────────────────────────────────────────────────────────

const USAGE_TYPES: { id: UserType; label: string; desc: string; icon: typeof User }[] = [
  { id: "personal", label: "Personal", desc: "Individual productivity — personal workspace", icon: User },
  { id: "work",     label: "Work",     desc: "Part of a team — shared department workspace", icon: Users },
  { id: "business", label: "Business", desc: "Running a business — multi-team workspaces", icon: Building2 },
];

const INDUSTRIES: { id: IndustryId; label: string; icon: typeof Globe }[] = [
  { id: "SAAS_TECH",              label: "SaaS / Technology",       icon: Cpu },
  { id: "PROFESSIONAL_SERVICES",  label: "Professional Services",   icon: Briefcase },
  { id: "HEALTHCARE",             label: "Healthcare",              icon: Stethoscope },
  { id: "EDUCATION",              label: "Education",               icon: GraduationCap },
  { id: "MANUFACTURING",          label: "Manufacturing",           icon: Factory },
  { id: "AUTOMOTIVE",             label: "Automotive",              icon: Car },
  { id: "RETAIL_COMMERCE",        label: "Retail / Commerce",       icon: ShoppingCart },
  { id: "FINANCIAL_SERVICES",     label: "Financial Services",      icon: Landmark },
  { id: "LOGISTICS",              label: "Logistics",               icon: Truck },
  { id: "MEDIA",                  label: "Media & Entertainment",   icon: Clapperboard },
  { id: "PUBLIC_SECTOR",          label: "Public Sector",           icon: Shield },
];

const DEPARTMENTS: { id: DepartmentId; ctx: CTXEnum; label: string; icon: typeof Briefcase; group: string }[] = [
  { id: "SALES",             ctx: "CTX_SALES",        label: "Sales",             icon: Target,     group: "Revenue" },
  { id: "MARKETING",         ctx: "CTX_MARKETING",    label: "Marketing",         icon: Megaphone,  group: "Revenue" },
  { id: "REVOPS",            ctx: "CTX_REVOPS",       label: "RevOps",            icon: BarChart3,  group: "Revenue" },
  { id: "CUSTOMER_SUCCESS",  ctx: "CTX_CS",           label: "Customer Success",  icon: Heart,      group: "Customer" },
  { id: "SUPPORT",           ctx: "CTX_SUPPORT",      label: "Support",           icon: Headphones, group: "Customer" },
  { id: "ENGINEERING",       ctx: "CTX_TECH",         label: "Engineering",       icon: Code,       group: "Build" },
  { id: "PRODUCT",           ctx: "CTX_PRODUCT",      label: "Product",           icon: Layers,     group: "Build" },
  { id: "FINANCE",           ctx: "CTX_FINANCE",      label: "Finance",           icon: DollarSign, group: "Operations" },
  { id: "LEGAL",             ctx: "CTX_LEGAL",        label: "Legal",             icon: Scale,      group: "Operations" },
  { id: "HR",                ctx: "CTX_HR",           label: "HR / People",       icon: UserCog,    group: "Operations" },
  { id: "SUPPLY_CHAIN",      ctx: "CTX_SUPPLY_CHAIN", label: "Supply Chain",      icon: Package,    group: "Operations" },
  { id: "SERVICE_OPS",       ctx: "CTX_SERVICE_OPS",  label: "Service Ops",       icon: Wrench,     group: "Operations" },
];

const COMPANY_SIZES: { id: CompanySize; label: string; desc: string }[] = [
  { id: "solo",       label: "Solo",             desc: "Just me" },
  { id: "startup",    label: "Startup",          desc: "2–10 people" },
  { id: "small",      label: "Small Business",   desc: "11–50 people" },
  { id: "medium",     label: "Medium",           desc: "51–200 people" },
  { id: "large",      label: "Large",            desc: "201–1,000 people" },
  { id: "enterprise", label: "Enterprise",       desc: "1,000+ people" },
];

/** Fallback when catalog API is not available. */
const CONNECTORS_STRUCTURED = [
  { id: "hubspot",     name: "HubSpot",     letter: "H" },
  { id: "salesforce",  name: "Salesforce",  letter: "S" },
  { id: "jira",        name: "Jira",        letter: "J" },
  { id: "airtable",    name: "Airtable",    letter: "A" },
  { id: "stripe",      name: "Stripe",      letter: "S" },
  { id: "quickbooks",  name: "QuickBooks",  letter: "Q" },
  { id: "zendesk",     name: "Zendesk",     letter: "Z" },
];

const CONNECTORS_UNSTRUCTURED = [
  { id: "notion",   name: "Notion",        letter: "N" },
  { id: "google-drive", name: "Google Drive", letter: "G" },
  { id: "slack",    name: "Slack",         letter: "S" },
];

const CONNECTORS_AI = [
  { id: "openai",  name: "OpenAI",  letter: "O" },
  { id: "cohere",  name: "Cohere",  letter: "C" },
];

function toAppShape(c: { id: string; name: string }) {
  return { id: c.id, name: c.name, letter: (c.name[0] ?? "?").toUpperCase() };
}

const OUTCOMES = [
  { id: "pipeline-visibility", label: "Pipeline Visibility",     desc: "See my deals, forecasts, and revenue in one place", icon: BarChart3 },
  { id: "customer-health",     label: "Customer Health",          desc: "Track retention, renewals, and account signals",     icon: Heart },
  { id: "ops-efficiency",      label: "Ops Efficiency",           desc: "Automate workflows and reduce manual data entry",    icon: Settings },
  { id: "ai-insights",         label: "AI Insights",              desc: "Get proactive recommendations from my data",         icon: Sparkles },
  { id: "cross-team-clarity",  label: "Cross-Team Clarity",       desc: "Break silos — see how teams affect each other",      icon: Users },
  { id: "compliance-audit",    label: "Compliance & Audit Trail", desc: "Every action tracked, governed, and evidence-backed", icon: Shield },
];

// ── Component ────────────────────────────────────────────────────────────────

type CatalogConnector = { id: string; name: string; domain: string; departments?: string[] };

export function OnboardingFlow({ onComplete, onStepComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [catalogConnectors, setCatalogConnectors] = useState<CatalogConnector[]>([]);

  // Step 0: Usage Type
  const [userType, setUserType] = useState<UserType | "">("");
  // Step 1: Industry
  const [industry, setIndustry] = useState<IndustryId | "">("");
  // Step 2: Departments
  const [selectedDepts, setSelectedDepts] = useState<DepartmentId[]>([]);
  // Step 3: Company Size
  const [companySize, setCompanySize] = useState<CompanySize | "">("");
  // Step 4: Connectors
  const [connectedApps, setConnectedApps] = useState<string[]>([]);
  // Step 5: Desired Outcome
  const [desiredOutcome, setDesiredOutcome] = useState("");
  // Step 6: Workspace
  const [workspaceName, setWorkspaceName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  useEffect(() => {
    if (!getApiBaseUrl()) return;
    connector.catalog().then((res) => {
      const list = res?.connectors ?? [];
      setCatalogConnectors(list.map((c: { id: string; name: string; domain: string; departments?: string[] }) => ({
        id: c.id,
        name: c.name,
        domain: c.domain,
        departments: c.departments,
      })));
    }).catch(() => {});
  }, []);

  const canGoNext = useCallback(() => {
    switch (step) {
      case 0: return !!userType;
      case 1: return !!industry;
      case 2: return selectedDepts.length > 0;
      case 3: return !!companySize;
      case 4: return true; // Tools are optional
      case 5: return true; // Outcome is optional
      case 6: return !!firstName.trim();
      default: return false;
    }
  }, [step, userType, industry, selectedDepts, companySize, firstName]);

  const toggleDept = (dept: DepartmentId) => {
    setSelectedDepts(prev =>
      prev.includes(dept) ? prev.filter(d => d !== dept) : [...prev, dept]
    );
  };

  const toggleApp = (app: string) => {
    setConnectedApps(prev =>
      prev.includes(app) ? prev.filter(a => a !== app) : [...prev, app]
    );
  };

  const buildPartial = useCallback((upToStep: number): Partial<OnboardingData> => {
    const primaryDept = DEPARTMENTS.find(d => d.id === selectedDepts[0]);
    const activeCtx: CTXEnum = primaryDept?.ctx ?? "CTX_BIZOPS";
    const base = {
      userType: (userType as UserType) || "work",
      industry: (industry as IndustryId) || "SAAS_TECH",
      departments: selectedDepts.length > 0 ? selectedDepts : ["SALES", "CUSTOMER_SUCCESS"],
      activeCtx,
      companySize: (companySize as CompanySize) || "startup",
      connectedApps,
      desiredOutcome: desiredOutcome || "pipeline-visibility",
      workspaceName: workspaceName.trim() || "Workspace",
      userName: `${firstName} ${lastName}`.trim() || "User",
    };
    if (upToStep < 0) return {};
    if (upToStep === 0) return { userType: base.userType, userName: base.userName };
    if (upToStep === 1) return { userType: base.userType, industry: base.industry, userName: base.userName };
    if (upToStep === 2) return { userType: base.userType, industry: base.industry, departments: base.departments, activeCtx: base.activeCtx, userName: base.userName };
    if (upToStep === 3) return { ...base, companySize: base.companySize };
    if (upToStep === 4) return { ...base, connectedApps: base.connectedApps };
    if (upToStep === 5) return { ...base, desiredOutcome: base.desiredOutcome };
    return base;
  }, [userType, industry, selectedDepts, companySize, connectedApps, desiredOutcome, workspaceName, firstName, lastName]);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      onStepComplete?.(step, buildPartial(step));
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    // Map first selected department to CTX
    const primaryDept = DEPARTMENTS.find(d => d.id === selectedDepts[0]);
    const activeCtx: CTXEnum = primaryDept?.ctx ?? "CTX_BIZOPS";

    onComplete({
      userName: `${firstName} ${lastName}`.trim() || "User",
      userType: (userType as UserType) || "work",
      industry: (industry as IndustryId) || "SAAS_TECH",
      departments: selectedDepts.length > 0 ? selectedDepts : ["SALES", "CUSTOMER_SUCCESS"],
      activeCtx,
      companySize: (companySize as CompanySize) || "startup",
      connectedApps,
      desiredOutcome: desiredOutcome || "pipeline-visibility",
      workspaceName: workspaceName.trim() || `${firstName}'s Workspace`,
    });
  };

  // ── Render ──

  return (
    <div className="dark min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4 font-sans text-muted-foreground relative">
      <div className="absolute top-6 left-6 md:top-8 md:left-8">
        <LogoWithText inverted={true} />
      </div>
      
      <div className="w-full max-w-[680px] bg-card rounded-3xl border border-border shadow-2xl overflow-hidden mt-8 relative z-10">

        {/* Header — step indicators */}
        <div className="px-8 pt-8 pb-4 border-b border-border">
          <div className="flex items-center gap-1.5 mb-3">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-1.5">
                <div className={`h-1.5 rounded-full transition-all ${
                  i < step ? "bg-primary w-6" : i === step ? "bg-primary w-10" : "bg-white/10 w-6"
                }`} />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-primary">{STEPS[step]?.label}</span>
            <span className="text-[11px] text-slate-500">{step + 1} of {STEPS.length}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">

            {/* ── Step 0: Usage Type ── */}
            {step === 0 && (
              <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">How will you use IntegrateWise?</h2>
                  <p className="text-slate-400 text-[15px]">This determines your workspace setup.</p>
                </div>
                <div className="space-y-2.5">
                  {USAGE_TYPES.map(u => (
                    <button
                      key={u.id} onClick={() => setUserType(u.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                        userType === u.id ? "bg-primary/10 border-primary" : "bg-muted border-transparent hover:border-white/10"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${userType === u.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                        <u.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-[15px] font-semibold ${userType === u.id ? "text-primary" : "text-foreground"}`}>{u.label}</div>
                        <div className="text-[13px] text-slate-500">{u.desc}</div>
                      </div>
                      {userType === u.id && <Check className="w-5 h-5 text-primary ml-auto" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 1: Industry ── */}
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">What industry are you in?</h2>
                  <p className="text-slate-400 text-[15px]">We'll tailor your data schema and entities to your vertical.</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {INDUSTRIES.map(ind => (
                    <button
                      key={ind.id} onClick={() => setIndustry(ind.id)}
                      className={`flex flex-col items-center justify-center gap-2 h-[90px] rounded-2xl border transition-all ${
                        industry === ind.id ? "bg-primary/10 border-primary text-primary" : "bg-transparent border-border text-muted-foreground hover:bg-white/5"
                      }`}
                    >
                      <ind.icon className="w-5 h-5" />
                      <span className="text-[11px] font-medium px-2 text-center leading-tight">{ind.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Departments ── */}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">What departments do you work in?</h2>
                  <p className="text-slate-400 text-[15px]">Select all that apply — this shapes your workspace modules and metrics.</p>
                </div>
                {["Revenue", "Customer", "Build", "Operations"].map(group => (
                  <div key={group} className="space-y-2">
                    <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{group}</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {DEPARTMENTS.filter(d => d.group === group).map(d => (
                        <button
                          key={d.id} onClick={() => toggleDept(d.id)}
                          className={`flex flex-col items-center justify-center gap-1.5 h-[76px] rounded-2xl border transition-all ${
                            selectedDepts.includes(d.id) ? "bg-primary/10 border-primary text-primary" : "bg-transparent border-border text-muted-foreground hover:bg-white/5"
                          }`}
                        >
                          <d.icon className="w-4 h-4" />
                          <span className="text-[11px] font-medium text-center leading-tight">{d.label}</span>
                          {selectedDepts.includes(d.id) && <Check className="w-3 h-3" />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* ── Step 3: Company Size ── */}
            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">How big is your company?</h2>
                  <p className="text-slate-400 text-[15px]">This helps us suggest the right connectors and defaults.</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {COMPANY_SIZES.map(sz => (
                    <button
                      key={sz.id} onClick={() => setCompanySize(sz.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 h-[72px] rounded-2xl border transition-all ${
                        companySize === sz.id ? "bg-primary/10 border-primary text-primary" : "bg-transparent border-border text-muted-foreground hover:bg-white/5"
                      }`}
                    >
                      <span className="text-[14px] font-semibold">{sz.label}</span>
                      <span className="text-[11px] text-slate-500">{sz.desc}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 4: Connectors / Tools (catalog-driven when API available; filter by selected departments) ── */}
            {step === 4 && (() => {
              const structuredDomains = ["crm", "support", "finance", "commerce", "engineering"];
              const unstructuredDomains = ["productivity", "communication", "marketing", "analytics"];
              const catalogLabels = selectedDepts.length > 0 ? selectedDepts.map(d => DEPT_ID_TO_CATALOG_LABEL[d]) : [];
              const byDomain = (list: CatalogConnector[], domains: string[]) =>
                list.filter(c => domains.includes(c.domain));
              const byDepartment = (list: CatalogConnector[]) => {
                if (catalogLabels.length === 0) return list;
                return list.filter(c => !c.departments?.length || c.departments.some(d => catalogLabels.includes(d)));
              };
              const structured = catalogConnectors.length > 0
                ? byDepartment(byDomain(catalogConnectors, structuredDomains)).map(toAppShape)
                : CONNECTORS_STRUCTURED;
              const unstructured = catalogConnectors.length > 0
                ? byDepartment(byDomain(catalogConnectors, unstructuredDomains)).map(toAppShape)
                : CONNECTORS_UNSTRUCTURED;
              const ai = catalogConnectors.length > 0
                ? byDepartment(catalogConnectors.filter(c => c.domain === "ai")).map(toAppShape)
                : CONNECTORS_AI;
              const renderApp = (app: { id: string; name: string; letter: string }) => (
                <button key={app.id} onClick={() => toggleApp(app.id)} className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all text-left ${
                  connectedApps.includes(app.id) ? "bg-primary/10 border-primary" : "bg-transparent border-border hover:bg-white/5"
                }`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${
                    connectedApps.includes(app.id) ? "bg-primary text-primary-foreground" : "bg-white/10 text-muted-foreground"
                  }`}>{app.letter}</div>
                  <span className={`text-[12px] font-medium ${connectedApps.includes(app.id) ? "text-primary" : "text-muted-foreground"}`}>{app.name}</span>
                </button>
              );
              return (
                <motion.div key="s4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">Connect your tools</h2>
                    <p className="text-slate-400 text-[15px]">We'll pull in data automatically. You can add more later.</p>
                  </div>
                  <ScrollArea className="max-h-[50vh] w-full rounded-lg border border-border/50 pr-3">
                    <div className="space-y-4 py-1">
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Structured Data (Flow A)</label>
                        <div className="grid grid-cols-3 gap-2.5">{structured.map(renderApp)}</div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Unstructured Data (Flow B)</label>
                        <div className="grid grid-cols-3 gap-2.5">{unstructured.map(renderApp)}</div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">AI Chats (Flow C)</label>
                        <div className="grid grid-cols-3 gap-2.5">{ai.map(renderApp)}</div>
                      </div>
                    </div>
                  </ScrollArea>
                  <p className="text-[12px] text-slate-500">You can add more integrations later from Settings.</p>
                </motion.div>
              );
            })()}

            {/* ── Step 5: Desired Outcome ── */}
            {step === 5 && (
              <motion.div key="s5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">What do you want first?</h2>
                  <p className="text-slate-400 text-[15px]">We'll personalise your first AI insights and dashboard.</p>
                </div>
                <div className="space-y-2.5">
                  {OUTCOMES.map(o => (
                    <button
                      key={o.id} onClick={() => setDesiredOutcome(o.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                        desiredOutcome === o.id ? "bg-primary/10 border-primary" : "bg-muted border-transparent hover:border-white/10"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${desiredOutcome === o.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                        <o.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className={`text-[15px] font-semibold ${desiredOutcome === o.id ? "text-primary" : "text-foreground"}`}>{o.label}</div>
                        <div className="text-[13px] text-slate-500">{o.desc}</div>
                      </div>
                      {desiredOutcome === o.id && <Check className="w-5 h-5 text-primary ml-auto" />}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 6: Workspace Name + Identity ── */}
            {step === 6 && (
              <motion.div key="s6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <div>
                  <h2 className="text-3xl font-semibold text-white mb-2 tracking-tight">Almost there — name your workspace.</h2>
                  <p className="text-slate-400 text-[15px]">This is your IntegrateWise home.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <label className="text-[13px] text-slate-400">First name *</label>
                      <Input
                        value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="e.g. Nirmal"
                        className="bg-muted border-border h-12 text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50 text-foreground rounded-xl"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="text-[13px] text-slate-400">Last name</label>
                      <Input
                        value={lastName} onChange={e => setLastName(e.target.value)} placeholder="e.g. Prince"
                        className="bg-muted border-border h-12 text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50 text-foreground rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[13px] text-slate-400">Workspace name</label>
                    <Input
                      value={workspaceName} onChange={e => setWorkspaceName(e.target.value)}
                      placeholder={firstName ? `${firstName}'s Workspace` : "My Workspace"}
                      className="bg-muted border-border h-12 text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50 text-foreground rounded-xl"
                    />
                  </div>
                </div>

                {/* Summary chips */}
                <div className="p-4 bg-muted rounded-2xl space-y-2">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Your setup</span>
                  <div className="flex flex-wrap gap-2">
                    {industry && <span className="text-[11px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{INDUSTRIES.find(i => i.id === industry)?.label}</span>}
                    {selectedDepts.map(d => (
                      <span key={d} className="text-[11px] px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">
                        {DEPARTMENTS.find(dep => dep.id === d)?.label}
                      </span>
                    ))}
                    {companySize && <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-slate-400 font-medium">{COMPANY_SIZES.find(s => s.id === companySize)?.label}</span>}
                    {connectedApps.length > 0 && <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-slate-400 font-medium">{connectedApps.length} tools</span>}
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 border-t border-border flex items-center justify-between bg-card">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            className={`text-[14px] font-medium text-slate-400 hover:text-white transition-colors px-4 py-2 ${step === 0 ? "opacity-0 pointer-events-none" : ""}`}
          >
            ← Back
          </button>

          <Button
            onClick={handleNext}
            disabled={!canGoNext()}
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-[14px] shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {step === STEPS.length - 1 ? "Launch Workspace" : "Continue"}
            {step < STEPS.length - 1 && <ArrowRight className="w-4 h-4 ml-1.5" />}
            {step === STEPS.length - 1 && <Rocket className="w-4 h-4 ml-1.5" />}
          </Button>
        </div>

      </div>
    </div>
  );
}
