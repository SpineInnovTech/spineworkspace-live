/**
 * Layer 0 Onboarding (6 screens)
 *
 * L0 builds foundation before workspace access:
 * 1) Identity & workspace creation
 * 2) Domain / schema selection
 * 3) Role and scope (RBAC)
 * 4) Tool connections
 * 5) AI loader import
 * 6) Foundation activation gate
 */

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronRight,
  Code,
  Database,
  DollarSign,
  FileText,
  GraduationCap,
  Link2,
  Loader2,
  Mail,
  MessageSquare,
  Plug,
  Rocket,
  Settings2,
  ShoppingCart,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Users,
  Wrench,
  XCircle,
} from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { LogoMark } from "../landing/Logo";
import { getDomainConfig, type Domain } from "../workspace/workspace-config";

interface OnboardingFlowProps {
  onComplete: (data: {
    userName: string;
    domain: Domain;
    connectors: {
      crm?: string;
      task?: string;
      workspace?: string;
    };
    uploadedFiles?: File[];
    accelerator?: string;
    organizationName?: string;
    workspaceName?: string;
    role?: string;
    teamSize?: string;
    department?: string;
    workspacePreference?: "WORK" | "PERSONAL" | "BOTH";
  }) => void;
  initialUserName?: string;
  initialEmail?: string;
  /** Pre-select domain from landing use case (URL param ?domain=REVOPS) */
  initialDomain?: Domain;
}

const STEPS = [
  { id: "identity", label: "Identity", icon: Building2 },
  { id: "schema", label: "Domain Schema", icon: Database },
  { id: "scope", label: "Role & Scope", icon: Settings2 },
  { id: "connect", label: "Connections", icon: Plug },
  { id: "loader", label: "AI Loader", icon: Upload },
  { id: "activate", label: "Activate", icon: Rocket },
];

// Order matches landing UseCaseSection: Revenue Ops first, then Customer Success, Sales, etc.
const DOMAINS = [
  {
    id: "REVOPS" as Domain,
    label: "Revenue Operations",
    icon: TrendingUp,
    colorClass: "text-violet-400",
    modules: "Revenue, Forecasting, Quotas, Analytics",
  },
  {
    id: "CUSTOMER_SUCCESS" as Domain,
    label: "Customer Success",
    icon: Users,
    colorClass: "text-emerald-400",
    modules: "Accounts, Contacts, Meetings, Risks, Tasks",
  },
  {
    id: "SALES" as Domain,
    label: "Sales",
    icon: Target,
    colorClass: "text-sky-400",
    modules: "Pipeline, Deals, Quotes, Forecasting",
  },
  {
    id: "MARKETING" as Domain,
    label: "Marketing",
    icon: MessageSquare,
    colorClass: "text-pink-400",
    modules: "Campaigns, Leads, Analytics, Content",
  },
  {
    id: "PRODUCT_ENGINEERING" as Domain,
    label: "Product & Engineering",
    icon: Code,
    colorClass: "text-indigo-400",
    modules: "Roadmap, Features, Bugs, Sprints",
  },
  {
    id: "BIZOPS" as Domain,
    label: "Business Operations",
    icon: TrendingUp,
    colorClass: "text-cyan-400",
    modules: "Projects, Workflows, Analytics, Accounts",
  },
  {
    id: "FINANCE" as Domain,
    label: "Finance",
    icon: DollarSign,
    colorClass: "text-teal-400",
    modules: "Revenue, Expenses, Invoices, Budget",
  },
  {
    id: "SERVICE" as Domain,
    label: "Service",
    icon: Mail,
    colorClass: "text-amber-400",
    modules: "Tickets, Customers, Knowledge, CSAT",
  },
  {
    id: "PROCUREMENT" as Domain,
    label: "Procurement",
    icon: ShoppingCart,
    colorClass: "text-lime-400",
    modules: "Vendors, Orders, Contracts, Spend",
  },
  {
    id: "IT_ADMIN" as Domain,
    label: "IT & Admin",
    icon: Wrench,
    colorClass: "text-slate-300",
    modules: "Users, Permissions, Integrations, Compliance",
  },
  {
    id: "STUDENT_TEACHER" as Domain,
    label: "Student / Teacher",
    icon: GraduationCap,
    colorClass: "text-orange-400",
    modules: "Courses, Assignments, Grades, Projects",
  },
] as const;

const VALID_DOMAIN_IDS = new Set(DOMAINS.map((d) => d.id));

const ROLE_OPTIONS = [
  "Founder",
  "Admin",
  "Manager",
  "Customer Success Manager",
  "Sales Lead",
  "Analyst",
];

const TEAM_SIZE_OPTIONS = ["1-5", "6-20", "21-100", "101-500", "500+"];
const WORKSPACE_PREFERENCE_OPTIONS: Array<"WORK" | "PERSONAL" | "BOTH"> = [
  "WORK",
  "PERSONAL",
  "BOTH",
];

const INTEGRATION_CATEGORIES = {
  crm: {
    label: "CRM Platform",
    options: [
      { id: "salesforce", name: "Salesforce", icon: "☁️" },
      { id: "hubspot", name: "HubSpot", icon: "🎯" },
      { id: "zoho", name: "Zoho CRM", icon: "📊" },
    ],
  },
  task: {
    label: "Task Management",
    options: [
      { id: "anydo", name: "Any.do", icon: "✅" },
      { id: "todoist", name: "Todoist", icon: "📝" },
      { id: "asana", name: "Asana", icon: "🎯" },
    ],
  },
  workspace: {
    label: "Workspace Tool",
    options: [
      { id: "notion", name: "Notion", icon: "✨" },
      { id: "coda", name: "Coda", icon: "📄" },
      { id: "airtable", name: "Airtable", icon: "🗂️" },
      { id: "drive", name: "Google Drive", icon: "📁" },
    ],
  },
} as const;

export function OnboardingFlowNew({
  onComplete,
  initialUserName,
  initialEmail,
  initialDomain,
}: OnboardingFlowProps) {
  const auth = useAuth();
  const [step, setStep] = useState(0);

  // Identity
  const [userName, setUserName] = useState(initialUserName || "");
  const [organizationName, setOrganizationName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [department, setDepartment] = useState("");

  // Domain schema — pre-select from landing use case URL param if valid
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(
    initialDomain && VALID_DOMAIN_IDS.has(initialDomain) ? initialDomain : null
  );

  // Role & scope
  const [role, setRole] = useState("");
  const [workspacePreference, setWorkspacePreference] = useState<"WORK" | "PERSONAL" | "BOTH">(
    "BOTH"
  );

  // Integrations
  const [connectors, setConnectors] = useState<{ crm?: string; task?: string; workspace?: string }>(
    {}
  );
  const [connectedConnectors, setConnectedConnectors] = useState<Set<string>>(new Set());
  const [oauthLoading, setOauthLoading] = useState<Set<string>>(new Set());

  // AI loader uploads
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [fileUploadStatus, setFileUploadStatus] = useState<
    Record<string, "pending" | "uploading" | "success" | "error">
  >({});
  const [loaderBypassAcknowledged, setLoaderBypassAcknowledged] = useState(false);

  const getFileKey = useCallback(
    (file: File) => `${file.name}-${file.size}-${file.lastModified}`,
    []
  );

  const uploadFileToStore = useCallback(
    async (file: File) => {
      try {
        const fileKey = getFileKey(file);
        setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "uploading" }));

        const formData = new FormData();
        formData.append("file", file);
        formData.append(
          "metadata",
          JSON.stringify({
            source: "onboarding-l0",
            domain: selectedDomain,
            uploaded_by: "user",
          })
        );

        const apiBase = import.meta.env.VITE_API_BASE_URL || "";
        if (!apiBase) {
          setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "success" }));
          return null;
        }

        const tenantId =
          auth.user?.user_metadata?.tenant_id || auth.user?.app_metadata?.tenant_id || "default";

        const result = await fetch(`${apiBase}/api/v1/store/upload`, {
          method: "POST",
          body: formData,
          credentials: "include",
          headers: { "x-tenant-id": tenantId },
        });

        if (result.ok) {
          setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "success" }));
          return await result.json();
        }

        setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "error" }));
        return null;
      } catch {
        const fileKey = getFileKey(file);
        setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "error" }));
        return null;
      }
    },
    [auth.user, getFileKey, selectedDomain]
  );

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      setUploadError("");
      const validExt = [".pdf", ".doc", ".docx", ".csv", ".json", ".md", ".txt"];

      const validFiles = files.filter((file) => {
        const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
        if (!validExt.includes(ext)) {
          setUploadError(`${file.name} format not supported`);
          return false;
        }
        return true;
      });

      setUploadedFiles((prev) => {
        const existing = new Set(prev.map(getFileKey));
        const deduped = validFiles.filter((f) => !existing.has(getFileKey(f)));
        return [...prev, ...deduped];
      });

      validFiles.forEach((file) => {
        const fileKey = getFileKey(file);
        setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "pending" }));
        uploadFileToStore(file).catch(() => {
          setFileUploadStatus((prev) => ({ ...prev, [fileKey]: "error" }));
        });
      });
    },
    [getFileKey, uploadFileToStore]
  );

  const removeFile = useCallback((index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const initiateConnectorOAuth = useCallback(
    async (connectorId: string) => {
      try {
        setOauthLoading((prev) => new Set(prev).add(connectorId));

        const apiBase = import.meta.env.VITE_API_BASE_URL || "";
        if (!apiBase) {
          setConnectedConnectors((prev) => new Set(prev).add(connectorId));
          return;
        }

        const tenantId =
          auth.user?.user_metadata?.tenant_id || auth.user?.app_metadata?.tenant_id || "default";

        const result = await fetch(`${apiBase}/api/v1/connector/connect/${connectorId}`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": tenantId,
          },
          body: JSON.stringify({
            callback_url: `${window.location.origin}/app?connector_callback=true`,
            connector_id: connectorId,
          }),
        });

        if (result.ok) {
          const data = await result.json();
          if (data?.auth_url) {
            window.open(
              data.auth_url,
              `iw-connect-${connectorId}`,
              "width=600,height=700,popup=yes"
            );
            // Mark connected only when auth URL is successfully issued.
            setConnectedConnectors((prev) => new Set(prev).add(connectorId));
          }
        }
      } finally {
        setOauthLoading((prev) => {
          const next = new Set(prev);
          next.delete(connectorId);
          return next;
        });
      }
    },
    [auth.user]
  );

  const loaderIntakeReady = uploadedFiles.length > 0 || loaderBypassAcknowledged;
  const normalizeReady = !!selectedDomain && loaderIntakeReady;
  const spineReady = !!selectedDomain && !!organizationName && !!workspaceName;
  const contextReady = spineReady && !!role;
  const connectorsReady = !!connectors.crm && !!connectors.task && !!connectors.workspace;

  const activationChecks = [
    {
      label: "Identity & Workspace Container",
      done: !!organizationName && !!workspaceName && !!userName,
    },
    { label: "Domain Schema Selection", done: !!selectedDomain },
    { label: "Role & RBAC Scope", done: !!role },
    { label: "Tool Connections", done: connectorsReady },
    { label: "AI Loader Intake", done: loaderIntakeReady },
    { label: "Normalizer -> Spine Structures", done: normalizeReady || spineReady },
    { label: "Context Initialization", done: contextReady },
  ];

  const canProceed = useMemo(() => {
    switch (step) {
      case 0:
        return (
          !!userName.trim() && !!organizationName.trim() && !!workspaceName.trim() && !!teamSize
        );
      case 1:
        return !!selectedDomain;
      case 2:
        return !!role;
      case 3:
        return connectorsReady;
      case 4:
        return loaderIntakeReady;
      case 5:
        return activationChecks.every((c) => c.done);
      default:
        return false;
    }
  }, [
    step,
    userName,
    organizationName,
    workspaceName,
    teamSize,
    selectedDomain,
    role,
    connectorsReady,
    activationChecks,
    loaderIntakeReady,
  ]);

  const handleComplete = useCallback(() => {
    if (!selectedDomain) return;
    onComplete({
      userName: userName || "User",
      domain: selectedDomain,
      connectors,
      uploadedFiles: uploadedFiles.length > 0 ? uploadedFiles : undefined,
      accelerator: undefined,
      organizationName,
      workspaceName,
      role,
      teamSize,
      department,
      workspacePreference,
    });
  }, [
    onComplete,
    userName,
    selectedDomain,
    connectors,
    uploadedFiles,
    organizationName,
    workspaceName,
    role,
    teamSize,
    department,
    workspacePreference,
  ]);

  const handleNext = useCallback(() => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleComplete();
    }
  }, [step, handleComplete]);

  return (
    <div className="min-h-screen bg-[#0C1222] text-white flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-6 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Rocket className="w-3.5 h-3.5" />
            Layer 0 Onboarding Foundation
          </div>
          <p className="text-xs text-slate-400">
            Establish identity, schema, integrations, and data pipelines before workspace
            activation.
          </p>
        </div>

        <div className="flex items-center justify-center mb-8">
          <LogoMark size={78} color="#10B981" />
        </div>

        <div className="flex items-start mb-10 px-2">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const isActive = i === step;
            const isCompleted = i < step;
            return (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? "bg-emerald-500 scale-110"
                        : isCompleted
                          ? "bg-teal-500"
                          : "bg-white/10"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className={`text-[11px] ${isActive ? "text-white" : "text-slate-500"}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 ${isCompleted ? "bg-teal-500" : "bg-white/10"}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="bg-[#0F1629] border border-white/10 rounded-2xl p-8"
          >
            {step === 0 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">Identity & Workspace Creation</h2>
                  <p className="text-slate-500 text-sm">
                    Create tenant scope and workspace container.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Your name</label>
                    <Input
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="bg-[#0C1222] border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Email</label>
                    <Input
                      value={initialEmail || ""}
                      readOnly
                      className="bg-[#0C1222] border-white/20 text-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Organization name</label>
                    <Input
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      className="bg-[#0C1222] border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Workspace name</label>
                    <Input
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      className="bg-[#0C1222] border-white/20 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Team size</label>
                    <div className="grid grid-cols-3 gap-2">
                      {TEAM_SIZE_OPTIONS.map((size) => (
                        <button
                          key={size}
                          onClick={() => setTeamSize(size)}
                          className={`rounded-lg border px-2 py-2 text-xs ${
                            teamSize === size
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-white/15 bg-white/5"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-1 block">Department</label>
                    <Input
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Customer Success / Sales / Operations..."
                      className="bg-[#0C1222] border-white/20 text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">Domain / Schema Selection</h2>
                  <p className="text-slate-500 text-sm">
                    Load domain modules and SSOT structures from day one.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {DOMAINS.map((domain) => {
                    const Icon = domain.icon;
                    const isSelected = selectedDomain === domain.id;
                    return (
                      <button
                        key={domain.id}
                        onClick={() => setSelectedDomain(domain.id)}
                        className={`p-4 rounded-xl border text-left ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-500/10"
                            : "border-white/10 bg-white/5 hover:border-white/20"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center bg-white/10 ${domain.colorClass}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-semibold text-sm">{domain.label}</p>
                            <p className="text-xs text-slate-400">{domain.modules}</p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">Role & Scope Setup</h2>
                  <p className="text-slate-500 text-sm">
                    Define RBAC boundaries before action authority.
                  </p>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-300 mb-2 block">Primary role</label>
                    <div className="grid md:grid-cols-3 gap-2">
                      {ROLE_OPTIONS.map((item) => (
                        <button
                          key={item}
                          onClick={() => setRole(item)}
                          className={`rounded-lg border px-3 py-2 text-sm text-left ${
                            role === item
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-white/15 bg-white/5"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 mb-2 block">
                      Workspace preference (Layer 1 entry)
                    </label>
                    <div className="grid md:grid-cols-3 gap-2">
                      {WORKSPACE_PREFERENCE_OPTIONS.map((pref) => (
                        <button
                          key={pref}
                          onClick={() => setWorkspacePreference(pref)}
                          className={`rounded-lg border px-3 py-2 text-sm ${
                            workspacePreference === pref
                              ? "border-emerald-500 bg-emerald-500/10"
                              : "border-white/15 bg-white/5"
                          }`}
                        >
                          {pref}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Work and Personal remain separate L1 surfaces with shared L2 intelligence.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">Tool & Data Connections</h2>
                  <p className="text-slate-500 text-sm">Connect one provider in each category.</p>
                  {selectedDomain &&
                    (() => {
                      const domainConfig = getDomainConfig(selectedDomain);
                      const recommendedNames = new Set(
                        domainConfig.connectors.flatMap((c) => c.options)
                      );
                      const recommendedList = Array.from(recommendedNames).slice(0, 6).join(", ");
                      return (
                        <p className="text-slate-400 text-xs mt-2">
                          Recommended for{" "}
                          <span className="text-white font-medium">{domainConfig.label}</span>:{" "}
                          {recommendedList}
                          {recommendedNames.size > 6 ? "…" : ""}
                        </p>
                      );
                    })()}
                </div>
                <div className="space-y-5">
                  {Object.entries(INTEGRATION_CATEGORIES).map(([key, category]) => {
                    const domainConfig = selectedDomain ? getDomainConfig(selectedDomain) : null;
                    const recommendedKeys = domainConfig
                      ? new Set(
                          domainConfig.connectors
                            .flatMap((c) => c.options)
                            .map((o) => o.toLowerCase().replace(/[\s.]/g, ""))
                        )
                      : new Set<string>();
                    return (
                      <div key={key}>
                        <h3 className="text-sm font-semibold mb-2">{category.label}</h3>
                        <div className="grid md:grid-cols-4 gap-3">
                          {category.options.map((option) => {
                            const isSelected =
                              connectors[key as keyof typeof connectors] === option.id;
                            const isConnected = connectedConnectors.has(option.id);
                            const isLoading = oauthLoading.has(option.id);
                            const isRecommended = recommendedKeys.has(
                              option.name.toLowerCase().replace(/[\s.]/g, "")
                            );
                            return (
                              <button
                                key={option.id}
                                onClick={() => {
                                  setConnectors((prev) => ({ ...prev, [key]: option.id }));
                                  initiateConnectorOAuth(option.id);
                                }}
                                disabled={isLoading}
                                className={`rounded-xl border p-4 relative ${
                                  isSelected
                                    ? "border-emerald-500 bg-emerald-500/10"
                                    : "border-white/10 bg-white/5"
                                }`}
                              >
                                {isRecommended && (
                                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-500/20 text-violet-300">
                                    Recommended
                                  </span>
                                )}
                                <div className="text-2xl">{option.icon}</div>
                                <p className="text-sm mt-1">{option.name}</p>
                                {isLoading && (
                                  <Loader2 className="w-4 h-4 absolute top-2 right-2 animate-spin text-sky-400" />
                                )}
                                {!isLoading && isConnected && (
                                  <CheckCircle2 className="w-4 h-4 absolute top-2 right-2 text-emerald-400" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-xs text-emerald-300 flex gap-2">
                  <Link2 className="w-4 h-4 shrink-0 mt-0.5" />
                  Connectors feed AI Loader and context capture pipelines.
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">AI Loader Initial Ingestion</h2>
                  <p className="text-slate-500 text-sm">
                    Upload source files for normalization into Spine-compatible structures.
                  </p>
                </div>
                <label className="block">
                  <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-emerald-500 transition-colors cursor-pointer">
                    <Upload className="w-10 h-10 mx-auto mb-2 text-slate-400" />
                    <div className="text-sm">Upload PDF, DOCX, CSV, JSON, Markdown, TXT</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Entity extraction + relationship mapping + signal seed
                    </div>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.csv,.json,.md,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {uploadError && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm text-red-400 flex gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {uploadError}
                  </div>
                )}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    {uploadedFiles.map((file, i) => {
                      const status = fileUploadStatus[getFileKey(file)] || "pending";
                      const icon =
                        status === "uploading" ? (
                          <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                        ) : status === "success" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : status === "error" ? (
                          <XCircle className="w-4 h-4 text-red-400" />
                        ) : (
                          <FileText className="w-4 h-4 text-slate-400" />
                        );
                      return (
                        <div
                          key={getFileKey(file)}
                          className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2 text-sm">
                            {icon}
                            <span>{file.name}</span>
                          </div>
                          <button
                            onClick={() => removeFile(i)}
                            className="text-slate-400 hover:text-white"
                          >
                            ×
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="rounded-lg border border-white/10 bg-white/5 p-3">
                  <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      className="mt-0.5"
                      checked={loaderBypassAcknowledged}
                      onChange={(e) => setLoaderBypassAcknowledged(e.target.checked)}
                    />
                    Continue with connector-only ingestion (no file upload). I understand AI Loader
                    intake will use connected tools only.
                  </label>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold">Foundation Activation Gate</h2>
                  <p className="text-slate-500 text-sm">
                    Validate L0 outputs before entering Layer 1 workspace.
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  {activationChecks.map((check) => (
                    <div
                      key={check.label}
                      className="rounded-lg border border-white/10 bg-white/5 p-3 flex items-center justify-between"
                    >
                      <span className="text-sm">{check.label}</span>
                      {check.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                      )}
                    </div>
                  ))}
                </div>
                <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-4 text-sm text-teal-300 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 mt-0.5 shrink-0" />
                  Layer 1 opens as pure work surfaces. Layer 2 intelligence will appear only through
                  the Cognitive Drawer.
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
              {step > 0 ? (
                <Button
                  variant="ghost"
                  onClick={() => setStep((s) => s - 1)}
                  className="text-slate-400 hover:text-white"
                >
                  Back
                </Button>
              ) : (
                <div />
              )}
              <Button
                onClick={handleNext}
                disabled={!canProceed}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6"
              >
                {step === STEPS.length - 1 ? "Activate Workspace" : "Continue"}
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
