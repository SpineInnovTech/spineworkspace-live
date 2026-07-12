"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Check,
  Cog,
  Code2,
  FileText,
  Layers,
  MessageSquare,
  Rocket,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { OnboardingShell, type OnboardingStepMeta } from "@/components/patterns/onboarding-shell";
import { ConfigOptionCard } from "@/components/patterns/config-option-card";
import { ConnectorIcon } from "@/components/patterns/connector-icon";
import { BrandMark } from "@/components/patterns/brand-mark";
import { seedConnectors } from "@/lib/data/seed/connectors";
import type { PrimaryRole } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const steps: OnboardingStepMeta[] = [
  { id: "welcome", title: "Welcome", subtitle: "Let's get to know you" },
  { id: "workspace", title: "Select Workspace", subtitle: "Create or join a workspace" },
  { id: "role", title: "Your Role & Goals", subtitle: "Help us personalize your experience" },
  { id: "tools", title: "Connect Your Tools", subtitle: "Bring your systems together" },
  { id: "continuity", title: "Data & Continuity", subtitle: "Choose what to unify" },
  { id: "review", title: "Review & Activate", subtitle: "You're almost ready!" },
];

const roles: { id: PrimaryRole; title: string; description: string; icon: typeof Users }[] = [
  { id: "customer_success", title: "Customer Success", description: "Manage accounts, renewals and customer outcomes", icon: Users },
  { id: "sales_revenue", title: "Sales / Revenue", description: "Drive pipeline, opportunities and revenue growth", icon: TrendingUp },
  { id: "operations", title: "Operations", description: "Streamline processes and operational excellence", icon: Cog },
  { id: "business_intelligence", title: "Business Intelligence", description: "Analyze data and drive insights across the organization", icon: BarChart3 },
  { id: "engineering", title: "Engineering", description: "Build, integrate and improve systems and workflows", icon: Code2 },
  { id: "customer_zero", title: "Customer Zero", description: "Running every walk of the company alone — one Workbench spanning all of it", icon: Layers },
];

const priorities = [
  "Reduce churn",
  "Improve renewal accuracy",
  "Get a single view of accounts",
  "Faster cross-team reporting",
  "Automate manual handoffs",
  "Tighter governance on AI actions",
];

const dataDomains = [
  { id: "accounts", title: "Accounts & Relationships", description: "CRM records, contacts, and ownership history", icon: Users },
  { id: "support", title: "Support Conversations", description: "Tickets, satisfaction scores, and case history", icon: MessageSquare },
  { id: "comms", title: "Team Communications", description: "Channel messages and threads relevant to accounts", icon: MessageSquare },
  { id: "docs", title: "Documents & Knowledge", description: "Shared docs, wikis, and knowledge base content", icon: FileText },
  { id: "finance", title: "Financial Records", description: "Invoices, subscriptions, and billing events", icon: Wallet },
  { id: "engineering", title: "Engineering Activity", description: "Issues, pull requests, and delivery signals", icon: Code2 },
];

const plans = [
  { id: "starter", title: "Starter", description: "For small teams getting started", recommended: false },
  { id: "growth", title: "Growth", description: "For scaling teams that need more automation", recommended: true },
  { id: "enterprise", title: "Enterprise", description: "For orgs with advanced governance needs", recommended: false },
] as const;

interface FormState {
  fullName: string;
  workEmail: string;
  jobTitle: string;
  timezone: string;
  role: PrimaryRole | null;
  goal: string;
  workspaceMode: "create" | "join";
  workspaceName: string;
  plan: "starter" | "growth" | "enterprise";
  selectedPriorities: string[];
  selectedConnectors: string[];
  selectedDomains: string[];
}

const initialState: FormState = {
  fullName: "Alex Smith",
  workEmail: "alex.smith@acme.com",
  jobTitle: "Customer Success Manager",
  timezone: "(GMT+05:30) Asia/Kolkata",
  role: "customer_success",
  goal: "",
  workspaceMode: "create",
  workspaceName: "Acme Inc.",
  plan: "growth",
  selectedPriorities: [],
  selectedConnectors: ["conn_slack", "conn_salesforce"],
  selectedDomains: ["accounts", "support"],
};

function toggleInArray<T>(arr: T[], value: T): T[] {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export default function OnboardingPage() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FormState>(initialState);
  const step = steps[stepIndex];

  const canContinue = useMemo(() => {
    switch (step.id) {
      case "welcome":
        return Boolean(form.fullName && form.workEmail && form.role);
      case "workspace":
        return Boolean(form.workspaceName);
      default:
        return true;
    }
  }, [step.id, form]);

  function goNext() {
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/configuration");
    }
  }

  function goBack() {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <OnboardingShell
      steps={steps}
      currentStepIndex={stepIndex}
      whyWeAsk="This helps us configure your workspace, recommend the right workbenches, and deliver instant operational value."
      rightPanel={<BenefitsPanel />}
      footer={
        <>
          <Button variant="outline" onClick={goBack} disabled={stepIndex === 0}>
            Back
          </Button>
          <Button onClick={goNext} disabled={!canContinue} className="gap-2">
            {stepIndex === steps.length - 1 ? "Activate Workspace" : "Continue"}
            <ArrowRight className="size-4" />
          </Button>
        </>
      }
    >
      {step.id === "welcome" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Welcome to IntegrateWise! 👋</h1>
            <p className="mt-2 text-muted-foreground">
              Let&apos;s set up your account so you can experience total continuity across your tools, teams, and data.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">1. Tell us about yourself</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="workEmail">Work Email</Label>
                <Input id="workEmail" type="email" value={form.workEmail} onChange={(e) => setForm({ ...form, workEmail: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input id="jobTitle" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={form.timezone} onValueChange={(v) => setForm({ ...form, timezone: v })}>
                  <SelectTrigger id="timezone" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="(GMT+05:30) Asia/Kolkata">(GMT+05:30) Asia/Kolkata</SelectItem>
                    <SelectItem value="(GMT-08:00) America/Los_Angeles">(GMT-08:00) America/Los_Angeles</SelectItem>
                    <SelectItem value="(GMT-05:00) America/New_York">(GMT-05:00) America/New_York</SelectItem>
                    <SelectItem value="(GMT+00:00) Europe/London">(GMT+00:00) Europe/London</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-foreground">2. What best describes your primary role?</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {roles.map((role) => (
                <ConfigOptionCard
                  key={role.id}
                  title={role.title}
                  description={role.description}
                  selected={form.role === role.id}
                  onClick={() => setForm({ ...form, role: role.id })}
                  icon={
                    <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <role.icon className="size-4.5" />
                    </div>
                  }
                />
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">3. What are you hoping to achieve with IntegrateWise?</h2>
            <Textarea
              placeholder="E.g., Reduce churn, Improve renewal accuracy, Get a single view of accounts…"
              maxLength={250}
              value={form.goal}
              onChange={(e) => setForm({ ...form, goal: e.target.value })}
              className="min-h-24"
            />
            <p className="text-right text-xs text-muted-foreground">{form.goal.length}/250</p>
          </section>
        </div>
      )}

      {step.id === "workspace" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Create or join a workspace</h1>
            <p className="mt-2 text-muted-foreground">Your workspace is where every connection, policy, and Workbench item lives.</p>
          </div>

          <div className="flex w-fit gap-2 rounded-xl bg-muted p-1">
            {(["create", "join"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setForm({ ...form, workspaceMode: mode })}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                  form.workspaceMode === mode ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode === "create" ? "Create new workspace" : "Join existing workspace"}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="workspaceName">{form.workspaceMode === "create" ? "Workspace name" : "Workspace invite code"}</Label>
            <Input
              id="workspaceName"
              value={form.workspaceName}
              onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
              placeholder={form.workspaceMode === "create" ? "Acme Inc." : "Enter invite code"}
            />
          </div>

          {form.workspaceMode === "create" && (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold text-foreground">Choose a plan</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {plans.map((plan) => (
                  <ConfigOptionCard
                    key={plan.id}
                    title={plan.title}
                    description={plan.description}
                    recommended={plan.recommended}
                    selected={form.plan === plan.id}
                    onClick={() => setForm({ ...form, plan: plan.id })}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {step.id === "role" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Help us personalize your experience</h1>
            <p className="mt-2 text-muted-foreground">Pick every priority that applies — we&apos;ll tune your Workbench and Twin insights around them.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {priorities.map((priority) => {
              const selected = form.selectedPriorities.includes(priority);
              return (
                <button
                  key={priority}
                  type="button"
                  onClick={() => setForm({ ...form, selectedPriorities: toggleInArray(form.selectedPriorities, priority) })}
                  className={cn(
                    "flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors",
                    selected ? "border-primary bg-primary/5 text-foreground" : "border-border bg-card text-foreground hover:border-primary/30"
                  )}
                >
                  {priority}
                  {selected && <Check className="size-4 text-primary" strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step.id === "tools" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Bring your systems together</h1>
            <p className="mt-2 text-muted-foreground">Select the tools you use today. You can connect and authorize them right after activation.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {seedConnectors.slice(0, 9).map((connector) => {
              const selected = form.selectedConnectors.includes(connector.id);
              return (
                <button
                  key={connector.id}
                  type="button"
                  onClick={() => setForm({ ...form, selectedConnectors: toggleInArray(form.selectedConnectors, connector.id) })}
                  className={cn(
                    "relative flex flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-center transition-colors",
                    selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/30"
                  )}
                >
                  {selected && (
                    <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                  )}
                  <ConnectorIcon token={connector.logoToken} />
                  <span className="text-xs font-medium text-foreground">{connector.name}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">{form.selectedConnectors.length} tool{form.selectedConnectors.length === 1 ? "" : "s"} selected</p>
        </div>
      )}

      {step.id === "continuity" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Choose what to unify</h1>
            <p className="mt-2 text-muted-foreground">Pick the categories of data the Adaptive Spine should resolve into your Digital Memory.</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {dataDomains.map((domain) => (
              <ConfigOptionCard
                key={domain.id}
                title={domain.title}
                description={domain.description}
                selected={form.selectedDomains.includes(domain.id)}
                onClick={() => setForm({ ...form, selectedDomains: toggleInArray(form.selectedDomains, domain.id) })}
                icon={
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <domain.icon className="size-4.5" />
                  </div>
                }
              />
            ))}
          </div>
        </div>
      )}

      {step.id === "review" && (
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">You&apos;re almost ready!</h1>
            <p className="mt-2 text-muted-foreground">Review your setup, then activate your workspace to begin configuration.</p>
          </div>

          <Card className="divide-y divide-border p-0">
            <ReviewRow label="Name" value={form.fullName} />
            <ReviewRow label="Role" value={roles.find((r) => r.id === form.role)?.title ?? "—"} />
            <ReviewRow label="Workspace" value={`${form.workspaceName} · ${plans.find((p) => p.id === form.plan)?.title}`} />
            <ReviewRow label="Priorities" value={form.selectedPriorities.length ? form.selectedPriorities.join(", ") : "None selected"} />
            <ReviewRow label="Tools to connect" value={`${form.selectedConnectors.length} selected`} />
            <ReviewRow label="Data domains" value={`${form.selectedDomains.length} selected`} />
          </Card>

          <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <Rocket className="mt-0.5 size-4.5 shrink-0 text-primary" />
            <p className="text-sm text-foreground">
              Activating takes you to the <span className="font-medium">Configuration Manager</span> to compile your
              infrastructure setup, then the <span className="font-medium">Activation Bridge</span> to guide the rest of the way.
            </p>
          </div>
        </div>
      )}
    </OnboardingShell>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground text-right">{value}</span>
    </div>
  );
}

function BenefitsPanel() {
  const previewTokens = ["slack", "salesforce", "snowflake", "github"];
  return (
    <Card className="p-5">
      <div className="rounded-xl bg-primary/5 p-5">
        <div className="flex items-center justify-center gap-3">
          {previewTokens.slice(0, 2).map((t) => (
            <ConnectorIcon key={t} token={t} size="sm" />
          ))}
        </div>
        <div className="my-3 flex justify-center">
          <BrandMark withWordmark={false} size="md" />
        </div>
        <div className="flex items-center justify-center gap-3">
          {previewTokens.slice(2).map((t) => (
            <ConnectorIcon key={t} token={t} size="sm" />
          ))}
        </div>
      </div>

      <h3 className="mt-5 text-sm font-semibold text-primary">One click to total continuity</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Connect every tool, process, and team into a single operational Workbench powered by the Continuity Bridge.
      </p>

      <ul className="mt-4 space-y-2">
        {["Connect any tool or system", "Unify data and context", "AI-powered insights & actions", "Governed, secure, and reliable"].map((item) => (
          <li key={item} className="flex items-center gap-2 text-sm text-foreground">
            <Check className="size-4 text-emerald-500" strokeWidth={2.5} />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 shrink-0" />
        Your data stays yours. We never sell or share it.
      </div>
    </Card>
  );
}
