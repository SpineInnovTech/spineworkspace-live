import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BarChart3,
  Bot,
  BrainCog,
  Building2,
  CheckCircle2,
  GitBranch,
  Globe,
  Mail,
  Plug,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

/* ------------------------------------------------------------------ *
 * Static data
 * ------------------------------------------------------------------ */

const FEATURES = [
  {
    icon: BrainCog,
    title: "Your Personal Twin",
    description:
      "Every user gets a dedicated AI Twin that learns your role, context, and goals — surfacing the right insight at the right moment.",
    accent: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Plug,
    title: "Connected Workspace",
    description:
      "Connect Salesforce, Slack, HubSpot, and 200+ tools in minutes. Data flows into one coherent workspace without the context switching.",
    accent: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  {
    icon: GitBranch,
    title: "Role-Projected Views",
    description:
      "Account Success, Sales, Finance, and Engineering each get purpose-built views. One platform, shaped perfectly for every role.",
    accent: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Zap,
    title: "Real Operations",
    description:
      "Send emails, move pipeline deals, manage campaigns, and process invoices — directly from the workspace without switching tabs.",
    accent: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  {
    icon: BarChart3,
    title: "Unified Analytics",
    description:
      "Cross-role dashboards, health scores, forecasts, and custom reports — all powered by your connected data sources.",
    accent: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Bot,
    title: "AI Agent Templates",
    description:
      "Deploy image generation, video creation, data analysis, and content repurposing agents directly from the agent marketplace.",
    accent: "text-chart-2",
    bg: "bg-chart-2/10",
  },
];

const ROLES = [
  "Account Success",
  "Sales",
  "Marketing",
  "Revenue Ops",
  "Finance",
  "Engineering",
  "Support",
  "IT Admin",
  "HR",
  "Legal",
  "Business Ops",
  "Founder / Executive",
];

const STATS = [
  { value: "12+", label: "Role-specific workspaces" },
  { value: "200+", label: "Connected integrations" },
  { value: "1", label: "Personal Twin per user" },
  { value: "∞", label: "Cross-functional views" },
];

const SURFACES = [
  { icon: Mail, label: "Email" },
  { icon: GitBranch, label: "Pipeline" },
  { icon: BarChart3, label: "Analytics" },
  { icon: Users, label: "Accounts" },
  { icon: Globe, label: "Campaigns" },
  { icon: Building2, label: "Finance" },
  { icon: Sparkles, label: "AI Agents" },
  { icon: Plug, label: "Integrations" },
];

/* ------------------------------------------------------------------ *
 * Components
 * ------------------------------------------------------------------ */

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center justify-between border-b border-border/50 bg-background/80 px-6 backdrop-blur-md md:px-10">
      <Link href="/" className="flex items-center gap-2" aria-label="IntegrateWise">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground">
          IW
        </div>
        <span className="text-base font-semibold tracking-tight">IntegrateWise</span>
      </Link>

      <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
        <Link href="#features" className="hover:text-foreground transition-colors">
          Features
        </Link>
        <Link href="#roles" className="hover:text-foreground transition-colors">
          For Teams
        </Link>
        <Link href="#surfaces" className="hover:text-foreground transition-colors">
          Surfaces
        </Link>
        <Link href="/login" className="hover:text-foreground transition-colors">
          Sign in
        </Link>
      </div>

      <Link href="/login" className={buttonVariants({ className: "gap-1.5 h-9 px-4 text-sm" })}>
        Get started
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </nav>
  );
}

function HeroSection() {
  return (
    <section className="flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center md:pt-40 md:pb-24">
      <Badge
        variant="secondary"
        className="mb-6 gap-1.5 border-primary/30 bg-primary/10 text-primary text-xs px-3 py-1"
      >
        <Sparkles className="size-3" aria-hidden="true" />
        AI-native workspace platform
      </Badge>

      <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-balance text-foreground md:text-6xl lg:text-7xl">
        One workspace.
        <br />
        <span className="text-primary">Your Twin. Every team.</span>
      </h1>

      <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty md:text-lg">
        IntegrateWise gives every person on your team a personal AI Twin, role-projected domain
        views, and a unified workspace connected to every tool they use — so they can do real work,
        not just read dashboards.
      </p>

      <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
        <Link
          href="/login"
          className={buttonVariants({ size: "lg", className: "gap-2 px-8 h-12 text-base" })}
        >
          <BrainCog className="size-5" aria-hidden="true" />
          Start with your Twin
        </Link>
        <Link
          href="/workspace"
          className={buttonVariants({
            variant: "outline",
            size: "lg",
            className: "gap-2 px-8 h-12 text-base",
          })}
        >
          View workspace demo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Hero image */}
      <div className="mt-16 w-full max-w-5xl">
        <div className="relative overflow-hidden rounded-2xl border border-border/50 shadow-2xl shadow-primary/5">
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent z-10 pointer-events-none" />
          <Image
            src="/workspace-hero.png"
            alt="IntegrateWise workspace with Twin AI panel showing customer health insights and suggested actions"
            width={1200}
            height={700}
            className="w-full object-cover"
            priority
          />
          {/* Floating Twin badge */}
          <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2 rounded-xl border border-border/50 bg-card/90 px-4 py-2.5 backdrop-blur-sm">
            <div className="relative flex size-7 items-center justify-center rounded-full bg-primary/15">
              <BrainCog className="size-4 text-primary" aria-hidden="true" />
              <span className="absolute -right-0.5 -top-0.5 flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium">Twin AI · Active</span>
              <span className="text-[10px] text-muted-foreground">3 insights ready</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section className="border-y border-border/50 bg-card/30 px-6 py-12 md:px-10">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 md:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
            <span className="text-3xl font-bold tracking-tight text-primary md:text-4xl">
              {stat.value}
            </span>
            <span className="text-sm text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="px-6 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <Badge
            variant="secondary"
            className="mb-4 text-xs border-primary/20 bg-primary/8 text-primary"
          >
            Platform Capabilities
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Built for how modern teams actually work
          </h2>
          <p className="mt-4 text-muted-foreground text-pretty max-w-2xl mx-auto">
            Every feature is designed around real operations — not just visibility, but the ability
            to act, delegate to your Twin, and get things done.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-border/50 bg-card/50 p-6 transition-all hover:border-primary/30 hover:bg-card hover:shadow-lg hover:shadow-primary/5"
            >
              <div
                className={`mb-4 flex size-10 items-center justify-center rounded-xl ${feature.bg}`}
              >
                <feature.icon className={`size-5 ${feature.accent}`} aria-hidden="true" />
              </div>
              <h3 className="mb-2 text-base font-semibold">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RolesSection() {
  return (
    <section
      id="roles"
      className="border-y border-border/50 bg-card/20 px-6 py-20 md:px-10 md:py-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:items-center">
          <div>
            <Badge
              variant="secondary"
              className="mb-4 text-xs border-primary/20 bg-primary/8 text-primary"
            >
              For Every Team
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
              One platform.
              <br />
              Shaped for each role.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed text-pretty">
              Each role gets a purpose-built workspace with views, metrics, and Twin context that
              matches exactly what they need. No configuration required — your Twin projects the
              right surfaces the moment you onboard.
            </p>
            <ul className="mt-6 flex flex-col gap-2.5">
              {[
                "Role-projected sidebar navigation",
                "Domain-specific metrics and dashboards",
                "Twin calibrated to your responsibilities",
                "Cross-functional connector integrations",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm">
                  <CheckCircle2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {ROLES.map((role) => (
              <div
                key={role}
                className="rounded-xl border border-border/50 bg-card/60 px-3 py-2.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground hover:bg-card"
              >
                {role}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SurfacesSection() {
  return (
    <section id="surfaces" className="px-6 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <Badge
            variant="secondary"
            className="mb-4 text-xs border-primary/20 bg-primary/8 text-primary"
          >
            Connected Surfaces
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Every operation surface, in one place
          </h2>
          <p className="mt-4 text-muted-foreground text-pretty max-w-xl mx-auto">
            From email and pipeline to AI-generated campaigns and finance reporting — work happens
            here, not across 12 different tools.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {SURFACES.map((surface) => (
            <div
              key={surface.label}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card/40 py-8 px-4 transition-all hover:border-primary/30 hover:bg-card hover:shadow-md hover:shadow-primary/5"
            >
              <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                <surface.icon className="size-6 text-primary" aria-hidden="true" />
              </div>
              <span className="text-sm font-medium">{surface.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="border-t border-border/50 bg-card/20 px-6 py-24 text-center md:px-10 md:py-32">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex justify-center">
          <div className="relative flex size-16 items-center justify-center rounded-2xl bg-primary/15">
            <BrainCog className="size-8 text-primary" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 flex size-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex size-3 rounded-full bg-primary" />
            </span>
          </div>
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
          Meet your Twin today
        </h2>
        <p className="mt-4 text-muted-foreground leading-relaxed text-pretty">
          Set up your workspace in minutes. Connect your first integration, onboard with your role,
          and watch your Twin start surfacing insights from day one.
        </p>
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className={buttonVariants({ size: "lg", className: "gap-2 px-8 h-12 text-base" })}
          >
            <BrainCog className="size-5" aria-hidden="true" />
            Get started free
          </Link>
          <Link
            href="/workspace"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "gap-2 px-8 h-12 text-base",
            })}
          >
            Explore workspace demo
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/50 px-6 py-10 md:px-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-lg bg-primary/15 font-mono text-xs font-bold text-primary">
            IW
          </div>
          <span className="font-medium text-foreground">IntegrateWise</span>
          <span>— AI-native workspace platform</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-foreground transition-colors">
            Privacy
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-foreground transition-colors">
            Docs
          </a>
          <Link href="/login" className="hover:text-foreground transition-colors">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ *
 * Page
 * ------------------------------------------------------------------ */

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <RolesSection />
        <SurfacesSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
