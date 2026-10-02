"use client";

import {
  Check,
  ChevronRight,
  Crown,
  TrendingUp,
  BarChart3,
  Zap,
  Users,
  Headphones,
  Megaphone,
  DollarSign,
  Settings,
  Lightbulb,
  Wrench,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Cloud,
  HeartPulse,
  Landmark,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Department, Industry, Role } from "@/lib/data/types";

// ============ Step 1: Identity ============
interface IdentityStepProps {
  name: string;
  email: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  isValid: boolean;
}

export function IdentityStep({
  name,
  email,
  onNameChange,
  onEmailChange,
  isValid,
}: IdentityStepProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Welcome to SpineWorkspace</h2>
        <p className="text-muted-foreground">Let&apos;s set up your work environment.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Your name"
            className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="your@email.com"
            className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {!isValid && <p className="text-sm text-destructive">Please fill in all required fields.</p>}
    </div>
  );
}

// ============ Step 2: Organization ============
interface OrganizationStepProps {
  tenant: string;
  onTenantChange: (value: string) => void;
  isValid: boolean;
  existingTenant?: string | null;
}

export function OrganizationStep({
  tenant,
  onTenantChange,
  isValid,
  existingTenant,
}: OrganizationStepProps) {
  // Plugin-install / SSO entry: the tenant already exists — confirm, don't create.
  const hasExistingTenant = Boolean(existingTenant);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Your organization</h2>
        <p className="text-muted-foreground">
          The organization whose business context you will operate on.
        </p>
      </div>

      {hasExistingTenant ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Your organization was provisioned for you. Confirm it to continue.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Organization</label>
            <input
              type="text"
              value={existingTenant}
              readOnly
              className="w-full px-4 py-2 border border-input rounded-lg bg-muted text-foreground"
            />
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Organization</label>
          <input
            type="text"
            value={tenant}
            onChange={(e) => onTenantChange(e.target.value)}
            placeholder="Your company name"
            className="w-full px-4 py-2 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      )}

      {!isValid && !hasExistingTenant && (
        <p className="text-sm text-destructive">Please enter your organization name.</p>
      )}
    </div>
  );
}

// ============ Step 2: Role ============
export const ROLES: Array<{ id: Role; name: string; description: string; icon: LucideIcon }> = [
  {
    id: "founder",
    name: "Founder / CEO",
    description: "Company overview, strategy, & portfolio health",
    icon: Crown,
  },
  {
    id: "sales-rep",
    name: "Sales Rep / AE",
    description: "Personal pipeline, accounts, & deal velocity",
    icon: TrendingUp,
  },
  {
    id: "sales-manager",
    name: "Sales Manager / VP",
    description: "Team pipeline, forecasting, & deal coaching",
    icon: BarChart3,
  },
  {
    id: "revops",
    name: "Revenue Operations",
    description: "Full funnel attribution & multi-system pipeline",
    icon: Zap,
  },
  {
    id: "cs-manager",
    name: "Customer Success / CSM",
    description: "Customer portfolio, health scores, & renewals",
    icon: Users,
  },
  {
    id: "support",
    name: "Customer Support Lead",
    description: "Ticket queues, SLA tracking, & incident response",
    icon: Headphones,
  },
  {
    id: "marketing",
    name: "Marketing & Growth",
    description: "Campaigns, content studio, & lead attribution",
    icon: Megaphone,
  },
  {
    id: "finance",
    name: "Finance & Accounting",
    description: "MRR / ARR, invoices, & cash flow forecasts",
    icon: DollarSign,
  },
  {
    id: "operations",
    name: "Business Operations",
    description: "Cross-functional processes, workflows, & KPIs",
    icon: Settings,
  },
  {
    id: "product",
    name: "Product Management",
    description: "Roadmap, feature backlog, & launch telemetry",
    icon: Lightbulb,
  },
  {
    id: "engineering",
    name: "Engineering / DevOps",
    description: "Repositories, services, & deployment velocity",
    icon: Wrench,
  },
  {
    id: "hr",
    name: "People / HR",
    description: "Team roster, hiring, & employee enablement",
    icon: HeartHandshake,
  },
  {
    id: "legal",
    name: "Legal & Compliance",
    description: "Contract review, governance gates, & policies",
    icon: Scale,
  },
  {
    id: "admin",
    name: "Workspace Administrator",
    description: "Platform security, tenant schemas, & MCP mesh",
    icon: ShieldCheck,
  },
];

interface RoleStepProps {
  selectedRole: Role | null;
  onRoleSelect: (role: Role) => void;
}

export function RoleStep({ selectedRole, onRoleSelect }: RoleStepProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">What&apos;s your role?</h2>
        <p className="text-muted-foreground">
          This sets up your default workspace. You can adjust later in Settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLES.map((role) => (
          <button
            key={role.id}
            onClick={() => onRoleSelect(role.id)}
            className={cn(
              "text-left p-4 rounded-lg border-2 transition",
              selectedRole === role.id
                ? "border-primary bg-accent"
                : "border-border hover:border-primary/30 bg-secondary"
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-md border",
                  selectedRole === role.id
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground"
                )}
              >
                <role.icon className="size-4" aria-hidden="true" />
              </span>
              <div className="flex-1">
                <div className="font-medium text-foreground">{role.name}</div>
                <div className="text-sm text-muted-foreground">{role.description}</div>
              </div>
              {selectedRole === role.id && (
                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs">
                  <Check className="size-3" aria-hidden="true" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ============ Step 3: Department ============
export const DEPARTMENTS: Array<{ id: Department; name: string }> = [
  { id: "leadership", name: "Executive & Leadership" },
  { id: "sales", name: "Sales & Commercial" },
  { id: "revops", name: "Revenue Operations" },
  { id: "cs", name: "Customer Success" },
  { id: "support", name: "Customer Support" },
  { id: "marketing", name: "Marketing & Growth" },
  { id: "finance", name: "Finance & Accounting" },
  { id: "operations", name: "Business Operations" },
  { id: "product", name: "Product" },
  { id: "engineering", name: "Engineering & IT" },
  { id: "hr", name: "People & HR" },
  { id: "legal", name: "Legal & Compliance" },
];

interface DepartmentStepProps {
  selectedDepartment: Department | null;
  onDepartmentSelect: (department: Department) => void;
}

export function DepartmentStep({ selectedDepartment, onDepartmentSelect }: DepartmentStepProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Which department are you in?</h2>
        <p className="text-muted-foreground">
          This prioritizes the sections that matter most to your team.
        </p>
      </div>

      <div className="space-y-2">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.id}
            onClick={() => onDepartmentSelect(dept.id)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-lg border-2 transition flex items-center justify-between",
              selectedDepartment === dept.id
                ? "border-primary bg-accent"
                : "border-border hover:border-primary/30 bg-secondary"
            )}
          >
            <span
              className={
                selectedDepartment === dept.id ? "font-medium text-foreground" : "text-foreground"
              }
            >
              {dept.name}
            </span>
            {selectedDepartment === dept.id && <ChevronRight className="w-4 h-4 text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============ Step 4: Industry ============
export const INDUSTRIES: Array<{ id: Industry; name: string; icon: LucideIcon; example: string }> = [
  { id: "saas", name: "SaaS", icon: Cloud, example: "Software-as-a-Service" },
  { id: "healthcare", name: "Healthcare", icon: HeartPulse, example: "Medical/Health Services" },
  { id: "fintech", name: "Fintech", icon: Landmark, example: "Financial Technology" },
];

interface IndustryStepProps {
  selectedIndustry: Industry | null;
  onIndustrySelect: (industry: Industry) => void;
}

export function IndustryStep({ selectedIndustry, onIndustrySelect }: IndustryStepProps) {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">What&apos;s your industry?</h2>
        <p className="text-muted-foreground">
          This tailors terminology, KPIs, and default filters for your workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {INDUSTRIES.map((industry) => (
          <button
            key={industry.id}
            onClick={() => onIndustrySelect(industry.id)}
            className={cn(
              "text-center p-6 rounded-lg border-2 transition",
              selectedIndustry === industry.id
                ? "border-primary bg-accent"
                : "border-border hover:border-primary/30 bg-secondary"
            )}
          >
            <div
              className={cn(
                "mx-auto mb-3 flex size-11 items-center justify-center rounded-md border",
                selectedIndustry === industry.id
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground"
              )}
            >
              <industry.icon className="size-5" aria-hidden="true" />
            </div>
            <div className="font-semibold text-foreground text-lg mb-1">{industry.name}</div>
            <div className="text-sm text-muted-foreground">{industry.example}</div>
            {selectedIndustry === industry.id && (
              <div className="mt-3 text-xs font-medium text-primary">Selected</div>
            )}
          </button>
        ))}
      </div>

      <div className="p-4 bg-secondary rounded-lg">
        <p className="text-sm text-muted-foreground">
          Your industry choice affects vocabulary, KPI calculations, and default filters
          throughout your workspace.
        </p>
      </div>
    </div>
  );
}

// ============ Step 5: Confirm ============
interface ConfirmStepProps {
  name: string;
  tenant: string;
  role: Role | null;
  department: Department | null;
  industry: Industry | null;
  onEdit: (step: number) => void;
}

export function ConfirmStep({
  name,
  tenant,
  role,
  department,
  industry,
  onEdit,
}: ConfirmStepProps) {
  const getRoleLabel = () => ROLES.find((r) => r.id === role)?.name || "";
  const getDepartmentLabel = () => DEPARTMENTS.find((d) => d.id === department)?.name || "";
  const getIndustryLabel = () => INDUSTRIES.find((i) => i.id === industry)?.name || "";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">Review your workspace</h2>
        <p className="text-muted-foreground">Everything looks good? Let&apos;s go!</p>
      </div>

      <div className="space-y-4">
        {[
          { label: "Name", value: name, step: 1 },
          { label: "Organization", value: tenant, step: 2 },
          { label: "Role", value: getRoleLabel(), step: 3 },
          { label: "Department", value: getDepartmentLabel(), step: 3 },
          { label: "Industry", value: getIndustryLabel(), step: 3 },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between p-4 bg-secondary rounded-lg border border-border"
          >
            <div>
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="font-medium text-foreground">{item.value}</div>
            </div>
            <button
              onClick={() => onEdit(item.step)}
              className="text-primary text-sm hover:underline font-medium"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 bg-accent rounded-lg border-l-4 border-primary">
        <p className="text-sm text-foreground font-medium">Ready to start!</p>
        <p className="text-sm text-muted-foreground mt-1">
          You can update your preferences anytime in Settings.
        </p>
      </div>
    </div>
  );
}
