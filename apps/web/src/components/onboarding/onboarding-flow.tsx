import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Briefcase,
  Users,
  Code,
  Headphones,
  Megaphone,
  Rocket,
  Building2,
  Target,
  BarChart3,
  Layers,
  DollarSign,
  Settings,
  Sparkles,
  Check,
  ArrowRight,
  Globe,
  Heart,
  GraduationCap,
  Factory,
  Car,
  ShoppingCart,
  Landmark,
  Truck,
  Monitor,
  Shield,
  Scale,
  UserCog,
  Wrench,
  Package,
  Stethoscope,
  Cpu,
  Clapperboard,
  BookOpen,
  ChevronDown,
  Brain,
  Lock,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import type { CTXEnum, DepartmentId, IndustryId, UserType, CompanySize } from "../spine/types";
import { LogoWithText } from "../landing/logo";
import { connector, getApiBaseUrl } from "@/lib/api-client";

/** Workspace type for first workspace (aligns with Figma analysis). */
export type WorkspaceType = "company" | "department" | "client" | "project";

// ── Onboarding data shape ────────────────────────────────────────────────────

/** User decision: link Knowledge UI (compounding space) to Entity 360 and Twin agent for truth + context access. */
export type LinkKnowledgeUIToAgent = "yes" | "no";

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
  workspaceType?: WorkspaceType;
  /** When "yes", Entity 360 and Twin agent can read Knowledge UI (compounding space) for truth + context. */
  linkKnowledgeUIToEntity360?: LinkKnowledgeUIToAgent;
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  /** Called when advancing with partial data (progressive spine hydration). */
  onStepComplete?: (stepIndex: number, partial: Partial<OnboardingData>) => void;
  /** Email for smart defaults (e.g. workspace name, usage type). */
  userEmail?: string;
}

// ── 4-screen flow (optimized from 7) ───────────────────────────────────────────

const STEPS = [
  { id: "welcome-usage", label: "Get started" },
  { id: "profile", label: "Your profile" },
  { id: "goals-workspace", label: "Goals & workspace" },
  { id: "connect", label: "Connect tools" },
];

// ── Option data ──────────────────────────────────────────────────────────────

const USAGE_TYPES: { id: UserType; label: string; desc: string; icon: typeof User }[] = [
  {
    id: "personal",
    label: "Personal productivity",
    desc: "Organize personal work and knowledge",
    icon: User,
  },
  {
    id: "work",
    label: "Work (professional use)",
    desc: "Enhance professional workflow",
    icon: Briefcase,
  },
  {
    id: "business",
    label: "Business or organization",
    desc: "Manage company data",
    icon: Building2,
  },
];

const INDUSTRIES: { id: IndustryId; label: string; icon: typeof Globe }[] = [
  { id: "SAAS_TECH", label: "Technology / SaaS", icon: Cpu },
  { id: "PROFESSIONAL_SERVICES", label: "Professional Services", icon: Briefcase },
  { id: "HEALTHCARE", label: "Healthcare", icon: Stethoscope },
  { id: "EDUCATION", label: "Education", icon: GraduationCap },
  { id: "MANUFACTURING", label: "Manufacturing", icon: Factory },
  { id: "AUTOMOTIVE", label: "Automotive / Mobility", icon: Car },
  { id: "RETAIL_COMMERCE", label: "Retail / E-commerce", icon: ShoppingCart },
  { id: "FINANCIAL_SERVICES", label: "Financial Services", icon: Landmark },
  { id: "LOGISTICS", label: "Logistics / Supply Chain", icon: Truck },
  { id: "MEDIA", label: "Media / Entertainment", icon: Clapperboard },
  { id: "PUBLIC_SECTOR", label: "Government / Public Sector", icon: Shield },
];

const DEPARTMENTS: {
  id: DepartmentId;
  ctx: CTXEnum;
  label: string;
  icon: typeof Briefcase;
  group: string;
}[] = [
  { id: "SALES", ctx: "CTX_SALES", label: "Sales", icon: Target, group: "Revenue & Growth" },
  {
    id: "MARKETING",
    ctx: "CTX_MARKETING",
    label: "Marketing",
    icon: Megaphone,
    group: "Revenue & Growth",
  },
  { id: "REVOPS", ctx: "CTX_REVOPS", label: "RevOps", icon: BarChart3, group: "Revenue & Growth" },
  {
    id: "CUSTOMER_SUCCESS",
    ctx: "CTX_CS",
    label: "Customer Success",
    icon: Heart,
    group: "Revenue & Growth",
  },
  { id: "SUPPORT", ctx: "CTX_SUPPORT", label: "Support", icon: Headphones, group: "Operations" },
  { id: "ENGINEERING", ctx: "CTX_TECH", label: "Engineering", icon: Code, group: "Technology" },
  {
    id: "PRODUCT",
    ctx: "CTX_PRODUCT",
    label: "Product Management",
    icon: Layers,
    group: "Technology",
  },
  {
    id: "FINANCE",
    ctx: "CTX_FINANCE",
    label: "Finance / Accounting",
    icon: DollarSign,
    group: "Corporate",
  },
  { id: "LEGAL", ctx: "CTX_LEGAL", label: "Legal / Compliance", icon: Scale, group: "Corporate" },
  { id: "HR", ctx: "CTX_HR", label: "HR / People Operations", icon: UserCog, group: "Corporate" },
  {
    id: "SUPPLY_CHAIN",
    ctx: "CTX_SUPPLY_CHAIN",
    label: "Supply Chain",
    icon: Package,
    group: "Operations",
  },
  {
    id: "SERVICE_OPS",
    ctx: "CTX_SERVICE_OPS",
    label: "Service Operations",
    icon: Wrench,
    group: "Operations",
  },
];

const COMPANY_SIZES: { id: CompanySize; label: string; desc: string }[] = [
  { id: "solo", label: "Just me", desc: "Solo entrepreneur or individual" },
  { id: "startup", label: "2–10 people", desc: "Small team or startup" },
  { id: "small", label: "11–50 people", desc: "Growing company" },
  { id: "medium", label: "51–200 people", desc: "Mid-size organization" },
  { id: "large", label: "201–500 people", desc: "Large organization" },
  { id: "enterprise", label: "500+ people", desc: "Enterprise" },
];

const CONNECTORS_STRUCTURED = [
  { id: "hubspot", name: "HubSpot", letter: "H" },
  { id: "salesforce", name: "Salesforce", letter: "S" },
  { id: "jira", name: "Jira", letter: "J" },
  { id: "airtable", name: "Airtable", letter: "A" },
  { id: "postgresql", name: "PostgreSQL", letter: "P" },
  { id: "mysql", name: "MySQL", letter: "M" },
];

const CONNECTORS_UNSTRUCTURED = [
  { id: "notion", name: "Notion", letter: "N" },
  { id: "google-drive", name: "Google Drive", letter: "G" },
  { id: "confluence", name: "Confluence", letter: "C" },
  { id: "gmail", name: "Gmail", letter: "G" },
  { id: "slack", name: "Slack", letter: "S" },
  { id: "sharepoint", name: "SharePoint", letter: "S" },
];

const CONNECTORS_AI = [
  { id: "openai", name: "ChatGPT", letter: "C" },
  { id: "anthropic", name: "Claude", letter: "C" },
  { id: "google-ai", name: "Gemini", letter: "G" },
];

const OUTCOMES = [
  {
    id: "organize-knowledge",
    label: "Organize knowledge",
    desc: "Unified knowledge base",
    icon: BookOpen,
  },
  { id: "get-insights", label: "Get insights", desc: "Surface patterns", icon: BarChart3 },
  { id: "track-context", label: "Track context", desc: "360° view", icon: Target },
  { id: "team-collaboration", label: "Improve team", desc: "Reduce silos", icon: Users },
  {
    id: "automate-work",
    label: "Automate work",
    desc: "Save time on manual tasks",
    icon: Settings,
  },
  { id: "understand-ops", label: "Understand ops", desc: "Get visibility", icon: Layers },
];

const WORKSPACE_TYPES: { id: WorkspaceType; label: string }[] = [
  { id: "company", label: "Company" },
  { id: "department", label: "Department" },
  { id: "client", label: "Client" },
  { id: "project", label: "Project" },
];

const LINK_KNOWLEDGE_OPTIONS: {
  id: LinkKnowledgeUIToAgent;
  label: string;
  desc: string;
  icon: typeof Brain;
}[] = [
  {
    id: "yes",
    label: "Yes, link Knowledge to AI",
    desc: "Entity 360 and Twin agent can read your curated Knowledge for richer insights and context",
    icon: Brain,
  },
  {
    id: "no",
    label: "No, keep them separate",
    desc: "AI sees only Spine + tool data; Knowledge UI stays private until you choose to share",
    icon: Lock,
  },
];

type CatalogConnector = { id: string; name: string; domain: string; departments?: string[] };

function toAppShape(c: { id: string; name: string }) {
  return { id: c.id, name: c.name, letter: (c.name[0] ?? "?").toUpperCase() };
}

/** Suggest workspace name from email domain (e.g. user@acme.com → Acme Corp). */
function suggestWorkspaceNameFromEmail(email: string): string {
  const part = email.split("@")[1]?.split(".")[0] ?? "";
  if (!part) return "";
  return (
    part.charAt(0).toUpperCase() +
    part.slice(1).toLowerCase() +
    (part.toLowerCase() === "gmail" || part.toLowerCase() === "yahoo" ? "" : " Corp")
  );
}

/** Pre-select "work" if email looks corporate (not gmail/yahoo/outlook). */
function suggestUsageTypeFromEmail(email: string): UserType {
  const domain = (email.split("@")[1] ?? "").toLowerCase();
  if (
    ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "icloud.com"].some((d) =>
      domain.includes(d)
    )
  )
    return "personal";
  return "work";
}

// ── Component ────────────────────────────────────────────────────────────────

export function OnboardingFlow({ onComplete, onStepComplete, userEmail }: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [catalogConnectors, setCatalogConnectors] = useState<CatalogConnector[]>([]);
  const [showUsageType, setShowUsageType] = useState(false);

  const [userType, setUserType] = useState<UserType>(() =>
    userEmail ? suggestUsageTypeFromEmail(userEmail) : "work"
  );
  const [industry, setIndustry] = useState<IndustryId | "">("");
  const [department, setDepartment] = useState<DepartmentId | "">("");
  const [companySize, setCompanySize] = useState<CompanySize | "">("");
  const [connectedApps, setConnectedApps] = useState<string[]>([]);
  const [desiredOutcome, setDesiredOutcome] = useState("");
  const [workspaceName, setWorkspaceName] = useState(() =>
    userEmail ? suggestWorkspaceNameFromEmail(userEmail) : ""
  );
  const [workspaceType, setWorkspaceType] = useState<WorkspaceType>(() =>
    userType === "business" ? "company" : userType === "work" ? "department" : "project"
  );
  const [userName, setUserName] = useState("");
  const [linkKnowledgeUIToEntity360, setLinkKnowledgeUIToEntity360] =
    useState<LinkKnowledgeUIToAgent>("yes");

  useEffect(() => {
    setWorkspaceType(
      userType === "business" ? "company" : userType === "work" ? "department" : "project"
    );
  }, [userType]);

  useEffect(() => {
    if (!getApiBaseUrl()) return;
    const departments = department ? [department] : undefined;
    const industries = industry ? [industry] : undefined;

    connector
      .catalog({ departments, industries })
      .then((res) => {
        const list = res?.connectors ?? [];
        setCatalogConnectors(
          list.map((c: { id: string; name: string; domain: string; departments?: string[] }) => ({
            id: c.id,
            name: c.name,
            domain: c.domain,
            departments: c.departments,
          }))
        );
      })
      .catch(() => {});
  }, [department, industry]);

  const departmentsArray: DepartmentId[] = department ? [department] : [];
  const primaryDept = DEPARTMENTS.find((d) => d.id === department);
  const activeCtx: CTXEnum = primaryDept?.ctx ?? "CTX_BIZOPS";

  const canGoNext = useCallback(() => {
    switch (step) {
      case 0:
        return showUsageType ? !!userType : true;
      case 1:
        return true;
      case 2:
        return !!workspaceName.trim();
      case 3:
        return true;
      default:
        return false;
    }
  }, [step, showUsageType, userType, workspaceName]);

  const buildPartial = useCallback(
    (upToStep: number): Partial<OnboardingData> => {
      const base: Partial<OnboardingData> = {
        userType,
        industry: (industry as IndustryId) || "SAAS_TECH",
        departments: departmentsArray.length > 0 ? departmentsArray : (["SALES"] as DepartmentId[]),
        activeCtx,
        companySize: (companySize as CompanySize) || "startup",
        connectedApps,
        desiredOutcome: desiredOutcome || "get-insights",
        workspaceName: workspaceName.trim() || "Workspace",
        workspaceType,
        userName: userName.trim() || "User",
        linkKnowledgeUIToEntity360,
      };
      if (upToStep < 0) return {};
      if (upToStep === 0) return { userType: base.userType, userName: base.userName };
      if (upToStep === 1)
        return {
          ...base,
          industry: base.industry,
          departments: base.departments,
          companySize: base.companySize,
        };
      if (upToStep === 2)
        return {
          ...base,
          desiredOutcome: base.desiredOutcome,
          workspaceName: base.workspaceName,
          workspaceType: base.workspaceType,
          linkKnowledgeUIToEntity360: base.linkKnowledgeUIToEntity360,
        };
      return { ...base };
    },
    [
      userType,
      industry,
      department,
      companySize,
      connectedApps,
      desiredOutcome,
      workspaceName,
      workspaceType,
      userName,
      linkKnowledgeUIToEntity360,
      departmentsArray,
      activeCtx,
    ]
  );

  // Real-time BFF upsert: when user changes profile (step 1), notify parent so it can call workspace.initialize
  useEffect(() => {
    if (step !== 1 || !industry || !department || !getApiBaseUrl()) return;
    const t = setTimeout(() => {
      onStepComplete?.(1, buildPartial(1));
    }, 500);
    return () => clearTimeout(t);
  }, [step, industry, department, companySize, onStepComplete, buildPartial]);

  const handleNext = () => {
    if (step === 0 && !showUsageType) {
      setShowUsageType(true);
      return;
    }
    if (step < STEPS.length - 1) {
      onStepComplete?.(step, buildPartial(step));
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    if (step === 1) {
      if (!industry) setIndustry("SAAS_TECH");
      if (!department) setDepartment("SALES");
      if (!companySize) setCompanySize("startup");
    }
    if (step === 3) {
      handleComplete();
      return;
    }
    onStepComplete?.(step, buildPartial(step));
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handleComplete = () => {
    const depts: DepartmentId[] =
      departmentsArray.length > 0
        ? departmentsArray
        : (["SALES", "CUSTOMER_SUCCESS"] as DepartmentId[]);
    const primary = DEPARTMENTS.find((d) => d.id === depts[0]);
    const ctx: CTXEnum = primary?.ctx ?? "CTX_BIZOPS";

    onComplete({
      userName: userName.trim() || "User",
      userType,
      industry: (industry as IndustryId) || "SAAS_TECH",
      departments: depts,
      activeCtx: ctx,
      companySize: (companySize as CompanySize) || "startup",
      connectedApps,
      desiredOutcome: desiredOutcome || "get-insights",
      workspaceName:
        workspaceName.trim() ||
        (userEmail ? suggestWorkspaceNameFromEmail(userEmail) : "Workspace") ||
        "Workspace",
      workspaceType,
      linkKnowledgeUIToEntity360,
    });
  };

  const toggleApp = (app: string) => {
    setConnectedApps((prev) =>
      prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
    );
  };

  const deptGroups = Array.from(new Set(DEPARTMENTS.map((d) => d.group)));

  // ── Render ──

  return (
    <div className="dark min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4 font-sans text-muted-foreground relative">
      <div className="absolute top-6 left-6 md:top-8 md:left-8">
        <LogoWithText inverted={true} />
      </div>

      <div className="w-full max-w-[680px] bg-card rounded-3xl border border-border shadow-2xl overflow-hidden mt-8 relative z-10">
        <div className="px-8 pt-8 pb-4 border-b border-border">
          <div className="flex items-center gap-1.5 mb-3">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center gap-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all ${i < step ? "bg-primary w-6" : i === step ? "bg-primary w-10" : "bg-white/10 w-6"}`}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-primary">{STEPS[step]?.label}</span>
            <span className="text-[11px] text-slate-500">
              {step + 1} of {STEPS.length}
            </span>
          </div>
        </div>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {/* ── Screen 1: Welcome + Usage Type ── */}
            {step === 0 && (
              <motion.div
                key="s0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {!showUsageType ? (
                  <>
                    <div className="text-center space-y-4 py-4">
                      <h2 className="text-3xl font-semibold text-white tracking-tight">
                        Welcome to IntegrateWise
                      </h2>
                      <p className="text-slate-400 text-[15px]">
                        Your adaptive knowledge operating system
                      </p>
                    </div>
                    <div className="flex justify-center">
                      <Button
                        onClick={() => setShowUsageType(true)}
                        className="h-12 px-8 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                      >
                        Get Started
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h2 className="text-2xl font-semibold text-white mb-1 tracking-tight">
                        How do you plan to use IntegrateWise?
                      </h2>
                      <p className="text-slate-400 text-[14px]">
                        This helps us customize your experience
                      </p>
                    </div>
                    <div className="space-y-2.5">
                      {USAGE_TYPES.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => setUserType(u.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                            userType === u.id
                              ? "bg-primary/10 border-primary"
                              : "bg-muted border-transparent hover:border-white/10"
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center ${userType === u.id ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}
                          >
                            <u.icon className="w-5 h-5" />
                          </div>
                          <div>
                            <div
                              className={`text-[15px] font-semibold ${userType === u.id ? "text-primary" : "text-foreground"}`}
                            >
                              {u.label}
                            </div>
                            <div className="text-[13px] text-slate-500">{u.desc}</div>
                          </div>
                          {userType === u.id && <Check className="w-5 h-5 text-primary ml-auto" />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* ── Screen 2: Profile (Industry + Department + Company Size) ── */}
            {step === 1 && (
              <motion.div
                key="s1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-1 tracking-tight">
                    Tell us about yourself
                  </h2>
                  <p className="text-slate-400 text-[14px]">
                    This configures your adaptive Spine schema
                  </p>
                </div>

                <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-[13px] text-slate-300">
                  BFF upserts{" "}
                  <code className="text-primary font-mono text-[12px]">tenant_spine_config</code> in
                  real-time as you make selections (industry + department + entities + schema).
                </div>

                <div className="grid gap-5">
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">Industry</label>
                    <select
                      aria-label="Industry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value as IndustryId)}
                      className="w-full h-12 px-4 rounded-xl bg-muted border border-border text-foreground text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="">Select industry</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind.id} value={ind.id}>
                          {ind.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">Department</label>
                    <select
                      aria-label="Department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as DepartmentId)}
                      className="w-full h-12 px-4 rounded-xl bg-muted border border-border text-foreground text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="">Select department</option>
                      {deptGroups.map((grp) => (
                        <optgroup key={grp} label={grp}>
                          {DEPARTMENTS.filter((d) => d.group === grp).map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">Company size</label>
                    <select
                      aria-label="Company size"
                      value={companySize}
                      onChange={(e) => setCompanySize(e.target.value as CompanySize)}
                      className="w-full h-12 px-4 rounded-xl bg-muted border border-border text-foreground text-[15px] focus:border-primary focus:ring-1 focus:ring-primary/50"
                    >
                      <option value="">Select size</option>
                      {COMPANY_SIZES.map((sz) => (
                        <option key={sz.id} value={sz.id}>
                          {sz.label} — {sz.desc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {industry && department && (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-[13px] text-emerald-400">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>
                      Spine schema hydrating: Core entities +{" "}
                      {INDUSTRIES.find((i) => i.id === industry)?.label ?? industry} industry
                      entities + {DEPARTMENTS.find((d) => d.id === department)?.label ?? department}{" "}
                      department entities
                    </span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="text-[14px] text-slate-400 hover:text-white transition-colors mr-4"
                  >
                    Skip for now
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Screen 3: Goals + Workspace ── */}
            {step === 2 && (
              <motion.div
                key="s2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h2 className="text-2xl font-semibold text-white mb-1 tracking-tight">
                    Set your goals & workspace
                  </h2>
                  <p className="text-slate-400 text-[14px]">
                    Choose your primary goal and create your first workspace
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {OUTCOMES.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => setDesiredOutcome(o.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                        desiredOutcome === o.id
                          ? "bg-primary/10 border-primary"
                          : "bg-muted border-transparent hover:border-white/10"
                      }`}
                    >
                      <o.icon
                        className={`w-5 h-5 shrink-0 ${desiredOutcome === o.id ? "text-primary" : "text-muted-foreground"}`}
                      />
                      <span
                        className={`text-[13px] font-medium truncate ${desiredOutcome === o.id ? "text-primary" : "text-foreground"}`}
                      >
                        {o.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="border-t border-border pt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-white">Create your first workspace</h3>
                  <p className="text-slate-400 text-[13px]">
                    Workspaces help you organize different projects or contexts
                  </p>
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">
                      Your name (optional)
                    </label>
                    <Input
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g. Alex"
                      className="bg-muted border-border h-11 rounded-xl text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">
                      Workspace name *
                    </label>
                    <Input
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder={
                        userEmail
                          ? suggestWorkspaceNameFromEmail(userEmail) || "My Workspace"
                          : "My Workspace"
                      }
                      className="bg-muted border-border h-11 rounded-xl text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[12px] font-medium text-slate-400">Workspace type</label>
                    <div className="flex flex-wrap gap-2">
                      {WORKSPACE_TYPES.map((w) => (
                        <button
                          key={w.id}
                          onClick={() => setWorkspaceType(w.id)}
                          className={`px-3 py-2 rounded-lg border text-[13px] font-medium transition-all ${
                            workspaceType === w.id
                              ? "bg-primary/10 border-primary text-primary"
                              : "bg-muted border-transparent text-muted-foreground hover:border-white/10"
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-border pt-6 space-y-4">
                    <h3 className="text-lg font-semibold text-white">AI & Knowledge access</h3>
                    <p className="text-slate-400 text-[13px]">
                      Allow Entity 360 and Twin agent to read your curated Knowledge for truth and
                      context?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {LINK_KNOWLEDGE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setLinkKnowledgeUIToEntity360(opt.id)}
                          className={`flex items-start gap-3 p-4 rounded-xl border transition-all text-left ${
                            linkKnowledgeUIToEntity360 === opt.id
                              ? "bg-primary/10 border-primary"
                              : "bg-muted border-transparent hover:border-white/10"
                          }`}
                        >
                          <opt.icon
                            className={`w-5 h-5 shrink-0 mt-0.5 ${linkKnowledgeUIToEntity360 === opt.id ? "text-primary" : "text-muted-foreground"}`}
                          />
                          <div>
                            <div
                              className={`text-[14px] font-medium ${linkKnowledgeUIToEntity360 === opt.id ? "text-primary" : "text-foreground"}`}
                            >
                              {opt.label}
                            </div>
                            <div className="text-[12px] text-slate-500 mt-0.5">{opt.desc}</div>
                          </div>
                          {linkKnowledgeUIToEntity360 === opt.id && (
                            <Check className="w-5 h-5 text-primary ml-auto shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Screen 4: Connect Tools (optional) ── */}
            {step === 3 &&
              (() => {
                const structured =
                  catalogConnectors.length > 0
                    ? catalogConnectors
                        .filter((c) =>
                          ["crm", "support", "finance", "commerce", "engineering"].includes(
                            c.domain
                          )
                        )
                        .map(toAppShape)
                    : CONNECTORS_STRUCTURED;
                const unstructured =
                  catalogConnectors.length > 0
                    ? catalogConnectors
                        .filter((c) =>
                          ["productivity", "communication", "marketing"].includes(c.domain)
                        )
                        .map(toAppShape)
                    : CONNECTORS_UNSTRUCTURED;
                const ai =
                  catalogConnectors.length > 0
                    ? catalogConnectors.filter((c) => c.domain === "ai").map(toAppShape)
                    : CONNECTORS_AI;

                const renderApp = (app: { id: string; name: string; letter: string }) => (
                  <button
                    key={app.id}
                    onClick={() => toggleApp(app.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all text-left ${
                      connectedApps.includes(app.id)
                        ? "bg-primary/10 border-primary"
                        : "bg-transparent border-border hover:bg-white/5"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        connectedApps.includes(app.id)
                          ? "bg-primary text-primary-foreground"
                          : "bg-white/10 text-muted-foreground"
                      }`}
                    >
                      {app.letter}
                    </div>
                    <span
                      className={`text-[12px] font-medium ${connectedApps.includes(app.id) ? "text-primary" : "text-muted-foreground"}`}
                    >
                      {app.name}
                    </span>
                  </button>
                );

                return (
                  <motion.div
                    key="s3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-2xl font-semibold text-white mb-1 tracking-tight">
                        Connect your data sources
                      </h2>
                      <p className="text-slate-400 text-[14px]">
                        Select tools to integrate (you can add more later)
                      </p>
                    </div>
                    <ScrollArea className="max-h-[42vh] w-full rounded-lg border border-border/50 pr-3">
                      <div className="space-y-4 py-1">
                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            Structured Data{" "}
                            <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/20 text-blue-400">
                              Flow A
                            </span>
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            {structured.map(renderApp)}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            Unstructured Data{" "}
                            <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-400">
                              Flow B
                            </span>
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">
                            {unstructured.map(renderApp)}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                            AI Chats{" "}
                            <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400">
                              Flow C
                            </span>
                          </label>
                          <div className="grid grid-cols-3 gap-2.5">{ai.map(renderApp)}</div>
                        </div>
                      </div>
                    </ScrollArea>
                    {connectedApps.length > 0 && (
                      <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-[13px] text-slate-300">
                        {connectedApps.length} connector{connectedApps.length !== 1 ? "s" : ""}{" "}
                        selected — OAuth authentication and initial sync will begin after setup.
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-[14px] font-medium text-slate-400 hover:text-white transition-colors"
                      >
                        ← Back
                      </button>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handleSkip}
                          className="text-[14px] text-slate-400 hover:text-white transition-colors"
                        >
                          Skip — I&apos;ll connect tools later
                        </button>
                        <Button
                          onClick={handleComplete}
                          className="h-11 px-6 rounded-xl bg-primary hover:bg-primary/90"
                        >
                          Launch Workspace
                          <ArrowRight className="w-4 h-4 ml-1.5" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}
          </AnimatePresence>
        </div>

        {/* Footer: Back + Continue (for steps 0–2; step 3 has its own buttons) */}
        {step < 3 && (
          <div className="px-8 py-6 border-t border-border flex items-center justify-between bg-card">
            <button
              onClick={() => {
                if (step === 0 && showUsageType) setShowUsageType(false);
                else setStep(Math.max(0, step - 1));
              }}
              className={`text-[14px] font-medium text-slate-400 hover:text-white transition-colors px-4 py-2 ${step === 0 && !showUsageType ? "opacity-0 pointer-events-none" : ""}`}
            >
              ← Back
            </button>
            {(step > 0 || showUsageType) && (
              <Button
                onClick={handleNext}
                disabled={!canGoNext()}
                className="h-11 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-[14px] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
