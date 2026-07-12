import Link from "next/link";
import {
  ArrowRight,
  Database,
  GitCompareArrows,
  ShieldCheck,
  Sparkles,
  Waypoints,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BrandMark } from "@/components/patterns/brand-mark";
import { PipelineStageTracker } from "@/components/patterns/pipeline-stage-tracker";
import { pipelineStageOrder } from "@/lib/data/seed/pipeline";

export const metadata = {
  title: "IntegrateWise — Digital Memory & Operational Continuity",
  description:
    "IntegrateWise unifies your systems into an Adaptive Spine of Digital Memory, bridges context across tools with Continuity Bridge, and gives your team an AI Twin that acts under governance.",
};

const pillars = [
  {
    icon: Database,
    title: "Adaptive Spine",
    subtitle: "Digital Memory",
    description:
      "Every connected system resolves into one canonical, governed memory layer your whole organization can trust.",
  },
  {
    icon: GitCompareArrows,
    title: "Continuity Bridge",
    subtitle: "Cross-system context",
    description:
      "Context stays synchronized across every connected tool, so nothing gets lost between systems or handoffs.",
  },
  {
    icon: ShieldCheck,
    title: "Governance & Approval",
    subtitle: "Human-in-the-loop control",
    description:
      "Every automated action is policy-checked and routed for approval before it touches a live system.",
  },
  {
    icon: Sparkles,
    title: "AI Twin",
    subtitle: "Proactive orchestration",
    description:
      "An AI Twin, run by Hermes orchestration, surfaces risk, drafts actions, and learns from your Workbench.",
  },
];

const previewStages = pipelineStageOrder.map((s, i) => ({
  id: s.id,
  label: s.label,
  status: (i < 3 ? "complete" : i === 3 ? "active" : "pending") as "complete" | "active" | "pending",
  detail: "",
  startedAt: null,
  completedAt: null,
}));

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandMark />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          <a href="#pillars" className="hover:text-foreground">Platform</a>
          <a href="#flow" className="hover:text-foreground">How it works</a>
          <Link href="/login" className="hover:text-foreground">Sign in</Link>
        </nav>
        <Link href="/signup">
          <Button size="sm">Activate Workspace</Button>
        </Link>
      </header>

      {/* Hero */}
      <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
          <Sparkles className="size-4 text-primary" />
          Digital Memory &amp; Operational Continuity
        </div>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          One workspace. <span className="text-primary">Total continuity</span> across every system.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
          IntegrateWise connects your tools into an Adaptive Spine of Digital Memory, keeps context bridged across
          every system, and gives your team an AI Twin that acts only within the governance you set.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/signup">
            <Button size="lg" className="gap-2 text-base">
              Activate Workspace <ArrowRight className="size-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="text-base">
              Sign in
            </Button>
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" /> No credit card required</span>
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" /> Governed by default</span>
          <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" /> Your data stays yours</span>
        </div>
      </section>

      {/* Pillars */}
      <section id="pillars" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Built on four canonical concepts
          </h2>
          <p className="mt-3 text-muted-foreground">Not another CRM — a continuity layer that sits underneath the tools you already use.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <Card key={pillar.title} className="p-6">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <pillar.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-semibold text-foreground">{pillar.title}</h3>
              <p className="text-xs font-medium uppercase tracking-wide text-primary/80">{pillar.subtitle}</p>
              <p className="mt-2 text-sm text-muted-foreground">{pillar.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Flow preview */}
      <section id="flow" className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 sm:p-10">
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Waypoints className="size-4" />
            Data Pipeline
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            From connection to hydrated context, visualized end to end
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Every provider you connect flows through the same governed pipeline before it reaches your Workbench.
          </p>
          <div className="mt-8 overflow-x-auto pb-2">
            <div className="min-w-[640px]">
              <PipelineStageTracker stages={previewStages} compact />
            </div>
          </div>
        </Card>
      </section>

      {/* Final CTA */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
        <Card className="flex flex-col items-center gap-4 bg-primary px-6 py-14 text-center text-primary-foreground">
          <h2 className="text-2xl font-semibold sm:text-3xl">Ready to activate your workspace?</h2>
          <p className="max-w-xl text-primary-foreground/80">
            Connect your first provider today and watch the Spine hydrate in real time.
          </p>
          <Link href="/signup">
            <Button size="lg" variant="secondary" className="gap-2 text-base">
              Activate Workspace <ArrowRight className="size-4" />
            </Button>
          </Link>
        </Card>
      </section>

      <footer className="border-t border-border px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <BrandMark size="sm" />
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} IntegrateWise. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
