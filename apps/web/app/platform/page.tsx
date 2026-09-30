import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Network, ShieldCheck, GitMerge, Cpu, Lock, RefreshCw } from "lucide-react";

export const metadata: Metadata = {
  title: "Spine Network | SpineWorkspace",
  description:
    "The connected engine behind SpineWorkspace. One governed context layer across authorized applications, agents, knowledge, memory, and operational capabilities.",
};

const SPINE_CAPABILITIES = [
  {
    icon: GitMerge,
    title: "Maintain relationships",
    description:
      "Relationships between work and business context are maintained continuously across every connected application. Accounts, people, projects, conversations, documents, and outcomes stay connected.",
  },
  {
    icon: Network,
    title: "Resolve from multiple systems",
    description:
      "Information from multiple connected systems is resolved into a single governed context layer. No duplicate records, no conflicting sources, no manual reconciliation.",
  },
  {
    icon: Cpu,
    title: "Expose permitted context to the Twin",
    description:
      "The Twin receives the active context behind the work — not merely the text of a prompt. Related records, conversations, documents, evidence, dependencies, and decisions are all available.",
  },
  {
    icon: ShieldCheck,
    title: "Coordinate approved capabilities",
    description:
      "Capabilities are coordinated through governed policies. Every action the Twin can take is bounded by workspace rules, approval requirements, and permission scopes.",
  },
  {
    icon: RefreshCw,
    title: "Track execution and reconcile outcomes",
    description:
      "Execution status, failures, evidence, and outcomes return to the Spine. Verification and reconciliation update the work state so context is always current.",
  },
  {
    icon: Lock,
    title: "Preserve evidence and provenance",
    description:
      "Every decision, action, and outcome is recorded with full evidence and provenance. Context persists beyond individual tools, people, and AI sessions.",
  },
];

const CHANNELS = [
  {
    name: "ChatGPT",
    description: "Connect the Spine Network to ChatGPT via the Custom GPT or plugin interface.",
  },
  {
    name: "Claude",
    description: "Expose governed Spine context and tools inside Claude via MCP.",
  },
  {
    name: "Gemini",
    description: "Connect your organizational context to Gemini environments.",
  },
  {
    name: "Vercel",
    description: "Deploy Spine Tools as serverless functions on Vercel infrastructure.",
  },
  {
    name: "GitHub",
    description: "Integrate Spine context into GitHub Copilot and Actions workflows.",
  },
  {
    name: "Notion",
    description: "Surface governed work context inside Notion AI and databases.",
  },
  {
    name: "Coda",
    description: "Expose Spine entities and projections inside Coda documents and automations.",
  },
  {
    name: "MCP-compatible clients",
    description:
      "Any client that supports the Model Context Protocol can connect to the Spine Network.",
  },
];

const CONTINUITY_STEPS = [
  "Open commitments",
  "Pending approvals",
  "Active executions",
  "Dependencies",
  "Failed actions",
  "Scheduled work",
  "Unresolved risks",
  "New activity",
  "Changed records",
  "Completed outcomes",
];

export default function PlatformPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-base tracking-tight">
            SpineWorkspace
            <span className="text-muted-foreground font-normal text-sm ml-2">by SpineWorkspace</span>
          </Link>
          <div className="hidden lg:flex items-center gap-6 text-sm">
            <Link
              href="/#product"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Product
            </Link>
            <Link
              href="/#how-it-works"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </Link>
            <Link href="/platform" className="text-foreground font-medium">
              Spine Network
            </Link>
            <Link
              href="/workspace"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Solutions
            </Link>
            <Link
              href="/platform/capabilities"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Integrations
            </Link>
            <Link
              href="/pricing"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Pricing
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              asChild
            >
              <Link href="/signup">Activate Workspace</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 border-b border-border">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-5">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">
            SpineWorkspace Spine Network
          </p>
          <h1 className="text-5xl font-bold tracking-tight text-balance">
            The connected engine behind SpineWorkspace.
          </h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto leading-relaxed">
            SpineWorkspace runs on the SpineWorkspace Spine Network — connecting authorized
            applications, agents, knowledge, memory, and operational capabilities into one governed
            context layer.
          </p>
          <p className="text-sm text-muted-foreground">
            You work through SpineWorkspace. The Spine Network handles the connected operational
            foundation behind it.
          </p>
        </div>
      </section>

      {/* What the Spine does */}
      <section className="py-20 border-b border-border">
        <div className="max-w-6xl mx-auto px-6 space-y-10">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              What the Spine Network does
            </p>
            <h2 className="text-3xl font-bold text-balance">One governed context layer.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SPINE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="p-6 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors space-y-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm text-foreground">{cap.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{cap.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Continuity */}
      <section className="py-20 border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-5">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                Continuity
              </p>
              <h2 className="text-3xl font-bold text-balance">
                Work continues after the conversation closes.
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Continuity is what happens when context, responsibility, execution, and memory
                remain connected over time. SpineWorkspace maintains awareness of open commitments
                and carries the work forward without losing the evidence, decisions, ownership, or
                context behind it.
              </p>
              <div className="flex flex-wrap gap-2 pt-2 text-xs font-medium text-foreground">
                {[
                  "Organize",
                  "Understand",
                  "Assign",
                  "Approve",
                  "Execute",
                  "Verify",
                  "Remember",
                ].map((step, i, arr) => (
                  <span key={step} className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                      {step}
                    </span>
                    {i < arr.length - 1 && <span className="text-muted-foreground">→</span>}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {CONTINUITY_STEPS.map((step) => (
                <div
                  key={step}
                  className="flex items-center gap-2 p-3 rounded-lg border border-border bg-background text-sm text-muted-foreground"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  {step}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Deploy Anywhere */}
      <section className="py-20 border-b border-border">
        <div className="max-w-5xl mx-auto px-6 space-y-10">
          <div className="text-center space-y-3">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">
              Deploy Anywhere
            </p>
            <h2 className="text-3xl font-bold text-balance">
              SpineWorkspace can meet you inside your existing environment.
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm leading-relaxed text-pretty">
              The SpineWorkspace Spine Network can be distributed through supported AI, developer,
              productivity, and SaaS marketplaces. Connect once and give authorized environments
              governed access to the same work context and permitted capabilities.
            </p>
            <p className="text-sm font-medium text-foreground pt-1">
              Every channel connects to the same governed Spine Network. No channel receives its own
              disconnected copy of your organizational truth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CHANNELS.map((channel) => (
              <div
                key={channel.name}
                className="p-5 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors space-y-2"
              >
                <p className="font-semibold text-sm text-foreground">{channel.name}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {channel.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <div className="max-w-2xl mx-auto px-6 space-y-6">
          <h2 className="text-3xl font-bold text-balance">
            Connect your ecosystem. Assign the heavy lifting.
          </h2>
          <p className="text-muted-foreground">
            SpineWorkspace is powered by the SpineWorkspace Operational Continuity Platform — one
            governed Spine Network connecting systems, data, knowledge, AI, and execution.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              asChild
            >
              <Link href="/signup">
                Activate Workspace <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
