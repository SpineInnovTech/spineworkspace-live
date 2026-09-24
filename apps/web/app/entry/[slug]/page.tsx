"use client";

/**
 * Entry route — renders domain-specific landing pages from the domain catalog.
 *
 * URL pattern: /entry/{slug}
 *
 * The proxy rewrites subdomain requests (e.g. sales.spineworkspace.com)
 * to /entry/sales, which renders the domain-specific landing page.
 * All CTAs go to /login (auth-first, Descope-only).
 */

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import {
  resolveSurface,
  getWorkDomains,
  type DomainLandingDefinition,
  type SurfaceDefinition,
} from "@integratewise/workbench-config/src/domain-catalog";

// Icon map for landing features
import {
  HeartPulse,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Users,
  Shield,
  DollarSign,
  Target,
  BarChart,
  Activity,
  FileText,
  Megaphone,
  Globe,
  Zap,
  Map,
  Code,
  Rocket,
  LifeBuoy,
  Book,
  Lightbulb,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse, RefreshCw, TrendingUp, AlertTriangle, Users, Shield,
  DollarSign, Target, BarChart, Activity, FileText, Megaphone,
  Globe, Zap, Map, Code, Rocket, LifeBuoy, Book, Lightbulb,
};

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  const IconComponent = ICON_MAP[icon] || Activity;
  return (
    <div className="rounded-lg border border-border bg-card p-5 hover:border-primary/30 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
        <IconComponent className="w-5 h-5 text-primary" />
      </div>
      <h3 className="text-base font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
}

function DomainLanding({ landing, surface }: { landing: DomainLandingDefinition; surface: SurfaceDefinition }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">S</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-foreground tracking-tight text-sm leading-none">
                SpineWorkspace
              </span>
              <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
                {landing.title}
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            <a href="#features" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50">
              Features
            </a>
            <Link href="/" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50">
              All Domains
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline">
              Sign In
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start {landing.title}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs text-primary mb-6">
            {landing.title}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
            {landing.headline}
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {landing.description}
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              {landing.ctaText || `Start ${landing.title}`}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
            >
              Learn More
            </a>
          </div>

          {/* Metrics */}
          {landing.metrics && landing.metrics.length > 0 && (
            <div className="mt-12 grid grid-cols-3 gap-4 max-w-md mx-auto">
              {landing.metrics.map((m) => (
                <div key={m.label} className="text-center">
                  <p className="text-lg font-bold text-primary">{m.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{m.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            What {landing.title} delivers
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-12 max-w-xl mx-auto">
            Built on the Spine Fabric — governed, connected, and always your context.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {landing.features.map((f) => (
              <FeatureCard key={f.title} icon={f.icon} title={f.title} description={f.description} />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Connect", desc: "Your existing tools keep their connections. Credentials stay where they are." },
              { step: "02", title: "Discover", desc: "Spine discovers what you already have — MCPs, plugins, repos, cloud accounts." },
              { step: "03", title: "Context", desc: "Business Context is assembled from your connected environment." },
              { step: "04", title: "Work", desc: "Twin proposes. You decide. Execution is verified. Context continues." },
            ].map((s) => (
              <div key={s.step} className="space-y-3">
                <span className="text-xs font-mono text-primary font-semibold">{s.step}</span>
                <h3 className="text-base font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border bg-primary/5">
        <div className="max-w-2xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Ready to get started with {landing.title}?
          </h2>
          <p className="text-muted-foreground mb-8">
            Connect your existing tools. Credentials stay with the environments that already own them.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            Start {landing.title}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-[10px] font-bold text-primary-foreground">S</span>
            </div>
            <span className="text-xs text-muted-foreground">© 2026 IntegrateWise Inc.</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">All Domains</Link>
            <Link href="/login" className="hover:text-foreground transition-colors">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── Page component ────────────────────────────────────────────────────────

export default function EntryPage() {
  const params = useParams();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  if (!slug) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-primary" />
      </div>
    );
  }

  const surface = resolveSurface(slug);

  if (!surface || surface.class !== "work-domain" || !surface.landing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Domain not found</h1>
          <p className="text-muted-foreground">
            {slug} is not a recognized work domain.
          </p>
          <Link href="/" className="text-primary hover:underline">Back to home</Link>
        </div>
      </div>
    );
  }

  return <DomainLanding landing={surface.landing} surface={surface} />;
}
